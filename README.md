# SUSTAINOVATE Hackathon 2027

**Transform Ideas into Sustainable Ventures**

Official repository for the **SUSTAINOVATE Hackathon 2027** platform, organised by **Chhatrapati Shahu Ji Maharaj Vishwavidyalaya, Kanpur (CSJMU)**.

> **Live Website:** [https://sustainovate-2027-csjmu.web.app](https://sustainovate-2027-csjmu.web.app) (hosted on Firebase Hosting)
>
> **Status:** Both the **Next.js 16 + TypeScript + Tailwind CSS v4 frontend** (`frontend/`) and the **Node.js + Fastify + SQLite backend API** (`backend/`) are implemented and aligned against [docs/API.md](./docs/API.md).

---

## Website Preview

![SUSTAINOVATE Hackathon 2027 Hero](docs/screenshots/hero.png)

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

### Confirmed Timeline

| Milestone | Date |
| --- | --- |
| Launch | 10 January 2027 |
| **Registration Deadline** | **26 January 2027** |
| Round 1 Submission | 1–7 February 2027 |
| Results | 10 February 2027 |
| Final Round | 22 February 2027 |

### Confirmed Focus Areas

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
├── frontend/            # Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 web app
│   ├── public/          # Images, videos, and CSJMU branding assets
│   └── src/
│       ├── app/         # Layout, fonts (Doto, Inter Tight, IBM Plex Mono, Silkscreen), global CSS
│       ├── components/  # Navbar, Footer, UI primitives, and landing page sections
│       ├── data/        # Confirmed event constants
│       ├── services/    # Registration API client + dev-only mock fallback
│       └── types/       # Shared TypeScript registration contracts
├── backend/             # Node.js + TypeScript + Fastify + Zod backend API (SQLite / PG-ready)
├── docs/
│   ├── API.md           # Backend ↔ Frontend API contract
│   └── screenshots/     # Website preview screenshots
├── .env.example         # Environment variable placeholders (no secrets)
├── .gitignore           # Ignore rules for Node, Go, Python, .env, OS, and IDE files
└── README.md            # Project overview, previews, setup, and workflow rules
```

---

## Local Setup

### Prerequisites

- **Node.js `>=22`**
- **npm**

### 1. Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env.local
# Optional: set NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api
# (When omitted, the registration form uses an explicitly labelled dev-only mock adapter.)

npm install
npm run dev      # Starts Next.js dev server at http://localhost:3000
npm run lint     # Runs ESLint
npm run build    # Production build
```

### 2. Backend (`backend/`)

```bash
cp .env.example .env
npm --prefix backend install
npm --prefix backend run typecheck
npm --prefix backend run build
npm --prefix backend test
npm --prefix backend run dev
```

See [docs/API.md](./docs/API.md) for the full API contract and [backend/README.md](./backend/README.md) for backend details.

---

## Deployment

The frontend static export (`frontend/out`) is deployed on **Firebase Hosting**:

- **Live URL:** [https://sustainovate-2027-csjmu.web.app](https://sustainovate-2027-csjmu.web.app)
- **Project ID:** `sustainovate-2027-csjmu`

```bash
cd frontend
npm run build
firebase deploy --only hosting --project sustainovate-2027-csjmu
```

---

## Branch Workflow & Rules

| Branch | Purpose |
| --- | --- |
| `main` | Stable, release-ready state only. No direct commits. |
| `develop` | Integration branch for reviewed work. Merge into `main` only when stable. |
| `frontend` | Frontend implementation (`frontend/`), branched from `develop`. |
| `feature/*` | Feature branches branched from `develop`. |
| `fix/*` | Bug fixes branched from `develop`. |

---

*Innovate Today, Sustain Tomorrow*
