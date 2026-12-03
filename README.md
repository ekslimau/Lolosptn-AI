<div align="center">

# LolosPTN.AI

**Type your score. Read your chances.**

Admission-chance estimates for SNBP and SNBT at 17 public universities in East Java, covering 740 study programs.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Upstash](https://img.shields.io/badge/Upstash-Redis-00E9A3?logo=upstash&logoColor=black)

<img src="docs/beranda.jpg" alt="Home page: fill in a UTBK score on an answer-sheet grid and see sample chances" width="280">
&nbsp;&nbsp;
<img src="docs/kalkulator.jpg" alt="Calculator page: pick a university and a study program" width="280">

</div>

> **We do not sell false hope.** Every number is a statistical estimate from SNPMB historical data. It is not an official SNPMB result, and there is no official passing grade.

## What you get

| Free | With an access code |
|---|---|
| Chances for two study-program choices, with a sensitivity range | Up to 10 alternative programs |
| Score target for a 75% chance | Score targets for 60, 75 and 90% (SNBT) |
| Applicant and seat trends per program | Choice simulator with ranges |
| 3 alternatives in the same field | Strategy summary for your chosen arrangement |
| Automatic summary | |

The summaries come from a deterministic template (`src/lib/fallback.ts`). No language model writes them.

### Packages

| Package | Price | Strategy summaries |
|---|---|---|
| Sekali Cek | Rp5.000 | 1 arrangement |
| Paket Strategi | Rp9.900 | 3 arrangements |
| Barengan (3 codes) | Rp20.000 | 3 arrangements per code |

Codes stay active for 7 days from first use. A credit is spent once per arrangement, so rebuilding the same one is free.

## How the estimate works

```mermaid
flowchart LR
  A[3 years of seats and applicants] --> B[Weighted ratio 50/30/20]
  B --> C[Reference score]
  D[Your score] --> E[Sigmoid curve]
  C --> E
  E --> F[Chance + sensitivity range]
```

## Privacy and safety

- No name, student number, email or school is requested.
- IP addresses are hashed with a salt and expire within one hour.
- Access codes are stored as SHA-256 hashes.
- Wrong-code attempts and API calls are rate limited.

## Getting started

Requires Node.js 20+.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open http://localhost:3000.

| Variable | Purpose |
|---|---|
| `ACCESS_CODES` | Legacy access codes, comma-separated. Leave empty in production. |
| `ACCESS_CODE_MAX_USES` | Maximum uses per legacy code. |
| `IP_HASH_SALT` | Random string used to hash client IPs. |
| `UPSTASH_REDIS_REST_URL` | Required in production. `KV_REST_API_URL` also works. |
| `UPSTASH_REDIS_REST_TOKEN` | Required in production. `KV_REST_API_TOKEN` also works. |

Without Upstash, local development uses in-memory storage. Never reuse test codes in production.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm test` | Vitest suite |
| `npm run lint` | ESLint |
| `npm run generate-codes` | Create access codes |
| `python scripts/sync_snpmb.py` | Sync SNPMB data |

## Project layout

```text
src/app/         pages and API routes (analyze, recommend, metric)
src/components/  UI and feature components
src/lib/         prediction, access codes, Redis, summary template
src/config/      constants and UI copy
data/, public/   program index and per-university data
scripts/         data sync and code generator
```

## Status

Beta demo. Before taking real payments:

- [ ] Replace the QRIS placeholder with a real payment flow
- [ ] Remove legacy access codes from production
- [ ] Verify the SNPMB 2027 admission rules
- [ ] Build a calibration dataset from user reports
