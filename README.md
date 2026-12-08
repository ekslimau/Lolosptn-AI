<div align="center">

# LolosPTN.AI

**Cukup tinggi?** Type your score and read your chances.

Admission-chance estimates for SNBP and SNBT at 17 public universities in East Java, covering 740 study programs.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

**[Open the demo](https://ekslimau.github.io/Lolosptn-AI/)**

<img src="docs/beranda.jpg" alt="Home page: a score device showing 618 and two sample chances" width="260">
&nbsp;&nbsp;
<img src="docs/kalkulator.jpg" alt="Result page: a tower showing a 64.51% chance for Informatika at UPN Veteran" width="260">

</div>

A course project for Kewirausahaan (entrepreneurship). This repository is a fork of [Fuxuaugh/Lolosptn-AI](https://github.com/Fuxuaugh/Lolosptn-AI).

> **We do not sell false hope.** Every number is a statistical estimate from SNPMB historical data. It is not an official SNPMB result, and there is no official passing grade.

The interface is in Indonesian.

## How you use it

One step per screen. The browser back button works.

| Path | Steps |
|---|---|
| SNBT | Path, UTBK score, study programs, result |
| SNBP | Path, eligibility, report grades, school record, study programs, result |

Pick the university first (name or abbreviation, for example `unair` or `unibraw`), then the program at that university.

## Look and feel

- Light and dark themes. The light one is dimmed, not pure white. The footer has the switch; without a choice it follows the system.
- The home page background plays a small space shooter. It has a pause button and stays still when the system asks for reduced motion.
- The chat button is a round bubble with a small robot. For new visitors it pulses with a "!" badge, and on the home page it shows a greeting, until they open the chat or close the greeting. To see it again, open the page with `?sapa` at the end of the address.

## Free and paid

| Free | With an access code |
|---|---|
| Chances for two program choices, with a sensitivity range | Up to 10 alternative programs |
| Score target for a 75% chance (SNBT) | Score targets for 60, 75 and 90% (SNBT) |
| Applicant and seat trends per program | Choice simulator |
| 3 alternatives in the same field | Strategy summary for your chosen arrangement |
| Automatic summary | |

The summaries come from a deterministic template (`src/lib/fallback.ts`). No language model writes them.

| Package | Price | Strategy summaries |
|---|---|---|
| Sekali Cek | Rp5.000 | 1 arrangement, locked to your first choice of programs |
| Paket Strategi | Rp9.900 | 3 arrangements |
| Barengan (3 codes) | Rp20.000 | 3 arrangements per code |

Codes stay active for 7 days from first use. Rebuilding the summary for the same arrangement costs nothing. Payment is manual, and the QRIS image is still a placeholder.

## Lolo, the chat assistant

Common questions are answered from a built-in FAQ. Other questions go to Gemini when the server has `GEMINI_API_KEY`. Without a key, or past the rate limit, Lolo replies with a template and points to the admin. Do not type personal data: questions outside the FAQ are sent to Google.

## About the demo

GitHub Pages serves static files only. The demo has the home page, calculator, results, trends and package list. The free summary, alternative programs and access codes need a server, so they are off there. Lolo's AI answers go through a small Cloudflare Worker (`worker/`), limited to 5 per hour per visitor, so the Gemini key never reaches the browser.

## How the estimate works

```mermaid
flowchart LR
  A[3 years of seats and applicants] --> B[Weighted ratio 50/30/20]
  B --> C[Reference score]
  D[Your score] --> E[Sigmoid curve]
  C --> E
  E --> F[Chance + sensitivity range]
```

The SNBP model is not calibrated against individual results. Read it as a direction.

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

| Variable | Purpose |
|---|---|
| `ACCESS_CODES` | Comma-separated access codes |
| `ACCESS_CODE_MAX_USES` | Use limit per code |
| `IP_HASH_SALT` | Random string used to hash IP addresses |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Redis storage. Required in production |
| `GEMINI_API_KEY` | Optional, for Lolo's AI answers |

## Scripts

| Command | What it does |
|---|---|
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run generate-codes` | Create access codes |
| `python scripts/sync_snpmb.py` | Refresh the SNPMB dataset in `data/` and `public/data/` |

## Privacy

- No name, student number, email or school name is requested.
- IP addresses are hashed with a salt and expire within one hour. The demo's Worker keeps them in memory only, for its hourly limit, and does not log them.
- Access codes are stored as SHA-256 hashes, and the browser does not save them.

Design notes are in [DESIGN.md](DESIGN.md) and product constraints in [PRODUCT.md](PRODUCT.md).
