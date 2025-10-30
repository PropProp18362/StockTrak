import pytest
import pytest_asyncio

from app.config import get_settings
from app.services.training_service import TrainingPipeline


@pytest_asyncio.fixture
async def seeded_data(session):
    pipeline = TrainingPipeline(session, get_settings())
    await pipeline.run()
    yield


@pytest.mark.anyio
async def test_predictions_endpoint_returns_payload(client, seeded_data):
    response = await client.get("/predictions")
    assert response.status_code == 200
    payload = response.json()
    assert "items" in payload
    assert len(payload["items"]) > 0


@pytest.mark.anyio
async def test_recommendations_endpoint_returns_payload(client, seeded_data):
    response = await client.get("/recommendations")
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["items"]) > 0


@pytest.mark.anyio
async def test_insights_endpoint_returns_payload(client, seeded_data):
    response = await client.get("/insights")
    assert response.status_code == 200
    payload = response.json()
    assert len(payload["items"]) > 0


@pytest.mark.anyio
async def test_manual_train_endpoint(client):
    response = await client.post("/train", json={"symbols": ["AAPL", "MSFT"], "lookback_days": 7})
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["lookback_days"] == 7
    assert len(payload["trained_symbols"]) > 0
