from __future__ import annotations

from typing import NewType
from uuid import UUID

ProfileId = NewType("ProfileId", UUID)
RequestId = NewType("RequestId", UUID)
MatchId = NewType("MatchId", UUID)
FeedbackId = NewType("FeedbackId", UUID)

__all__ = ["FeedbackId", "MatchId", "ProfileId", "RequestId"]

