import pytest
from pydantic import ValidationError

from geotrade_ai.core.config import Settings

SECRETS = ("JWT_SECRET", "REFRESH_TOKEN_PEPPER", "UNSUBSCRIBE_TOKEN_SECRET")


def settings(monkeypatch: pytest.MonkeyPatch, **env: str) -> Settings:
    for name in (*SECRETS, "COOKIE_SECURE"):
        monkeypatch.delenv(name, raising=False)
    for name, value in env.items():
        monkeypatch.setenv(name, value)
    return Settings(_env_file=None)  # a clean machine: no .env


def test_starts_without_any_secrets_in_development(monkeypatch: pytest.MonkeyPatch) -> None:
    assert len(settings(monkeypatch).refresh_token_pepper) >= 32


def test_production_refuses_the_published_development_secrets(monkeypatch: pytest.MonkeyPatch) -> None:
    good = {name: name.lower().ljust(40, "x") for name in SECRETS}
    assert settings(monkeypatch, COOKIE_SECURE="true", **good).cookie_secure
    for missing in SECRETS:
        env = {k: v for k, v in good.items() if k != missing}
        with pytest.raises(ValidationError, match="COOKIE_SECURE"):
            settings(monkeypatch, COOKIE_SECURE="true", **env)
