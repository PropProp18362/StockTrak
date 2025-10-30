"""Prediction pipeline for price movement forecasting."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable, List

import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

from .features import FeatureOutput


@dataclass(slots=True)
class PriceMovementModel:
    """Container encapsulating the fitted sklearn pipeline."""

    pipeline: Pipeline
    feature_columns: List[str]

    def predict(self, feature_frame: pd.DataFrame) -> pd.DataFrame:
        if feature_frame.empty:
            raise ValueError("Feature frame is empty; cannot perform prediction.")

        predictors = feature_frame[self.feature_columns]
        predictions = self.pipeline.predict(predictors)
        confidences = _confidence_from_predictions(predictions)

        output = feature_frame.copy()
        output["predicted_return"] = predictions
        output["confidence"] = confidences
        return output


def train_price_movement_model(feature_output: FeatureOutput) -> PriceMovementModel:
    frame = feature_output.features
    feature_columns = [col for col in frame.columns if col not in {"symbol", "target_return"}]

    if not feature_columns:
        raise ValueError("No feature columns available for training.")

    pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
            ("model", LinearRegression()),
        ]
    )

    X = frame[feature_columns]
    y = frame["target_return"]

    pipeline.fit(X, y)

    return PriceMovementModel(pipeline=pipeline, feature_columns=feature_columns)


def forecast_returns(model: PriceMovementModel, feature_output: FeatureOutput) -> pd.DataFrame:
    predictions = model.predict(feature_output.features)
    result = predictions[["symbol", "predicted_return", "confidence"]].copy()
    result["timestamp"] = predictions.index
    result.reset_index(drop=True, inplace=True)
    return result


def _confidence_from_predictions(predictions: Iterable[float]) -> np.ndarray:
    preds = np.asarray(list(predictions))
    if preds.size == 0:
        return np.array([])

    dispersion = np.std(preds) + 1e-6
    confidences = 1 - (np.abs(preds - np.mean(preds)) / (dispersion + 1e-6))
    return np.clip(confidences, 0.0, 1.0)
