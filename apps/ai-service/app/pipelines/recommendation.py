"""Recommendation engine combining quantitative signals and user preferences."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Mapping, Optional

import numpy as np
import pandas as pd

from .features import FeatureOutput


@dataclass(slots=True)
class RecommendationConfig:
    risk_aversion: float = 0.5  # 0 (risk seeking) -> 1 (risk averse)
    volatility_window: int = 5
    momentum_window: int = 5
    diversification_weight: float = 0.1
    preference_weight: float = 0.2


@dataclass(slots=True)
class UserPreferences:
    sector_weights: Mapping[str, float] = field(default_factory=dict)
    favorite_symbols: Mapping[str, float] = field(default_factory=dict)


def generate_recommendations(
    feature_output: FeatureOutput,
    config: RecommendationConfig | None = None,
    preferences: UserPreferences | None = None,
) -> pd.DataFrame:
    if config is None:
        config = RecommendationConfig()
    if preferences is None:
        preferences = UserPreferences()

    features = feature_output.features
    if features.empty:
        return pd.DataFrame(columns=["symbol", "score", "rationale", "risk_level"])

    agg = features.reset_index().groupby("symbol").agg(
        momentum_mean=(f"momentum_{config.momentum_window}", "mean"),
        volatility_mean=(f"volatility_{config.volatility_window}", "mean"),
        sma_ratio=(f"sma_ratio_{config.momentum_window}", "mean"),
    )

    agg.fillna(0.0, inplace=True)

    scores = []
    for symbol, row in agg.iterrows():
        momentum_score = row["momentum_mean"]
        volatility_penalty = config.risk_aversion * row["volatility_mean"]
        trend_component = row["sma_ratio"] - 1

        preference_boost = preferences.favorite_symbols.get(symbol, 0.0)
        sector = _infer_sector(symbol)
        diversification_bonus = _diversification_score(
            sector,
            preferences.sector_weights,
            config.diversification_weight,
        )

        raw_score = momentum_score + trend_component - volatility_penalty
        final_score = raw_score + config.preference_weight * (preference_boost + diversification_bonus)

        risk_level = _risk_bucket(row["volatility_mean"], config.risk_aversion)
        rationale = (
            f"Momentum {momentum_score:.3f}, trend {trend_component:.3f}, volatility {row['volatility_mean']:.3f}, "
            f"preferences boost {preference_boost:.3f}, diversification {diversification_bonus:.3f}"
        )

        scores.append(
            {
                "symbol": symbol,
                "score": float(final_score),
                "rationale": rationale,
                "risk_level": risk_level,
                "volatility": float(row["volatility_mean"]),
            }
        )

    scored = pd.DataFrame(scores)
    scored.sort_values("score", ascending=False, inplace=True)
    return scored


def _risk_bucket(volatility: float, risk_aversion: float) -> str:
    threshold_low = max(0.01, 0.05 * (1 - risk_aversion))
    threshold_high = threshold_low * 2

    if volatility <= threshold_low:
        return "low"
    if volatility <= threshold_high:
        return "medium"
    return "high"


def _diversification_score(
    sector: Optional[str],
    sector_weights: Mapping[str, float],
    diversification_weight: float,
) -> float:
    if not sector or not sector_weights:
        return 0.0

    preferred_weight = sector_weights.get(sector, 0.0)
    average_weight = np.mean(list(sector_weights.values())) if sector_weights else 0.0
    return diversification_weight * (preferred_weight - average_weight)


def _infer_sector(symbol: str) -> Optional[str]:
    # Simple heuristic: map by first letter range to pseudo-sectors when not provided.
    if symbol[:1].upper() < "F":
        return "technology"
    if symbol[:1].upper() < "M":
        return "industrial"
    if symbol[:1].upper() < "T":
        return "consumer"
    return "utilities"
