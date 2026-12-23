# SUSTAINOVATE Hackathon 2027

**Transform Ideas into Sustainable Ventures**

Official repository for the **SUSTAINOVATE Hackathon 2027** website, organised by **Chhatrapati Shahu Ji Maharaj Vishwavidyalaya, Kanpur (CSJMU)**.

> Status: Initial setup and planning phase. No backend or frontend implementation code has been added yet. See [docs/API.md](./docs/API.md) (on `docs/api-contract`) for the draft API contract.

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
├── backend/         # Backend service (placeholder — implementation pending)
├── frontend/        # Frontend web app (placeholder — implementation pending)
├── docs/
│   └── API.md       # Draft Backend ↔ Frontend API contract
├── .env.example     # Environment variable placeholders (no secrets)
├── .gitignore       # Ignore rules for Node, Go, Python, .env, OS, and IDE files
└── README.md        # Project overview, event facts, and workflow rules
```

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
