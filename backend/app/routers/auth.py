"""Accounts: register, login, logout, current user, email verification, password reset."""

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..deps import _aware, current_user, require_json
from ..emails import reset_email, verification_email
from ..models import EmailToken, SessionRow, User
from ..security import RateLimiter, hash_password, hash_token, needs_rehash, new_token, verify_password

router = APIRouter(prefix="/auth", tags=["auth"], dependencies=[Depends(require_json)])
settings = get_settings()
login_limiter = RateLimiter(settings.login_max_attempts, settings.login_window_seconds)
email_limiter = RateLimiter(5, 3600)


def _password_rules(v: str) -> str:
    if len(v) < 10:
        raise ValueError("Password must be at least 10 characters.")
    if len(v) > 128:
        raise ValueError("Password must be at most 128 characters.")
    if v.isdigit() or v.isalpha():
        raise ValueError("Use a mix of letters and numbers or symbols.")
    return v


class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str

    @field_validator("password")
    @classmethod
    def strong(cls, v: str) -> str:
        return _password_rules(v)

    @field_validator("name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("Please enter your name.")
        return v


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


class EmailIn(BaseModel):
    email: EmailStr


class TokenIn(BaseModel):
    token: str = Field(min_length=10, max_length=200)


class ResetIn(BaseModel):
    token: str = Field(min_length=10, max_length=200)
    password: str

    @field_validator("password")
    @classmethod
    def strong(cls, v: str) -> str:
        return _password_rules(v)


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    email_verified: bool


def _out(u: User) -> UserOut:
    return UserOut(id=u.id, email=u.email, name=u.name, email_verified=u.email_verified)


def _start_session(db: Session, user: User, response: Response) -> None:
    token = new_token()
    db.add(SessionRow(token_hash=hash_token(token), user_id=user.id, expires_at=datetime.now(timezone.utc) + timedelta(days=settings.session_days)))
    db.commit()
    response.set_cookie(
        settings.cookie_name, token,
        max_age=settings.session_days * 86400, httponly=True, samesite="lax", secure=settings.cookie_secure, path="/",
    )


def _issue_email_token(db: Session, user: User, purpose: str, hours: int) -> str:
    token = new_token()
    db.add(EmailToken(token_hash=hash_token(token), user_id=user.id, purpose=purpose, expires_at=datetime.now(timezone.utc) + timedelta(hours=hours)))
    db.commit()
    return token


def _consume(db: Session, token: str, purpose: str) -> User:
    row = db.get(EmailToken, hash_token(token))
    if not row or row.used or row.purpose != purpose or _aware(row.expires_at) < datetime.now(timezone.utc):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This link is invalid or has expired.")
    row.used = True
    db.commit()
    return row.user


@router.post("/register", response_model=UserOut, status_code=201)
def register(body: RegisterIn, response: Response, db: Session = Depends(get_db)):
    email = body.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists. Try logging in.")
    user = User(email=email, name=body.name, password_hash=hash_password(body.password))
    db.add(user)
    db.commit()
    verification_email(user.email, user.name, _issue_email_token(db, user, "verify", 48))
    _start_session(db, user, response)
    return _out(user)


@router.post("/login", response_model=UserOut)
def login(body: LoginIn, request: Request, response: Response, db: Session = Depends(get_db)):
    email = body.email.lower()
    key = f"{email}|{request.client.host if request.client else '?'}"
    if not login_limiter.hit(key):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Too many attempts. Please wait a few minutes and try again.")
    user = db.scalar(select(User).where(User.email == email))
    # Same message whether the email exists or not, so accounts can't be discovered.
    if not user or not verify_password(user.password_hash, body.password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password.")
    login_limiter.reset(key)
    if needs_rehash(user.password_hash):
        user.password_hash = hash_password(body.password)
        db.commit()
    _start_session(db, user, response)
    return _out(user)


@router.post("/logout", status_code=204)
def logout(request: Request, response: Response, db: Session = Depends(get_db)):
    token = request.cookies.get(settings.cookie_name)
    if token:
        row = db.get(SessionRow, hash_token(token))
        if row:
            db.delete(row)
            db.commit()
    response.delete_cookie(settings.cookie_name, path="/")


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return _out(user)


class SessionOut(BaseModel):
    user: UserOut | None


@router.get("/session", response_model=SessionOut)
def session(request: Request, db: Session = Depends(get_db)):
    """Like /me, but answers 200 with user=null when signed out (no error noise for guests)."""
    try:
        return SessionOut(user=_out(current_user(request, db)))
    except HTTPException:
        return SessionOut(user=None)


@router.post("/verify", response_model=UserOut)
def verify(body: TokenIn, db: Session = Depends(get_db)):
    user = _consume(db, body.token, "verify")
    user.email_verified = True
    db.commit()
    return _out(user)


@router.post("/resend-verification", status_code=204)
def resend_verification(user: User = Depends(current_user), db: Session = Depends(get_db)):
    if user.email_verified:
        return
    if not email_limiter.hit(f"verify|{user.id}"):
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Please wait before requesting another email.")
    verification_email(user.email, user.name, _issue_email_token(db, user, "verify", 48))


@router.post("/forgot-password", status_code=204)
def forgot_password(body: EmailIn, db: Session = Depends(get_db)):
    """Always succeeds (204) so attackers can't tell which emails have accounts."""
    email = body.email.lower()
    if not email_limiter.hit(f"reset|{email}"):
        return
    user = db.scalar(select(User).where(User.email == email))
    if user:
        reset_email(user.email, user.name, _issue_email_token(db, user, "reset", 1))


@router.post("/reset-password", status_code=204)
def reset_password(body: ResetIn, db: Session = Depends(get_db)):
    user = _consume(db, body.token, "reset")
    user.password_hash = hash_password(body.password)
    # Sign out everywhere after a password change.
    for s in list(user.sessions):
        db.delete(s)
    db.commit()
