from __future__ import annotations


class DomainError(Exception):
    pass


class NotFound(DomainError):
    pass


class Forbidden(DomainError):
    pass


__all__ = ["DomainError", "Forbidden", "NotFound"]

