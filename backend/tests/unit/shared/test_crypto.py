from __future__ import annotations

from girlsgirl.shared.crypto import constant_time_eq


def test_equal_strings_match() -> None:
    assert constant_time_eq("abc", "abc") is True


def test_different_strings_dont_match() -> None:
    assert constant_time_eq("abc", "abd") is False


def test_different_lengths_dont_match() -> None:
    assert constant_time_eq("abc", "abcd") is False


def test_empty_strings_match() -> None:
    assert constant_time_eq("", "") is True
