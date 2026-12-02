# LolosPTN.AI

LolosPTN.AI is a decision-support tool for high school students (grade 12) and gap-year students in East Java. It estimates admission chances for SNBP and SNBT at 17 public universities (PTN) in East Java, covering 740 study programs, and suggests alternative programs.

**Principle:** we do not sell false hope. All numbers are statistical estimates from SNPMB historical data. They are not official SNPMB results, and there is no official passing grade.

## Features

### Free
- **Chance calculator** for two study-program choices, based on the 3-year historical ratio of seats to applicants (weighted 50/30/20), mapped to a normal distribution and a sigmoid curve, with a sensitivity range.
- **Score target** for a 75% chance of admission.
- **Historical trend** of applicants per program.
- **Automatic summary** from a deterministic template (`src/lib/fallback.ts`).
- **Three alternative programs** within the same field.
- **Lolo chatbox** (bottom-right on every page): answers from a FAQ template, and hands unresolved questions to the admin on WhatsApp with a pre-filled message.

### Paid (access code or promo)
- **Ten alternatives** with 60/75/90% score targets and trends.
- **Score simulator** to try different scores and program orders.
- **AI strategy narrative** per access code. The current narrative comes from the deterministic template, not from an external LLM.
- **Promo codes**: free promo codes that create a personal access code, and partner discount codes.

### Purchase
- **Packages page** (`/paket`): Sekali Cek (Rp5.000), Paket Strategi (Rp9.900), and Barengan (Rp20.000, 3 codes), each with a WhatsApp order link.
- **QRIS payment placeholder** on each package card and in the paywall modal. It works on mobile. Other methods go to the admin on WhatsApp. The QRIS image is not real yet.
- **Terms page** (`/syarat`).

## Recent additions

- Lolo chatbox, mounted in the root layout.
- `/paket` page and "Beli Paket" link in the navbar, visible on small screens too.
- QRIS payment placeholder with a mobile-friendly flow.
- Separate rate-limit scope for `simulate`, so score recalculation does not use up analyze requests.
- Redis (Upstash) is required in production. The server throws a clear error if the Upstash environment variables are missing, instead of silently using in-memory storage.
- Atomic per-IP cooldown for promo redemption (`SET NX`), which blocks parallel claims from one IP.
- Removed the AI result cache. Each AI request now uses an access-code credit.
- Removed the Gemini integration. AI narrative uses the template in `src/lib/fallback.ts`.
- Fixed a hydration mismatch on the home page by checking reduced-motion preference only after mount (`src/lib/useReducedMotionSafe.ts`).

## Tech stack

- Next.js 16 (App Router), React, TypeScript
- Tailwind CSS v4
- Upstash Redis (REST API) for access codes, quotas, rate limits, and promo cooldowns; in-memory fallback in development only
- Vitest for tests; ESLint

## Getting started

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Purpose |
|---|---|
| `ACCESS_CODES` | Legacy access codes (comma-separated). Leave empty in production. |
| `ACCESS_CODE_MAX_USES` | Maximum uses per legacy code. |
| `PROMO_CODES` | JSON array of promo definitions (`free_promo` or `partner_discount`). |
| `IP_HASH_SALT` | Salt for hashing client IPs. Set a random string. |
| `UPSTASH_REDIS_REST_URL` | Upstash REST URL. Required in production. |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash REST token. Required in production. |

Do not use test codes such as `COBALOLOS` in production.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm test` | Run the Vitest suite |
| `npm run lint` | Run ESLint |
| `npm run generate-codes` | Generate access codes (`scripts/generate_codes.mjs`) |

Data pipeline: `scripts/sync_snpmb.py` syncs SNPMB data into `data/index.json` and `public/data/ptn/*.json`. Its tests are in `scripts/test_sync_snpmb.py`.

## Project structure

- `src/app/` pages and API routes (`/api/analyze`, `/api/recommend`, `/api/redeem`, `/api/metric`)
- `src/components/` UI and feature components (`LoloChatbox`, `PaymentPlaceholder`, `PaywallModal`, ...)
- `src/lib/` prediction logic (`prediction.ts`), access codes (`access.ts`), Redis client (`redis.ts`), template narrative (`fallback.ts`)
- `src/config/` app constants (`app.config.ts`) and UI copy (`copy.ts`)
- `docs/` product plan for paid features

## Status

This is a beta and a demo. Before taking real payments:
- Replace the QRIS placeholder with a real QRIS image and payment flow.
- Turn off demo settings and remove legacy access codes from production.
- Verify SNPMB 2027 admission rules and the `terima` field in the SNPMB API.
- Add a real calibration dataset from user reports.

## Disclaimer

Probabilities are statistical estimates from historical data. They are not official SNPMB information and do not guarantee admission.
