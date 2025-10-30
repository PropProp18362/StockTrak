# AI Service

This FastAPI microservice delivers price movement predictions, portfolio recommendations, and narrative insights derived from quantitative signals. The service is designed to slot into a Turborepo-managed workspace and integrates with the platform's shared PostgreSQL instance (with a local SQLite fallback for development and testing).

## Architecture overview

```
app/
├── main.py                # FastAPI application factory and router wiring
├── config.py              # Pydantic settings with environment-based configuration
├── db.py                  # Async SQLAlchemy engine/session utilities
├── routers/
│   ├── health.py          # `/health` heartbeat endpoint
│   └── ai.py              # `/predictions`, `/recommendations`, `/insights`, `/train`
├── models/ai.py           # ORM models for persisted predictions, insights, recommendations
├── pipelines/
│   ├── features.py        # Feature engineering for price history
│   ├── prediction.py      # Sklearn regression pipeline for price movement forecasts
│   └── recommendation.py  # Multi-factor recommendation scoring engine
├── services/
│   ├── data_fetcher.py    # Shared DB/API data ingestion utilities
│   ├── prediction_service.py
│   ├── recommendation_service.py
│   ├── insight_service.py
│   └── training_service.py
└── tasks/retraining.py    # Background retraining loop
```

### Model assumptions

* **Price movement model** – a global linear regression trained on engineered features (rolling momentum, volatility, moving average ratios). It predicts next-period percentage returns. Confidence scores are derived from prediction dispersion.
* **Recommendation engine** – combines momentum, trend skew, volatility penalties, and optional user preferences (favorite symbols, sector weights). Risk labels are bucketed by observed volatility.
* **Insights** – simple narratives summarising the model outlook for each symbol (direction, magnitude, confidence).

The design intentionally separates feature engineering, model training, and persistence, allowing you to replace components (e.g., swap the regression model for Prophet/ARIMA or plug in GPU-backed recommenders).

### Retraining cadence

Retraining runs asynchronously within the FastAPI process. The interval is controlled by `AI_RETRAIN_INTERVAL_MINUTES` (default: `60`). Set `AI_ENABLE_BACKGROUND_TASKS=false` to disable background retraining (the test suite does this automatically). Manual runs can be triggered via `POST /train` or by invoking the training pipeline directly.

### Environment configuration

Key environment variables (all prefixed with `AI_`):

| Variable | Description | Default |
| --- | --- | --- |
| `AI_DATABASE_URL` | Async SQLAlchemy URL for the shared database (`postgresql+asyncpg://...`). | `sqlite+aiosqlite:///./ai_service.db` |
| `AI_HISTORICAL_DATA_ENDPOINT` | Optional REST endpoint for pulling price history (JSON expected). | `None` |
| `AI_RETRAIN_INTERVAL_MINUTES` | Background retraining interval in minutes. | `60` |
| `AI_HISTORICAL_FETCH_WINDOW_DAYS` | Lookback window when requesting history. | `30` |
| `AI_MAX_RECOMMENDATIONS` | Maximum recommendation count returned by the API. | `10` |
| `AI_ENABLE_BACKGROUND_TASKS` | Toggle startup of the periodic retraining loop. | `true` |

Provide these variables via `.env`, Kubernetes secrets, or your CI/CD tooling as appropriate.

## Development workflow

```bash
pnpm install         # installs turborepo tooling
pnpm dev:ai          # installs Python deps, then launches FastAPI with reload

pnpm lint:ai         # runs Ruff static checks
pnpm format:ai       # applies Black formatting
pnpm test:ai         # executes pytest test suite
```

`pnpm dev:ai` proxies through Turborepo, which resolves to the `apps/ai-service` package definition. Each script ensures Python dependencies are installed in editable mode before running (`pip install -e .[dev]`).

For manual retraining/testing outside the API you can run:

```bash
cd apps/ai-service
python -m app.tasks.retraining  # (future extension - orchestrates a single cycle)
```

## Extending the pipelines

* Swap the regression estimator (e.g., Prophet) by editing `app/pipelines/prediction.py`. The service layer is agnostic to the estimator so long as it surfaces `predicted_return` and `confidence` scores.
* Add richer factor models in `app/pipelines/recommendation.py` (e.g., Sharpe ratios, ESG scores) and persist or expose additional metadata via the `AiRecommendation.metadata` field.
* Capture more nuanced insights by enriching `InsightService.produce_from_predictions` (e.g., gradient-based explanations, anomaly detection).

Every pipeline output is persisted, enabling downstream systems (portfolio UI, alerting) to reuse the model artefacts without recalculating.
