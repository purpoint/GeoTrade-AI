from functools import lru_cache
from pathlib import Path

from pydantic import ValidationInfo, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# services/backend/src/geotrade_ai/core/config.py -> repo root
REPO_ROOT = Path(__file__).resolve().parents[5]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(REPO_ROOT / ".env", ".env"), extra="ignore")

    app_version: str = "0.1.0"
    log_level: str = "INFO"
    database_url: str = "postgresql+psycopg://geotrade:geotrade-dev@localhost:5432/geotrade"
    db_pool_size: int = 5
    cors_origins: str = "http://localhost:3000"
    operator_token: str = ""
    data_dir: Path = REPO_ROOT / "data"

    # LLM (Qwen 3.8 27B on Groq); keyword scorer is the fallback
    enable_llm: bool = False
    llm_provider: str = "groq"
    llm_model: str = "qwen/qwen3.8-27b"
    llm_base_url: str = "https://api.groq.com/openai/v1"
    groq_api_key: str = ""
    llm_daily_budget: int = 150
    llm_per_minute: int = 5  # Groq free tier: 8K tokens/min is about 5 batches of 10 headlines
    llm_batch_size: int = 10
    llm_timeout_s: float = 20.0

    # worker
    enable_prices: bool = True
    feed_poll_seconds: int = 60
    pipeline_tick_seconds: float = 3.0
    pipeline_batch_size: int = 50
    article_max_age_hours: int = 72
    worker_metrics_port: int = 9101

    # auth (Phase 2)
    jwt_secret: str = "dev-only-change-me-jwt-secret-32-bytes!!"
    refresh_token_pepper: str = "dev-only-change-me-refresh-pepper-32-bytes!!"
    access_ttl_minutes: int = 15
    refresh_ttl_days: int = 30
    cookie_secure: bool = False  # true behind HTTPS (Render / Railway)
    # Next.js rewrites forward the browser IP in X-Forwarded-For.
    # shortcut: trusted unconditionally; restrict to the proxy's address if the API is exposed directly.
    trust_forwarded_for: bool = True
    rate_limit_auth_per_min: int = 10
    rate_limit_upload_per_min: int = 10
    rate_limit_default_per_min: int = 300
    operator_email: str = ""
    operator_password: str = ""

    # Daily Pulse digest (Phase 3). EMAIL_PROVIDER: log (nothing sent), smtp (Mailpit in dev) or brevo.
    public_web_url: str = "http://localhost:3000"
    enable_digest: bool = True
    enable_weekly_digest: bool = True
    digest_build_time_ist: str = "16:30"
    digest_default_send_time_ist: str = "17:00"
    weekly_digest_time_ist: str = "09:00"
    email_provider: str = "log"
    email_from: str = "samvam0821@gmail.com"
    email_from_name: str = "GeoTrade-AI Daily Pulse"
    email_daily_quota: int = 300
    brevo_api_key: str = ""
    smtp_host: str = "localhost"
    smtp_port: int = 1025
    unsubscribe_token_secret: str = "dev-only-change-me-unsubscribe-secret!!"
    email_webhook_secret: str = ""

    # api
    cache_ttl_seconds: float = 20.0
    sse_heartbeat_seconds: float = 15.0

    @field_validator("jwt_secret", "refresh_token_pepper", "unsubscribe_token_secret", mode="before")
    @classmethod
    def _strong_secret(cls, v: str, info: ValidationInfo) -> str:
        if not v:  # unset: keep the development default (never deploy without setting it)
            return str(cls.model_fields[info.field_name or ""].default)
        if len(v) < 32:
            raise ValueError(f"{(info.field_name or '').upper()} must be at least 32 characters")
        return v

    @model_validator(mode="after")
    def _no_dev_secrets_in_production(self) -> "Settings":
        # the defaults are public in the repository: anyone could forge a login with them
        secrets = (self.jwt_secret, self.refresh_token_pepper, self.unsubscribe_token_secret)
        if self.cookie_secure and any(s.startswith("dev-only-") for s in secrets):
            raise ValueError(
                "set JWT_SECRET, REFRESH_TOKEN_PEPPER and UNSUBSCRIBE_TOKEN_SECRET when COOKIE_SECURE=true"
            )
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
