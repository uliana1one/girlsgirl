from __future__ import annotations

from unittest.mock import MagicMock, patch

from girlsgirl.infra.mailer import GmailSmtpMailer


def test_gmail_smtp_skips_when_app_password_empty() -> None:
    mailer = GmailSmtpMailer(address="sender@gmail.com", app_password="")
    with patch("girlsgirl.infra.mailer.smtplib.SMTP") as smtp_cls:
        mailer.send(to="admin@example.com", subject="Test", html="<p>Hi</p>")
    smtp_cls.assert_not_called()


def test_gmail_smtp_sends_message() -> None:
    mailer = GmailSmtpMailer(address="sender@gmail.com", app_password="app-secret")
    mock_smtp = MagicMock()
    mock_ctx = MagicMock()
    mock_ctx.__enter__ = MagicMock(return_value=mock_smtp)
    mock_ctx.__exit__ = MagicMock(return_value=False)

    with patch("girlsgirl.infra.mailer.smtplib.SMTP", return_value=mock_ctx):
        mailer.send(to="admin@example.com", subject="Hello", html="<p>Body</p>")

    mock_smtp.starttls.assert_called_once()
    mock_smtp.login.assert_called_once_with("sender@gmail.com", "app-secret")
    mock_smtp.send_message.assert_called_once()
    sent = mock_smtp.send_message.call_args[0][0]
    assert sent["Subject"] == "Hello"
    assert sent["From"] == "sender@gmail.com"
    assert sent["To"] == "admin@example.com"
