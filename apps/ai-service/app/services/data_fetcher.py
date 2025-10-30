"""Utilities for retrieving historical market data used by the AI pipelines."""

from __future__ import annotations

import logging
from datetime import datetime, timedelta
from typing import Optional, Sequence

import httpx
import numpy as np
import pandas as pd
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import Settings

LOGGER = logging.getLogger(__name__)


class HistoricalPriceFetcher:
    """Load historical price data from the shared database or external APIs."""

    def __init__(self, session: AsyncSession, settings: Settings):
        self._session = session
        self._settings = settings

    async def fetch(
        self,
        symbols: Optional[Sequence[str]],
        lookback_days: Optional[int] = None,
    ) -> pd.DataFrame:
        lookback = lookback_days or self._settings.historical_fetch_window_days
        since = datetime.utcnow() - timedelta(days=lookback)

        dataframes: list[pd.DataFrame] = []

        db_frame = await self._fetch_from_database(symbols, since)
        if not db_frame.empty:
            dataframes.append(db_frame)

        if not dataframes and self._settings.historical_data_endpoint:
            remote_frame = await self._fetch_from_endpoint(symbols, since)
            if not remote_frame.empty:
                dataframes.append(remote_frame)

        if not dataframes:
            LOGGER.warning(
                "Falling back to synthetic price history because no upstream data source was available.",
            )
            dataframes.append(self._generate_synthetic(symbols, since))

        combined = pd.concat(dataframes, ignore_index=True)
        combined.sort_values(by=["symbol", "timestamp"], inplace=True)
        return combined

    async def _fetch_from_database(
        self,
        symbols: Optional[Sequence[str]],
        since: datetime,
    ) -> pd.DataFrame:
        columns = ["symbol", "timestamp", "close_price"]
        base_query = "SELECT symbol, timestamp, close_price FROM price_history WHERE timestamp >= :since"

        params: dict[str, object] = {"since": since}
        if symbols:
            base_query += " AND symbol = ANY(:symbols)"
            params["symbols"] = list(symbols)

        try:
            result = await self._session.execute(text(base_query), params)
        except Exception as exc:  # pragma: no cover - defensive against missing tables
            LOGGER.debug("Database price history lookup failed: %s", exc)
            return pd.DataFrame(columns=columns)

        rows = result.fetchall()
        if not rows:
            return pd.DataFrame(columns=columns)

        records = [tuple(row) for row in rows]
        frame = pd.DataFrame(records, columns=columns)
        frame.rename(columns={"close_price": "price"}, inplace=True)
        return frame

    async def _fetch_from_endpoint(
        self,
        symbols: Optional[Sequence[str]],
        since: datetime,
    ) -> pd.DataFrame:
        url = self._settings.historical_data_endpoint
        if not url:
            return pd.DataFrame(columns=["symbol", "timestamp", "price"])

        params = {"since": since.isoformat()}
        if symbols:
            params["symbols"] = ",".join(symbols)

        async with httpx.AsyncClient(timeout=10.0) as client:
            try:
                response = await client.get(url, params=params)
                response.raise_for_status()
                payload = response.json()
            except (httpx.HTTPError, ValueError) as exc:
                LOGGER.error("Failed to fetch historical data from %s: %s", url, exc)
                return pd.DataFrame(columns=["symbol", "timestamp", "price"])

        frame = pd.DataFrame(payload)
        if not frame.empty:
            frame["timestamp"] = pd.to_datetime(frame["timestamp"], utc=True)
        return frame

    def _generate_synthetic(self, symbols: Optional[Sequence[str]], since: datetime) -> pd.DataFrame:
        assets = list(symbols) if symbols else ["SYNTH-A", "SYNTH-B", "SYNTH-C"]
        rows: list[dict[str, object]] = []
        periods = int((datetime.utcnow() - since).days) or 1
        timestamps = [datetime.utcnow() - timedelta(days=periods - idx) for idx in range(periods)]

        for symbol in assets:
            price = float(np.random.uniform(50, 150))
            drift = np.random.uniform(-0.001, 0.001)
            volatility = np.random.uniform(0.01, 0.03)
            for ts in timestamps:
                shock = np.random.normal(drift, volatility)
                price = max(price * (1 + shock), 1.0)
                rows.append({"symbol": symbol, "timestamp": ts, "price": price})

        frame = pd.DataFrame(rows)
        frame["timestamp"] = pd.to_datetime(frame["timestamp"], utc=True)
        return frame


async def fetch_prices(
    session: AsyncSession,
    settings: Settings,
    symbols: Optional[Sequence[str]],
    lookback_days: Optional[int] = None,
) -> pd.DataFrame:
    """Convenience coroutine returning price history."""

    fetcher = HistoricalPriceFetcher(session, settings)
    return await fetcher.fetch(symbols, lookback_days)
