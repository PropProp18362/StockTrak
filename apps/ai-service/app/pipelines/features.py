"""Feature engineering used by the AI service pipelines."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Dict, Sequence

import pandas as pd


@dataclass(slots=True)
class FeatureConfig:
    """Configuration describing how to prepare features from price history."""

    feature_windows: Sequence[int] = (3, 5, 10)
    minimum_history: int = 15


@dataclass(slots=True)
class FeatureOutput:
    """Structured representation of engineered features."""

    features: pd.DataFrame
    metadata: Dict[str, dict] = field(default_factory=dict)


def prepare_price_features(
    prices: pd.DataFrame,
    config: FeatureConfig | None = None,
) -> FeatureOutput:
    """Generate predictive features from raw OHLC price history.

    The returned dataframe is indexed by timestamp and contains per-symbol feature
    columns suitable for both prediction and recommendation tasks.
    """

    if config is None:
        config = FeatureConfig()

    if prices.empty:
        raise ValueError("Historical price frame is empty; unable to build features.")

    working = prices.copy()
    working["timestamp"] = pd.to_datetime(working["timestamp"], utc=True)
    working.sort_values(["symbol", "timestamp"], inplace=True)

    feature_frames: list[pd.DataFrame] = []
    metadata: Dict[str, dict] = {}

    for symbol, group in working.groupby("symbol", sort=False):
        enriched = _build_symbol_features(group, config)
        if enriched.empty:
            continue
        enriched["symbol"] = symbol
        feature_frames.append(enriched)
        metadata[symbol] = {
            "start": enriched.index.min().isoformat(),
            "end": enriched.index.max().isoformat(),
            "feature_windows": list(config.feature_windows),
        }

    if not feature_frames:
        raise ValueError("Feature engineering produced no usable samples.")

    combined = pd.concat(feature_frames).sort_index()
    combined = combined.dropna(subset=["target_return"])

    if combined.empty:
        raise ValueError("Insufficient feature rows after dropping missing targets.")

    return FeatureOutput(features=combined, metadata=metadata)


def _build_symbol_features(group: pd.DataFrame, config: FeatureConfig) -> pd.DataFrame:
    """Compute timeseries features for a single symbol."""

    prices = group.set_index("timestamp").sort_index()
    prices = prices.rename(columns={"price": "close"})

    if len(prices) < config.minimum_history:
        return pd.DataFrame()

    frame = pd.DataFrame(index=prices.index)
    frame["close"] = prices["close"]
    frame["log_return"] = frame["close"].pct_change().fillna(0.0)

    for window in config.feature_windows:
        frame[f"momentum_{window}"] = frame["close"].pct_change(periods=window)
        frame[f"volatility_{window}"] = frame["log_return"].rolling(window=window).std()
        frame[f"sma_ratio_{window}"] = frame["close"] / frame["close"].rolling(window=window).mean()

    frame["target_return"] = frame["close"].pct_change().shift(-1)
    frame.dropna(inplace=True)

    return frame
