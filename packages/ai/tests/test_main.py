import pytest
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)


def test_health_check():
    """Test health check endpoint."""
    response = client.get("/health/")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data
    assert data["service"] == "ai-service"


def test_analyze_text_sentiment():
    """Test text analysis with sentiment."""
    response = client.post(
        "/api/ai/analyze",
        json={
            "text": "I love this product!",
            "analysis_type": "sentiment"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["text"] == "I love this product!"
    assert data["analysis_type"] == "sentiment"
    assert "result" in data
    assert "confidence" in data
    assert data["result"]["sentiment"] == "positive"


def test_analyze_text_keywords():
    """Test text analysis with keywords."""
    response = client.post(
        "/api/ai/analyze",
        json={
            "text": "This is a sample text for keyword extraction",
            "analysis_type": "keywords"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert data["analysis_type"] == "keywords"
    assert "keywords" in data["result"]
    assert "word_count" in data["result"]


def test_analyze_text_invalid_type():
    """Test text analysis with invalid type."""
    response = client.post(
        "/api/ai/analyze",
        json={
            "text": "Test text",
            "analysis_type": "invalid"
        }
    )
    assert response.status_code == 400


def test_chat():
    """Test chat endpoint."""
    response = client.post(
        "/api/ai/chat",
        json={
            "message": "Hello!"
        }
    )
    assert response.status_code == 200
    data = response.json()
    assert "response" in data
    assert "timestamp" in data
    assert "model" in data


def test_summarize():
    """Test summarization endpoint."""
    response = client.post(
        "/api/ai/summarize",
        params={"text": "This is a long text that needs to be summarized."}
    )
    assert response.status_code == 200
    data = response.json()
    assert "task_id" in data
    assert data["status"] == "processing"