# IPO Tracking Service

This project provides an IPO ingestion and tracking service that normalizes upcoming IPO data from an external provider (Finnhub) and exposes REST endpoints for clients to consume.

## Features

- Scheduled ingestion of upcoming IPO data via the Finnhub IPO calendar API
- Normalization of key IPO fields (price range, share count, exchange, industry)
- Idempotent upsert logic to deduplicate and update existing IPO entries
- REST API endpoints with filtering, pagination, caching, and manual resync support
- SQLite-backed persistence with repository abstraction
- Automated tests covering ingestion, deduplication, and API behaviours (`pnpm test:api`)

## Getting started

### Prerequisites

- Node.js 18.17 or newer
- pnpm 8+

Install dependencies:

```bash
pnpm install
```

### Environment variables

Create a `.env` file (or set environment variables via your preferred mechanism) using the following configuration as a guide:

| Variable | Description | Default |
| --- | --- | --- |
| `FINNHUB_API_KEY` | API token for the Finnhub IPO calendar API. Required for production ingestion. | _none_ |
| `FINNHUB_API_URL` | Finnhub IPO calendar endpoint. | `https://finnhub.io/api/v1/calendar/ipo` |
| `IPO_DATABASE_PATH` | SQLite database location for IPO data. | `./data/ipo.sqlite` |
| `IPO_CACHE_TTL_SECONDS` | TTL applied to IPO API query cache. | `300` |
| `IPO_INGESTION_DAILY_CRON` | Cron expression for the daily IPO refresh job. | `0 8 * * 1-5` |
| `IPO_INGESTION_INTRADAY_CRON` | Cron expression for intraday refresh checks. | `0 */2 * * 1-5` |
| `IPO_INGESTION_DISABLE_SCHEDULER` | Set to `true` to disable background cron scheduling (useful for tests). | `false` |

### Running the service

Start the development server (with live reload):

```bash
pnpm dev
```

Build and run in production mode:

```bash
pnpm build
pnpm start
```

### Ingestion

The service automatically schedules two ingestion jobs when the server boots (daily and intraday). Both jobs can be customized via cron expressions (see environment variables above). You can also trigger a manual refresh:

```bash
curl -X POST http://localhost:4000/ipo/resync \
  -H "Content-Type: application/json" \
  -d '{ "providers": ["finnhub"] }'
```

### API Endpoints

- `GET /ipo/upcoming`
  - Query params: `page`, `pageSize`, `startDate`, `endDate`, `exchange`, `industry`, `status`
  - Returns paginated, cached list of upcoming IPOs
- `GET /ipo/:id`
  - Fetch a single IPO event by identifier
- `POST /ipo/resync`
  - Request body `{ "providers": ["finnhub"] }` (optional) to trigger a manual ingestion run

All endpoints respond with normalized IPO data (`priceRange` object, `shareCount`, `exchange`, `industry`, etc.).

### Testing

Execute the ingestion and API test suite:

```bash
pnpm test:api
```

## Project structure

```
src/
  cache/           // Simple in-memory query cache
  db/              // SQLite connection + repository
  providers/       // IPO data provider implementations (Finnhub)
  routes/          // Express route definitions
  services/        // Ingestion orchestration logic
  utils/           // Parsing helpers
  index.ts         // Entry point that boots the HTTP server & scheduler
  server.ts        // App factory for tests/integration
```

Tests live under `tests/` and are executed via Jest.

## Notes

- The repository uses SQLite (via `better-sqlite3`) for simplicity. Adjust `IPO_DATABASE_PATH` for different environments.
- Scheduler tasks can be disabled entirely by setting `IPO_INGESTION_DISABLE_SCHEDULER=true`.
- The Finnhub provider is pluggable; additional providers can be registered with the ingestion service if needed.
