from __future__ import annotations

from dataclasses import dataclass

from supabase import create_client

from girlsgirl.infra.protocols import SignerProtocol


@dataclass(frozen=True)
class SupabaseSigner(SignerProtocol):
    url: str
    service_role_key: str

    def create_signed_verification_url(self, *, path: str, ttl_seconds: int) -> str:
        client = create_client(self.url, self.service_role_key)
        res = client.storage.from_("verifications").create_signed_url(path, ttl_seconds)
        signed = res.get("signedURL") or res.get("signedUrl")
        if not signed:
            raise RuntimeError("failed to create signed url")
        return signed


__all__ = ["SupabaseSigner"]

