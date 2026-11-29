import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.db import Base, get_db
from app.main import app
from app.routers import auth


@pytest.fixture()
def client():
    # Fresh in-memory database per test.
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    Base.metadata.create_all(engine)
    TestSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)

    def override():
        db = TestSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override
    auth.login_limiter._hits.clear()
    auth.email_limiter._hits.clear()
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def register(client, email="sam@example.com", password="forge-ahead-42", name="Sam Lee"):
    return client.post("/auth/register", json={"email": email, "password": password, "name": name})
