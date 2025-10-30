import pandas as pd

from app.pipelines.features import prepare_price_features
from app.pipelines.prediction import forecast_returns, train_price_movement_model


def test_training_and_forecast_pipeline_produces_results():
    timestamps = pd.date_range("2023-01-01", periods=40, freq="D", tz="UTC")
    prices = pd.DataFrame(
        {
            "symbol": ["MSFT"] * len(timestamps),
            "timestamp": timestamps,
            "price": 250 + pd.Series(range(len(timestamps))).astype(float) * 0.5,
        }
    )

    feature_output = prepare_price_features(prices)
    model = train_price_movement_model(feature_output)

    predictions = forecast_returns(model, feature_output)
    assert {"symbol", "predicted_return", "confidence"}.issubset(predictions.columns)
    assert (predictions["confidence"] >= 0).all()
    assert (predictions["confidence"] <= 1).all()
