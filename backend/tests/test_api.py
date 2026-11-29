import re

from fastapi.testclient import TestClient

from app.emails import OUTBOX
from app.main import app
from tests.conftest import register

WORKSPACE = {"version": 1, "profile": None, "applications": [{"id": "a1", "company": "Acme"}]}


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_register_sets_httponly_session_and_me_works(client):
    r = register(client)
    assert r.status_code == 201
    assert r.json()["email"] == "sam@example.com"
    cookie = r.headers["set-cookie"]
    assert "cf_session=" in cookie and "HttpOnly" in cookie and "SameSite=lax" in cookie
    assert client.get("/auth/me").json()["name"] == "Sam Lee"


def test_register_validation_and_duplicates(client):
    assert client.post("/auth/register", json={"email": "bad", "password": "forge-ahead-42", "name": "A"}).status_code == 422
    assert client.post("/auth/register", json={"email": "a@b.co", "password": "short1", "name": "A"}).status_code == 422
    assert client.post("/auth/register", json={"email": "a@b.co", "password": "onlyletterslong", "name": "A"}).status_code == 422
    assert register(client).status_code == 201
    dup = register(client, email="SAM@example.com")  # emails are case-insensitive
    assert dup.status_code == 409


def test_login_logout_and_generic_errors(client):
    register(client)
    client.post("/auth/logout", json={})
    assert client.get("/auth/me").status_code == 401
    bad = client.post("/auth/login", json={"email": "sam@example.com", "password": "wrong-password-1"})
    unknown = client.post("/auth/login", json={"email": "nobody@example.com", "password": "wrong-password-1"})
    assert bad.status_code == unknown.status_code == 401
    assert bad.json()["detail"] == unknown.json()["detail"]  # no account enumeration
    ok = client.post("/auth/login", json={"email": "Sam@Example.com", "password": "forge-ahead-42"})
    assert ok.status_code == 200
    assert client.get("/auth/me").status_code == 200


def test_login_rate_limit(client):
    register(client)
    client.post("/auth/logout", json={})
    codes = [client.post("/auth/login", json={"email": "sam@example.com", "password": "nope-nope-1"}).status_code for _ in range(9)]
    assert codes[-1] == 429


def test_password_stored_hashed(client):
    from app.models import User
    from app.db import get_db

    register(client)
    db = next(app.dependency_overrides[get_db]())
    user = db.query(User).one()
    assert user.password_hash.startswith("$argon2")
    assert "forge-ahead-42" not in user.password_hash


def test_data_sync_with_versions_and_conflicts(client):
    register(client)
    assert client.get("/me/data").json() == {"data": None, "version": 0, "updated_at": None}
    r = client.put("/me/data", json={"data": WORKSPACE, "base_version": 0})
    assert r.status_code == 200 and r.json()["version"] == 1
    # a second device that still thinks version is 0 gets a conflict with the latest copy
    stale = client.put("/me/data", json={"data": {**WORKSPACE, "applications": []}, "base_version": 0})
    assert stale.status_code == 409
    assert stale.json()["data"]["applications"][0]["company"] == "Acme"
    ok = client.put("/me/data", json={"data": {**WORKSPACE, "applications": []}, "base_version": 1})
    assert ok.json()["version"] == 2
    assert client.put("/me/data", json={"data": {"version": 99}, "base_version": 2}).status_code == 422


def test_users_are_isolated(client):
    register(client)
    client.put("/me/data", json={"data": WORKSPACE, "base_version": 0})
    other = TestClient(app)
    register(other, email="alex@example.com")
    assert other.get("/me/data").json()["data"] is None


def test_requires_auth_and_json(client):
    assert client.get("/me/data").status_code == 401
    register(client)
    r = client.put("/me/data", content="data=1", headers={"content-type": "application/x-www-form-urlencoded"})
    assert r.status_code == 415


def test_email_verification_flow(client):
    register(client)
    assert client.get("/auth/me").json()["email_verified"] is False
    token = re.search(r"token=([\w-]+)", OUTBOX["sam@example.com"]["body"]).group(1)
    assert client.post("/auth/verify", json={"token": token}).json()["email_verified"] is True
    assert client.post("/auth/verify", json={"token": token}).status_code == 400  # single use


def test_password_reset_signs_out_everywhere(client):
    register(client)
    assert client.post("/auth/forgot-password", json={"email": "nobody@example.com"}).status_code == 204
    assert client.post("/auth/forgot-password", json={"email": "sam@example.com"}).status_code == 204
    token = re.search(r"token=([\w-]+)", OUTBOX["sam@example.com"]["body"]).group(1)
    assert client.post("/auth/reset-password", json={"token": token, "password": "brand-new-pass-7"}).status_code == 204
    assert client.get("/auth/me").status_code == 401  # old session revoked
    assert client.post("/auth/login", json={"email": "sam@example.com", "password": "brand-new-pass-7"}).status_code == 200


def test_export_and_delete_account(client):
    register(client)
    client.put("/me/data", json={"data": WORKSPACE, "base_version": 0})
    exp = client.get("/me/export").json()
    assert exp["account"]["email"] == "sam@example.com" and exp["workspace"]["applications"]
    assert client.request("DELETE", "/me", json={}).status_code == 204
    assert client.post("/auth/login", json={"email": "sam@example.com", "password": "forge-ahead-42"}).status_code == 401


def test_session_endpoint_is_quiet_for_guests(client):
    assert client.get("/auth/session").json() == {"user": None}
    register(client)
    assert client.get("/auth/session").json()["user"]["email"] == "sam@example.com"
