"""Optional email notification via Resend API or SMTP (never fails request after DB save)."""
from __future__ import annotations

import logging
import smtplib
from email.message import EmailMessage
from typing import Any

import httpx

from .config import settings

logger = logging.getLogger("portfolio.mailer")


async def send_contact_notification(inquiry: dict[str, Any], inquiry_id: int) -> bool:
    subject = f"[Portfolio #{inquiry_id}] {inquiry['inquiry_type'].title()} inquiry from {inquiry['name']}"
    services = ", ".join(inquiry.get("services") or []) or "N/A"
    body = (
        f"Type: {inquiry['inquiry_type']}\n"
        f"Name: {inquiry['name']}\n"
        f"Email: {inquiry['email']}\n"
        f"Company: {inquiry.get('company') or 'N/A'}\n"
        f"Services: {services}\n"
        f"Budget: {inquiry.get('budget') or 'N/A'}\n"
        f"Timeline: {inquiry.get('timeline') or 'N/A'}\n\n"
        f"Message:\n{inquiry['message']}\n"
    )

    if settings.resend_api_key:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                resp = await client.post(
                    "https://api.resend.com/emails",
                    headers={"Authorization": f"Bearer {settings.resend_api_key}"},
                    json={
                        "from": "Portfolio <onboarding@resend.dev>",
                        "to": [settings.contact_to_email],
                        "reply_to": inquiry["email"],
                        "subject": subject,
                        "text": body,
                    },
                )
                return 200 <= resp.status_code < 300
        except Exception:
            return False

    if settings.smtp_host and settings.smtp_user and settings.smtp_pass:
        try:
            clean_pass = settings.smtp_pass.replace(" ", "")
            msg = EmailMessage()
            msg["Subject"] = subject
            msg["From"] = settings.smtp_user
            msg["To"] = settings.contact_to_email
            msg["Reply-To"] = inquiry["email"]
            msg.set_content(body)
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as server:
                server.starttls()
                server.login(settings.smtp_user, clean_pass)
                server.send_message(msg)
            return True
        except Exception as exc:
            logger.warning("SMTP notification failed (%s); inquiry #%s saved in DB.", type(exc).__name__, inquiry_id)
            return False

    return False
