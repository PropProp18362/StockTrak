from __future__ import annotations

import os
from typing import List

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


def _list_from_env(value: str | None) -> List[str]:
  if not value:
    return []
  return [item.strip() for item in value.split(",") if item.strip()]


def get_settings() -> dict[str, str | list[str]]:
  return {
    "api_key": os.getenv("AI_SERVICE_API_KEY", ""),
    "database_url": os.getenv("AI_DATABASE_URL", "sqlite:///./ai.sqlite"),
    "allowed_origins": _list_from_env(os.getenv("AI_WS_ALLOWED_ORIGINS", "")),
  }


settings = get_settings()

app = FastAPI(title="Acme AI Service")

allowed_origins = settings["allowed_origins"] or ["*"]

app.add_middleware(
  CORSMiddleware,
  allow_origins=allowed_origins,
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict[str, str | list[str]]:
  return {
    "status": "ok",
    "service": "ai",
    "config": settings,
  }
