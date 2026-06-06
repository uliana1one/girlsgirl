"""Pure email composition helpers.

Each builder returns ``(subject, html)`` so the router stays a thin orchestrator
and copy/links live in one place.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from girlsgirl.domain.models import Profile, Request


def _esc(value: str) -> str:
    return (
        value.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
    )


def build_feedback_email(record: dict[str, Any]) -> tuple[str, str] | None:
    msg = (record.get("message") or "").strip()
    if not msg:
        return None
    page_url = (record.get("page_url") or "").strip()
    html = f"<p>{_esc(msg)}</p>"
    if page_url:
        html += f"<p>Page: <code>{_esc(page_url)}</code></p>"
    return ("New feedback", html)


def build_request_email(record: dict[str, Any]) -> tuple[str, str] | None:
    title = (record.get("title") or "").strip()
    if not title:
        return None
    desc = (record.get("description") or "").strip()
    budget = (record.get("budget") or "").strip()
    user_id = record.get("user_id") or ""
    html = f"<p><strong>{_esc(title)}</strong></p><p>{_esc(desc)}</p>"
    if budget:
        html += f"<p>Budget: {_esc(budget)}</p>"
    if user_id:
        html += f"<p>From user: <code>{_esc(str(user_id))}</code></p>"
    return (f"New request: {title}", html)


def build_new_account_email(record: dict[str, Any]) -> tuple[str, str] | None:
    """Email when a new row appears in ``profiles`` (typically right after sign-up)."""

    raw_id = record.get("id")
    if raw_id is None or str(raw_id).strip() == "":
        return None
    profile_id = str(raw_id).strip()
    full_name = (record.get("full_name") or "").strip() or "(no name yet)"
    status = (record.get("verification_status") or "pending").strip()
    html_parts = [
        "<p>A new user registered.</p>",
        f"<p>Name on profile: <strong>{_esc(full_name)}</strong></p>",
        f"<p>Profile id: <code>{_esc(profile_id)}</code></p>",
        f"<p>Verification status: <code>{_esc(status)}</code></p>",
    ]
    created = record.get("created_at")
    if created:
        html_parts.append(f"<p>Created at: <code>{_esc(str(created))}</code></p>")
    label = full_name if full_name != "(no name yet)" else f"{profile_id[:8]}..."
    return (f"New account: {label}", "".join(html_parts))


def is_verification_submission(record: dict[str, Any], old_record: dict[str, Any]) -> bool:
    """Did the user just upload a verification video for the first time?"""

    new_path = (record.get("verification_video_path") or "").strip()
    old_path = (old_record.get("verification_video_path") or "").strip()
    if not new_path or new_path == old_path:
        return False
    return (record.get("verification_status") or "") == "pending"


def is_provider_enrollment(record: dict[str, Any], old_record: dict[str, Any]) -> bool:
    """Did the user just flip ``is_provider`` from false to true?"""

    return bool(record.get("is_provider")) and not bool(old_record.get("is_provider"))


def build_verification_email(
    record: dict[str, Any],
    *,
    signed_video_url: str | None,
) -> tuple[str, str]:
    full_name = (record.get("full_name") or "").strip() or "(no name on file)"
    profile_id = record.get("id") or ""
    words = (record.get("verification_words") or "").strip()
    parts = [
        f"<p><strong>{_esc(full_name)}</strong> just submitted a video for verification.</p>",
        f"<p>Profile id: <code>{_esc(str(profile_id))}</code></p>",
    ]
    if words:
        parts.append(f"<p>Expected words: <em>{_esc(words)}</em></p>")
    if signed_video_url:
        parts.append(
            f'<p><a href="{_esc(signed_video_url)}">Watch the verification video</a> '
            "(link expires soon).</p>"
        )
    else:
        parts.append("<p>(No signed video URL could be generated.)</p>")
    parts.append(
        '<p>Approve or reject in the admin queue: <a href="/admin/queue">/admin/queue</a></p>'
    )
    return (f"Verification submitted: {full_name}", "".join(parts))


def build_match_email(
    provider: "Profile",
    request: "Request",
    *,
    dashboard_url: str = "",
) -> tuple[str, str]:
    """Email sent to the matched provider when admin creates a match."""
    name = (provider.full_name or "").strip() or "there"
    title = (request.title or "").strip() or "a new job"
    desc = (request.description or "").strip()
    city = (request.city or "").strip()
    budget = (request.budget or "").strip()

    parts = [
        f"<p>Hi {_esc(name)},</p>",
        f"<p>Great news — you've been matched to a new job: "
        f"<strong>{_esc(title)}</strong></p>",
    ]
    if desc:
        parts.append(f"<p>{_esc(desc)}</p>")
    if city:
        parts.append(f"<p><strong>Location:</strong> {_esc(city)}</p>")
    if budget:
        parts.append(f"<p><strong>Budget:</strong> {_esc(budget)}</p>")

    if dashboard_url:
        parts.append(
            f'<p><a href="{_esc(dashboard_url)}">Log in to your dashboard</a> '
            "to see full details and mark the job as started when you begin.</p>"
        )
    else:
        parts.append(
            "<p>Log in to your dashboard to see full details and mark the job as "
            "started when you begin.</p>"
        )

    return (f"New job match: {title}", "".join(parts))


def build_provider_email(record: dict[str, Any]) -> tuple[str, str]:
    full_name = (record.get("full_name") or "").strip() or "(no name on file)"
    skills = (record.get("provider_skills") or "").strip()
    desc = (record.get("provider_description") or "").strip()
    profile_id = record.get("id") or ""
    parts = [
        f"<p><strong>{_esc(full_name)}</strong> wants to enroll as a provider.</p>",
        f"<p>Profile id: <code>{_esc(str(profile_id))}</code></p>",
    ]
    if skills:
        parts.append(f"<p>Skills: {_esc(skills)}</p>")
    if desc:
        parts.append(f"<p>About: {_esc(desc)}</p>")
    return (f"Provider signup: {full_name}", "".join(parts))


__all__ = [
    "build_feedback_email",
    "build_match_email",
    "build_new_account_email",
    "build_provider_email",
    "build_request_email",
    "build_verification_email",
    "is_provider_enrollment",
    "is_verification_submission",
]
