"""Starts the API on a fresh SQLite database for end-to-end tests."""
import os
import pathlib
import sys

import uvicorn

db = pathlib.Path(__file__).resolve().parent.parent / "e2e.db"
db.unlink(missing_ok=True)
os.environ["DATABASE_URL"] = f"sqlite:///{db.as_posix()}"
sys.path.insert(0, str(db.parent))
uvicorn.run("app.main:app", host="127.0.0.1", port=8000, log_level="warning")
