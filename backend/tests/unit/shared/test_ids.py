from __future__ import annotations

from uuid import UUID

from girlsgirl.shared.ids import FeedbackId, MatchId, ProfileId, RequestId


def test_id_newtypes_wrap_uuids() -> None:
    raw = UUID("11111111-1111-1111-1111-111111111111")
    pid = ProfileId(raw)
    rid = RequestId(raw)
    mid = MatchId(raw)
    fid = FeedbackId(raw)

    # Newtype values are still UUIDs at runtime.
    assert pid == raw
    assert rid == raw
    assert mid == raw
    assert fid == raw
