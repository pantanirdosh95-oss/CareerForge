"""Outgoing email.

The "console" backend logs the message (including the link) so verification and
password reset can be tested locally without an email provider. Before launch,
add a real backend (SMTP or an email API) here and set EMAIL_BACKEND accordingly.
"""

import logging

from .config import get_settings

log = logging.getLogger("careerforge.email")

# Last message per recipient, so tests and local development can read links.
OUTBOX: dict[str, dict[str, str]] = {}


def send_email(to: str, subject: str, body: str) -> None:
    settings = get_settings()
    OUTBOX[to] = {"subject": subject, "body": body}
    if settings.email_backend == "console":
        log.warning("\n--- EMAIL (console backend) ---\nTo: %s\nSubject: %s\n\n%s\n-------------------------------", to, subject, body)
        return
    raise RuntimeError(f"Email backend '{settings.email_backend}' is not configured.")


def verification_email(to: str, name: str, token: str) -> None:
    link = f"{get_settings().frontend_origin}/verify?token={token}"
    send_email(to, "Verify your CareerForge email", f"Hi {name},\n\nConfirm your email to secure your account:\n{link}\n\nThis link expires in 48 hours.")


def reset_email(to: str, name: str, token: str) -> None:
    link = f"{get_settings().frontend_origin}/reset-password?token={token}"
    send_email(to, "Reset your CareerForge password", f"Hi {name},\n\nReset your password here:\n{link}\n\nThis link expires in 1 hour. If you didn't ask for this, you can ignore this email.")
