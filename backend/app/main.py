"""CareerForge API.

Run locally:  .venv/Scripts/python -m uvicorn app.main:app --reload --port 8000
The Next.js frontend proxies /api/* to this server, so cookies stay first-party.
"""

import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from .config import get_settings
from .db import Base, engine
from .routers import auth, me

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

# Create tables if they don't exist yet. (Alembic migrations are the next step: see docs/LAUNCH.md.)
Base.metadata.create_all(engine)

app = FastAPI(title="CareerForge API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[get_settings().frontend_origin],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Cache-Control", "no-store")
    return response


@app.get("/health", tags=["ops"])
def health():
    return {"status": "ok"}


app.include_router(auth.router)
app.include_router(me.router)
