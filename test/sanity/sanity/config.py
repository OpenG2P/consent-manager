import os
from dataclasses import dataclass


def _bool(value, default=False):
    if value is None:
        return default
    return str(value).lower() in ("1", "true", "yes", "on")


@dataclass
class Config:
    # CM is split by API audience (staff / partner). base_url is the STAFF api
    # (Keycloak); partner_base_url is the PARTNER api (/validate, JWKS,
    # receipts). Default partner→base_url so a single audience=all instance works.
    base_url: str          # STAFF api base, e.g. http://consent-manager-api (no path prefix)
    partner_base_url: str  # PARTNER api base, e.g. http://consent-manager-partner-api
    verify_tls: bool
    fail_on_error: bool    # propagate pytest exit code (CD gating) — handled in entrypoint
    auth_enabled: bool     # whether the CM enforces Keycloak auth

    @classmethod
    def from_env(cls) -> "Config":
        base_url = (os.environ.get("SANITY_BASE_URL") or "http://localhost:8000").rstrip("/")
        return cls(
            base_url=base_url,
            # Default the partner base to the staff base so a single audience=all
            # instance (dev) works; the split deployment sets it to the partner api.
            partner_base_url=(os.environ.get("SANITY_PARTNER_BASE_URL") or base_url).rstrip("/"),
            verify_tls=_bool(os.environ.get("SANITY_VERIFY_TLS"), True),
            fail_on_error=_bool(os.environ.get("SANITY_FAIL_ON_ERROR"), False),
            auth_enabled=_bool(os.environ.get("SANITY_AUTH_ENABLED"), True),
        )
