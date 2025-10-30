# AI Platform Workspace

This repository hosts the AI microservice responsible for generating price predictions, investment recommendations, and descriptive insights. The workspace is orchestrated with Turborepo, enabling unified developer workflows alongside other platform services.

## Getting started

```bash
pnpm install         # install Turborepo tooling
pnpm dev:ai          # launch the FastAPI development server (http://localhost:8000)
```

### Testing and quality gates

```bash
pnpm lint:ai         # Ruff lint checks
pnpm format:ai       # Black formatting
pnpm test:ai         # pytest suite covering pipelines and REST endpoints
```

The Python project lives in `apps/ai-service`. All commands automatically install the Python dependencies (`pip install -e .[dev]`) before running.

## Service overview

The AI service exposes the following endpoints:

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Health probe |
| `GET` | `/predictions` | Latest price movement forecasts |
| `GET` | `/recommendations` | Portfolio construction suggestions |
| `GET` | `/insights` | Narrative summaries backing the recommendations |
| `POST` | `/train` | Trigger on-demand retraining |

Behind the scenes the service performs:

1. **Data ingestion** – Async SQLAlchemy access to the shared PostgreSQL database (with SQLite fallback) and optional HTTP fetchers for remote price history.
2. **Feature engineering** – Rolling momentum, volatility, and moving average ratios prepared by `app/pipelines/features.py`.
3. **Model training** – A baseline linear regression pipeline for next-period return forecasts plus a multi-factor scoring engine for recommendations.
4. **Persistence** – Predictions, insights, and recommendations saved to dedicated tables (`AiPrediction`, `AiInsight`, `AiRecommendation`).
5. **Background retraining** – Periodic refresh loop controlled via configuration (see below).

Refer to [`apps/ai-service/README.md`](apps/ai-service/README.md) for deeper architectural notes, model assumptions, and extension guidance.

## Configuration

All settings are managed via `app/config.py` using Pydantic settings. Environment variables are prefixed with `AI_` (e.g., `AI_DATABASE_URL`, `AI_RETRAIN_INTERVAL_MINUTES`). The defaults permit local development without additional services by falling back to an on-disk SQLite database and synthetic training data.

In production you should provide:

* `AI_DATABASE_URL=postgresql+asyncpg://...`
* `AI_HISTORICAL_DATA_ENDPOINT=https://...` *(optional)*
* `AI_ENABLE_BACKGROUND_TASKS=true` *(default)*

## Retraining tasks

A background loop (started on service bootstrap) periodically re-runs the training pipeline using the configured interval. To disable background jobs—for example within unit tests—set `AI_ENABLE_BACKGROUND_TASKS=false`. Manual invocations are available through the REST endpoint or by orchestrating the `TrainingPipeline` directly.

## Repository structure

```
├── package.json           # Workspace scripts and Turborepo orchestration
├── turbo.json             # Turborepo pipeline configuration
├── pnpm-workspace.yaml    # pnpm workspace definition
└── apps
    └── ai-service         # FastAPI application (see package README)
```

## Extending the platform

New services can be added under `apps/` and registered with Turborepo by adding their pipelines to `turbo.json`. Each service can manage its own runtime (Python, Node, etc.) while sharing the workspace commands.
