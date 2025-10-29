# Acme AI Service

This FastAPI application exposes the AI-specific endpoints used by the monorepo. Install it in editable mode with the optional development dependencies:

```bash
pip install -e ".[dev]"
```

Then start the development server:

```bash
uvicorn app.main:app --reload
```

A `GET /health` endpoint is provided for readiness checks and reports the current configuration derived from environment variables.
