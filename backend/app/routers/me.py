"""The signed-in user's workspace data, export and account deletion.

Workspace sync uses optimistic concurrency: the client sends the version it last saw;
if another device saved in the meantime, the server answers 409 with the latest copy.
"""

import json

from fastapi import APIRouter, Depends, HTTPException, Response, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from ..config import get_settings
from ..db import get_db
from ..deps import current_user, require_json
from ..models import UserData, User

router = APIRouter(prefix="/me", tags=["me"], dependencies=[Depends(require_json)])


class DataIn(BaseModel):
    data: dict
    base_version: int  # version the client last loaded (0 if it has never synced)


def _payload(row: UserData | None):
    if not row:
        return {"data": None, "version": 0, "updated_at": None}
    return {"data": row.data, "version": row.version, "updated_at": row.updated_at.isoformat()}


@router.get("/data")
def get_data(user: User = Depends(current_user)):
    return _payload(user.data)


@router.put("/data")
def put_data(body: DataIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    size = len(json.dumps(body.data, separators=(",", ":")))
    if size > get_settings().max_data_bytes:
        raise HTTPException(status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, "Your workspace is too large to save.")
    if body.data.get("version") != 1:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Unrecognized workspace format.")
    row = user.data
    current = row.version if row else 0
    if body.base_version != current:
        return JSONResponse(status_code=409, content={"detail": "Updated on another device.", **_payload(row)})
    if row:
        row.data = body.data
        row.version = current + 1
    else:
        row = UserData(user_id=user.id, data=body.data, version=1)
        db.add(row)
    db.commit()
    db.refresh(row)
    return _payload(row)


@router.get("/export")
def export(user: User = Depends(current_user)):
    return {
        "account": {"id": user.id, "email": user.email, "name": user.name, "email_verified": user.email_verified, "created_at": user.created_at.isoformat()},
        "workspace": user.data.data if user.data else None,
    }


@router.delete("", status_code=204)
def delete_account(response: Response, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Permanently deletes the account, its sessions, tokens and workspace data."""
    db.delete(user)
    db.commit()
    response.delete_cookie(get_settings().cookie_name, path="/")
