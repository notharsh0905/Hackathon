# SUSTAINOVATE Hackathon 2027

**Transform Ideas into Sustainable Ventures**

Official repository for the **SUSTAINOVATE Hackathon 2027** website, organised by **Chhatrapati Shahu Ji Maharaj Vishwavidyalaya, Kanpur (CSJMU)**.

> Status: Backend API (`GET /api/health`, `POST /api/registrations`) is implemented and tested with Node.js, TypeScript, Fastify, Zod, and local SQLite (`node:sqlite`). Frontend implementation is pending in `frontend/`. See [docs/API.md](./docs/API.md) for the API contract and [backend/README.md](./backend/README.md) for backend setup details.

---

## Event Overview

| Detail | Information |
| --- | --- |
| **Event** | SUSTAINOVATE Hackathon 2027 |
| **Institution** | Chhatrapati Shahu Ji Maharaj Vishwavidyalaya, Kanpur (CSJMU) |
| **Tagline** | Transform Ideas into Sustainable Ventures |
| **Prize Pool** | ₹1,00,000 |
| **Registration Fee** | Free |
| **Eligibility** | Undergraduate, Postgraduate and Research Scholars from CSJMU |

### Timeline

| Milestone | Date |
| --- | --- |
| Launch | 10 January 2027 |
| Registration deadline | 26 January 2027 |
| Round 1 submission | 1–7 February 2027 |
| Results | 10 February 2027 |
| Final round | 22 February 2027 |

### Focus Areas

1. Clean Energy
2. Sustainable Agriculture
3. Waste Management
4. Water Conservation
5. Green Technology
6. Climate Action

---

## Repository Layout

```text
.
├── backend/         # Node.js + TypeScript + Fastify + Zod backend API (SQLite local / PG-ready)
├── frontend/        # Frontend web app (placeholder — implementation pending)
├── docs/
│   └── API.md       # Backend ↔ Frontend API contract
├── .env.example     # Environment variable placeholders (no secrets)
├── .gitignore       # Ignore rules for Node, Go, Python, .env, OS, and IDE files
└── README.md        # Project overview, event facts, setup, and workflow rules
```

---

## Local Setup (Backend)

### Prerequisites

- **Node.js `>=22`** (`v24.12.0` used locally; built-in `node:sqlite` requires Node 22.5+ / 24+)
- **npm**

### 1. Copy Environment Variables

From the repository root:

```bash
cp .env.example .env
```

The backend loads `backend/.env` first if present, otherwise falls back to the repository root `.env`.

### 2. Configure `DATABASE_URL`

- **Local dev (SQLite — currently wired):**
  ```env
  DATABASE_URL=file:./data/sustainovate.db
  ```
  Supported SQLite formats: `file:./path.db`, `sqlite:./path.db`, a file path, or `:memory:`. Parent directories are created automatically.
- **PostgreSQL swap (production-ready boundary):**
  The service layer depends only on the `RegistrationRepository` interface (`backend/src/models/registration.model.ts`). Passing a `postgresql://` URL currently throws an explicit error reminding you to implement and wire a PostgreSQL `RegistrationRepository` adapter before switching.

### 3. Install, Build, Test, and Run

```bash
# Install backend dependencies
npm --prefix backend install

# Typecheck, build, and run automated tests
npm --prefix backend run typecheck
npm --prefix backend run build
npm --prefix backend test

# Run development server (watch mode)
npm --prefix backend run dev

# Or run compiled production build
npm --prefix backend start
```

See [backend/README.md](./backend/README.md) for module layout and endpoint notes.

---

## Branch Workflow & Rules

| Branch | Purpose |
| --- | --- |
| `main` | Stable, release-ready state only. No direct commits. |
| `develop` | Integration branch for reviewed work. Merge into `main` only when stable. |
| `docs/*` | Documentation and contract updates (e.g. `docs/api-contract`), branched from `develop`. |
| `feature/*` | New backend or frontend features (e.g. `feature/backend-core`), branched from `develop`. |
| `fix/*` | Bug fixes branched from `develop`. |

### Collaboration Rules

1. Never commit directly to `main` or `develop` after initialization.
2. Always branch feature, fix, and documentation work from `develop`.
3. Open a pull request back into `develop` and get review from the relevant lead before merging.
4. Keep `.env` and real secrets out of Git; document new required keys in `.env.example`.
5. Keep `docs/API.md` synchronized with any backend request/response schema change.

---

*Innovate Today, Sustain Tomorrow*
