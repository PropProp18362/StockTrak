"""Database utilities for the AI service."""

from __future__ import annotations

from collections.abc import AsyncGenerator
from typing import Optional

from sqlalchemy import MetaData
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.pool import StaticPool

from .config import Settings, get_settings

NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}

metadata = MetaData(naming_convention=NAMING_CONVENTION)
Base = declarative_base(metadata=metadata)

_engine: Optional[AsyncEngine] = None
_session_factory: Optional[async_sessionmaker[AsyncSession]] = None


def _is_memory_sqlite(database_url: str) -> bool:
    return database_url.startswith("sqlite+aiosqlite:///:memory:")


def _is_sqlite(database_url: str) -> bool:
    return database_url.startswith("sqlite+aiosqlite")


def create_engine_from_settings(settings: Settings) -> AsyncEngine:
    """Create a new async engine from the provided settings."""

    engine_kwargs: dict[str, object] = {"future": True}
    connect_args: dict[str, object] = {}

    if _is_memory_sqlite(settings.database_url):
        engine_kwargs["poolclass"] = StaticPool
    if _is_sqlite(settings.database_url):
        connect_args = {"check_same_thread": False}

    return create_async_engine(
        settings.database_url,
        connect_args=connect_args,
        echo=False,
        **engine_kwargs,
    )


def get_engine(settings: Optional[Settings] = None) -> AsyncEngine:
    """Return the configured async engine, creating it on first access."""

    global _engine, _session_factory

    if _engine is None:
        resolved_settings = settings or get_settings()
        _engine = create_engine_from_settings(resolved_settings)
        _session_factory = async_sessionmaker(
            _engine,
            expire_on_commit=False,
            autoflush=False,
        )

    return _engine


def get_session_factory(settings: Optional[Settings] = None) -> async_sessionmaker[AsyncSession]:
    """Return the session factory tied to the configured engine."""

    global _session_factory

    if _session_factory is None:
        engine = get_engine(settings)
        _session_factory = async_sessionmaker(
            engine,
            expire_on_commit=False,
            autoflush=False,
        )

    return _session_factory


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency yielding a managed database session."""

    session_factory = get_session_factory()
    async with session_factory() as session:
        yield session


async def init_db(settings: Optional[Settings] = None) -> None:
    """Create database schema for the service if it does not exist."""

    engine = get_engine(settings)
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)


async def reset_db() -> None:
    """Tear down database connections and cached engines (useful for tests)."""

    global _engine, _session_factory

    if _engine is not None:
        await _engine.dispose()

    _engine = None
    _session_factory = None
