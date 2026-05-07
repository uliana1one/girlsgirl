from __future__ import annotations

import pytest

from girlsgirl.domain.errors import DomainError, Forbidden, NotFound


def test_subclass_hierarchy() -> None:
    assert issubclass(NotFound, DomainError)
    assert issubclass(Forbidden, DomainError)
    assert issubclass(DomainError, Exception)


def test_can_raise_and_catch() -> None:
    with pytest.raises(NotFound):
        raise NotFound("missing")

    with pytest.raises(Forbidden):
        raise Forbidden("nope")

    with pytest.raises(DomainError):
        raise NotFound("also a domain error")
