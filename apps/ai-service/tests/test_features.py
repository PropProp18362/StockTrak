import pandas as pd

from app.pipelines.features import FeatureConfig, FeatureOutput, prepare_price_features


def test_prepare_price_features_generates_expected_columns():
    timestamps = pd.date_range("2023-01-01", periods=30, freq="D", tz="UTC")
    prices = pd.DataFrame(
        {
            "symbol": ["AAPL"] * len(timestamps),
            "timestamp": timestamps,
            "price": pd.Series(range(150, 180)).astype(float),
        }
    )

    output = prepare_price_features(prices, FeatureConfig(feature_windows=(3, 5)))

    assert isinstance(output, FeatureOutput)
    assert "target_return" in output.features.columns
    assert output.features.shape[0] > 0
    for window in (3, 5):
        assert f"momentum_{window}" in output.features.columns
        assert f"volatility_{window}" in output.features.columns
