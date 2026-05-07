from __future__ import annotations

# Single source of truth for analytics event names. Keep the same strings
# in `frontend/lib/analytics-events.ts`.

LANDING_VIEW = "landing_view"

SIGNUP_START = "signup_start"
SIGNUP_COMPLETE = "signup_complete"

FEEDBACK_OPEN = "feedback_open"
FEEDBACK_SUBMIT = "feedback_submit"

REQUEST_START = "request_start"
REQUEST_COMPLETE = "request_complete"

PROVIDER_START = "provider_start"
PROVIDER_COMPLETE = "provider_complete"


# Funnel pairs the admin dashboard surfaces. Defined once and reused.
FUNNELS: list[tuple[str, str, str]] = [
    ("Sign-up", SIGNUP_START, SIGNUP_COMPLETE),
    ("Feedback", FEEDBACK_OPEN, FEEDBACK_SUBMIT),
    ("Submit request", REQUEST_START, REQUEST_COMPLETE),
    ("Become provider", PROVIDER_START, PROVIDER_COMPLETE),
]


__all__ = [
    "FEEDBACK_OPEN",
    "FEEDBACK_SUBMIT",
    "FUNNELS",
    "LANDING_VIEW",
    "PROVIDER_COMPLETE",
    "PROVIDER_START",
    "REQUEST_COMPLETE",
    "REQUEST_START",
    "SIGNUP_COMPLETE",
    "SIGNUP_START",
]
