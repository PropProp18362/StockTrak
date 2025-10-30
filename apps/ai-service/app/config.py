"""Application configuration powered by Pydantic settings."""

from functools import lru_cache
from typing import Optional

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Runtime configuration for the AI service."""

    app_name: str = Field(default="AI Service")
    environment: str = Field(default="development")
    database_url: str = Field(
        default="sqlite+aiosqlite:///./ai_service.db",
        description="SQLAlchemy database URL pointing at the shared analytics database.",
    )
    retrain_interval_minutes: int = Field(
        default=60,
        description="Interval in minutes that background retraining jobs should run.",
    )
    historical_fetch_window_days: int = Field(
        default=30,
        description="Number of trailing days of price history to ingest when training models.",
    )
    historical_data_endpoint: Optional[str] = Field(
        default=None,
        description="Optional HTTP endpoint for fetching historical price data remotely.",
    )
    max_recommendations: int = Field(
        default=10,
        description="Upper bound on recommendation results returned by the API.",
    )
    enable_background_tasks: bool = Field(
        default=True,
        description="Toggle background retraining tasks on application startup.",
    )

    model_config = SettingsConfigDict(env_prefix="AI_", env_file=".env", extra="allow")


@lru_cache
def get_settings() -> Settings:
    """Return a cached settings instance."""

    return Settings()
