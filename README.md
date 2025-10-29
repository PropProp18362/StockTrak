# Bootstrap Turborepo Monorepo

This repository is a multi-language monorepo managed with [Turborepo](https://turbo.build/repo) and [pnpm](https://pnpm.io). It contains a Next.js web app, a NestJS API, a FastAPI AI microservice, and shared packages for UI primitives and configuration helpers.

## Project Structure

```
.
├── apps
│   ├── api               # NestJS 10 REST API (TypeScript)
│   └── web               # Next.js 14 web frontend (TypeScript, App Router)
├── packages
│   ├── config            # Shared environment helpers and types (TypeScript)
│   ├── types             # Shared DTOs and enums for API ↔ web contracts
│   └── ui                # Shared UI primitives (React components)
├── services
│   └── ai                # FastAPI service (Python 3.11)
├── turbo.json            # Turborepo pipeline definitions
├── pnpm-workspace.yaml   # pnpm workspace configuration
└── tsconfig.base.json    # Shared TypeScript compiler options
```

## Tooling Overview

- **Package management**: pnpm workspaces with Turborepo orchestration.
- **Frontend**: Next.js 14, React 18, TypeScript.
- **Backend API**: NestJS 10, TypeScript.
- **AI Service**: FastAPI on Python 3.11 with Ruff and Black for linting/formatting.
- **Shared Packages**: `@acme/config` provides environment helpers, `@acme/types` exposes shared DTOs and enums, and `@acme/ui` delivers reusable React components.
- **Formatting & Linting**:
  - TypeScript projects use ESLint and Prettier via Turborepo (`pnpm lint`).
  - The AI service uses Ruff (`ruff check`) and Black (`black`).
- **Editor alignment**: `.editorconfig`, Prettier, Ruff, and Black keep code style consistent across languages.

## Getting Started

### Prerequisites

- Node.js ≥ 18.17
- pnpm (the repo specifies `pnpm@8.15.4` in `package.json`)
- Python 3.11

### Install workspace dependencies

```bash
pnpm install
```

This command bootstraps all pnpm workspaces (`apps/*` and `packages/*`). It will also install the Turborepo CLI and shared tooling in the root.

### Python service setup

Create and activate a virtual environment, then install the FastAPI service dependencies (including optional dev tools):

```bash
python3.11 -m venv .venv
source .venv/bin/activate
pip install -e "services/ai[dev]"
```

### Environment variables

Each service exposes a `.env.example` file documenting the variables it expects:

- `apps/web/.env.example` – public API base URLs and websocket origins used by Next.js.
- `apps/api/.env.example` – server-side configuration such as database connection, API keys, and websocket origins.
- `services/ai/.env.example` – AI provider keys, database URL, and websocket origins for the FastAPI service.

Copy the relevant file to `.env` and adjust values as needed before running each service.

### Database (PostgreSQL + Prisma)

A Docker Compose definition is provided for local PostgreSQL. Start it before running migrations:

```bash
docker compose up -d postgres
```

With the database running, apply migrations and generate the Prisma client:

```bash
pnpm prisma migrate dev
```

Populate the database with representative fixtures for local development:

```bash
pnpm seed:api
```

The seed routine lives in `apps/api/prisma/seed.ts` and can be customised to extend the sample data set.

## Development Commands

```bash
pnpm dev:web   # Start Next.js dev server at http://localhost:3000
pnpm dev:api   # Start NestJS API with live reload on http://localhost:3001
pnpm dev:ai    # Start FastAPI service via uvicorn on http://localhost:8000 (requires Python deps)
```

The web frontend and API share primitives via the workspace packages. The frontend reads environment values through `@acme/config` and communicates with the API's `/health` endpoint. The API in turn uses the same config helpers to discover the AI service endpoint, enabling cross-service coordination.

## Quality Checks

- `pnpm lint` – Runs ESLint across the TypeScript workspaces (`@acme/web`, `@acme/api`, `@acme/ui`, and `@acme/config`).
- `pnpm test:api` – Executes the NestJS repository unit tests backed by the in-memory Prisma doubles.
- `pnpm --filter @acme/web lint` / `pnpm --filter @acme/api lint` – Lint individual packages if needed.
- `ruff check services/ai` – Lint the FastAPI service with Ruff.
- `black services/ai` – Format the FastAPI service with Black.

## Turborepo Pipelines

Turborepo orchestrates tasks declared in `turbo.json` across packages:

- `build` – Compiles TypeScript projects or Next.js builds when defined.
- `lint` – Delegates to each package's `lint` script.
- `dev` – Non-cached pipelines for development servers.
- `format` / `test` – Placeholders ready for future tasks.

## Health Endpoints

Every service exposes a health check for easy readiness validation:

- Web: `GET /api/health` (Next.js Route Handler)
- API: `GET /health` (NestJS controller)
- AI Service: `GET /health` (FastAPI route)

Use these endpoints during development or in deployment pipelines to verify each service is running.

---

With the repository bootstrapped, you're ready to build features across the stack while sharing code and tooling from a single workspace.
