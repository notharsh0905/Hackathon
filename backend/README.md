# SUSTAINOVATE Hackathon 2027 — Backend API

Modular REST API built with **Node.js**, **TypeScript**, **Fastify 5**, **Zod**, and local **SQLite** (`node:sqlite`) behind a swappable repository interface.

See [../docs/API.md](../docs/API.md) for the full request/response contract.

## Requirements

- Node.js `>=22` (uses built-in `node:sqlite` — verified on Node `v24.12.0`)
- npm

> Note: Node 24 prints an `ExperimentalWarning` for `node:sqlite`. This is expected and does not affect execution.

## Environment Setup

Copy the root template before starting locally (or place a copy at `backend/.env`):

```bash
cp .env.example .env
```

The backend checks `backend/.env` first, then the repository root `.env`, without overriding variables already set in your shell.

### Keys (matching `.env.example`)

| Variable | Default | Notes |
| --- | --- | --- |
| `APP_ENV` | `development` | `development` \| `test` \| `production` |
| `PORT` | `8080` | HTTP port (`1`–`65535`) |
| `API_BASE_URL` | `http://localhost:8080` | Backend root URL |
| `FRONTEND_API_BASE_URL` | `http://localhost:8080/api` | Base URL consumed by frontend |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5173` | Comma-separated origin allowlist |
| `DATABASE_URL` | `file:./data/sustainovate.db` | Local SQLite DB URL (see below) |

### SQLite (Local Dev) vs. PostgreSQL Swap

- **SQLite (default local adapter):** Accepts `:memory:`, `file:./data/sustainovate.db`, `sqlite:./data/sustainovate.db`, or a plain path. Resolves relative to the current working directory (`process.cwd()`) and creates missing parent directories automatically.
- **Swapping to PostgreSQL:** Implement `RegistrationRepository` (`src/models/registration.model.ts`) with a PostgreSQL client (e.g. `pg`) and inject it into `buildApp({ registrationRepository })` in `src/app.ts` / `src/server.ts`. No changes are required in `services/`, `controllers/`, `validators/`, or `routes/`. Passing a `postgresql://` URL to the default SQLite loader throws a clear error until that adapter is added.

## Commands

Run from the repository root (or omit `--prefix backend` when inside `backend/`):

```bash
npm --prefix backend install       # Install dependencies
npm --prefix backend run dev       # Start dev server with watch mode (tsx)
npm --prefix backend run typecheck # Run TypeScript type check
npm --prefix backend run build     # Compile TypeScript to backend/dist/
npm --prefix backend start         # Run compiled server (node dist/server.js)
npm --prefix backend test          # Run automated tests (node:test via tsx)
```

## Module Layout

```text
backend/
├── src/
│   ├── config/        # env.ts (dotenv + Zod loader), cors.ts, database.ts (SQLite)
│   ├── controllers/   # HTTP handlers mapping requests/responses to API envelopes
│   ├── middleware/    # Centralized JSON error & 404 handler (AppError, ZodError)
│   ├── models/        # Shared API types, RegistrationRepository interface, SQLite repo
│   ├── routes/        # Fastify routes prefixed under /api
│   ├── services/      # Business logic (health, registration deadline + duplicate check)
│   ├── validators/    # Zod schemas (env + strict registration payload)
│   ├── app.ts         # Fastify app factory (buildApp)
│   └── server.ts      # Server entrypoint with graceful SIGINT/SIGTERM shutdown
└── tests/             # Automated tests (health, CORS, validation, duplicates, persistence)
```

## Implemented Endpoints

- `GET /api/health` — service health check (`200 OK`)
- `POST /api/registrations` — creates a registration (`201 Created`), validates payload (`400`), enforces `2027-01-26T23:59:59+05:30` IST cutoff (`403`), and rejects duplicate `email` / `roll_number` case-insensitively (`409`)
