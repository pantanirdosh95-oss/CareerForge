"""Environment-driven settings. Copy .env.example to .env to override defaults."""

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # SQLite works out of the box for local development.
    # For PostgreSQL: postgresql+psycopg://user:password@localhost:5432/careerforge
    database_url: str = "sqlite:///./careerforge.db"

    # Where the frontend runs (used for CORS and links in emails).
    frontend_origin: str = "http://localhost:3000"

    # Session cookie settings. In production serve over HTTPS and set COOKIE_SECURE=true.
    session_days: int = 30
    cookie_name: str = "cf_session"
    cookie_secure: bool = False

    # Email: "console" prints messages (verification / reset links) to the server log.
    # A real provider (e.g. SMTP or an email API) must be configured before launch.
    email_backend: str = "console"

    # Max size of a user's stored workspace JSON, in bytes.
    max_data_bytes: int = 2_000_000

    # Simple login throttling (per email + IP).
    login_max_attempts: int = 8
    login_window_seconds: int = 900


@lru_cache
def get_settings() -> Settings:
    return Settings()
