"""Request dependencies: resolve the logged-in user from the session cookie."""

from datetime import datetime, timezone

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from .config import get_settings
from .db import get_db
from .models import SessionRow, User
from .security import hash_token


def _aware(dt: datetime) -> datetime:
    # SQLite returns naive datetimes; treat stored values as UTC.
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get(get_settings().cookie_name)
    if not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Not signed in")
    row = db.get(SessionRow, hash_token(token))
    if not row or _aware(row.expires_at) < datetime.now(timezone.utc):
        if row:
            db.delete(row)
            db.commit()
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Session expired")
    return row.user


def require_json(request: Request) -> None:
    """CSRF defense in depth: state-changing requests must be JSON (browsers can't send
    cross-site JSON without a CORS preflight). Session cookies are also SameSite=Lax."""
    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        ctype = request.headers.get("content-type", "")
        if not ctype.startswith("application/json"):
            raise HTTPException(status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, "Requests must be JSON")
