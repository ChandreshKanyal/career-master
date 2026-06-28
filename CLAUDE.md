# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

A personal **AI/ML career command center** — one interactive web app in [`app/`](app/) that fuses a
macro labor-market outlook with a personal assessment, salary outlook, roadmap, resource library, and
a live India AI/ML job feed. Personal funnel: **macro outlook → resilient AI/ML roles → your assessment
& plan → salary → resources → live jobs.**

Original single-file HTML prototypes are archived (read-only) in [`legacy/`](legacy/) as a
data-provenance record. All work happens in `app/`.

## Stack (the app in `app/`)

- **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4** (`next dev`, Turbopack).
- **Prisma 7 ORM + SQLite** via the **better-sqlite3 driver adapter** (prebuilt binary — no native compile on Windows).
- **Recharts** for the 5 Market charts.
- **Adzuna Jobs API** for the live Jobs Today feed — credentials in `app/.env` (`ADZUNA_APP_ID`, `ADZUNA_APP_KEY`). Free tier at developer.adzuna.com.
- Design: hybrid "editorial dashboard" — **Fraunces** display + **Inter** body + **JetBrains Mono**, editorial-blue accent + risk/safe/watch colors + indigo for interactive tools. Tokens in `src/app/globals.css` (`@theme`).

> ⚠️ Next.js 16 has breaking changes — see [`app/AGENTS.md`](app/AGENTS.md). Notably: page `searchParams` is an awaited `Promise`.

## Commands (run from `app/`)

```bash
npm run dev            # dev server → http://localhost:3000
npm run build          # production build / typecheck (keep clean)
npx prisma db seed     # re-seed SQLite from prisma/seed.ts
npx prisma studio      # inspect the DB
npx prisma migrate dev --name <x>   # after editing schema.prisma
npx prisma generate    # regenerate client if @/generated/prisma imports break
```

SQLite file: `app/dev.db`. `DATABASE_URL` in `app/.env`. Prisma client generated to `src/generated/prisma/` (gitignored).

## The pages (all built & verified)

| Route | Render | What it is |
| --- | --- | --- |
| `/` | dynamic | Live dashboard — readiness ring, next-move action, section nav. |
| `/market` | static | *The Replaceability Index* — 98-occupation table (sort/filter/search/expand), 5 Recharts charts, editorial chapters. Target roles tagged `◆`, reskill rows deep-link to `/plan`. |
| `/plan` | dynamic | Skill self-assessment → readiness ring + radar + layer bars + top-gaps + path-fit; projects + roadmap progress; PNG snapshot export. |
| `/salary` | static | Salary explorer (city/exp segments + cost-of-living toggle), city job-share table, employers by segment. |
| `/library` | dynamic | Resource catalog (42) with skill/format/cost filters + search. Honors `?skill=` deep-link server-side. |
| `/jobs` | dynamic | **Live India AI/ML jobs** — Adzuna feed with city tabs, role chips, timeframe selector, keyword search, match score, save/bookmark, application tracker, expand drawer, freshness coding, list/grid toggle. |

## Architecture / where things live (`app/src`)

**Libs**
- `lib/db.ts` — Prisma singleton (better-sqlite3 adapter). Import `{ prisma }`.
- `lib/scoring.ts` — pure helpers: `overallReadiness`, `layerReadiness`, `pathScore`, `topGaps`, `readinessLabel`, `riskLevel`/`riskLabel`/`heatColor`, `SECTOR_COLORS`, `TARGET_ROLES`.
- `lib/content.ts` — static editorial prose + chart datasets.
- `lib/nav.ts` — top nav config (6 items, tags 00–05).
- `lib/jobs.ts` — Adzuna fetch engine: `fetchJobs(city, roleValue, page, noCache, timeframe)`, `ROLE_QUERIES` whitelist, `TIMEFRAME_DAYS` whitelist. Server-side only (uses `process.env`).

**Data**
- `prisma/schema.prisma` — reference tables + user-state tables (Profile, SkillRating, ProjectStatus, StepStatus) + jobs tables (SavedJob, ApplicationStatus).
- `prisma/seed.ts` — 98 occupations, 19 skills, 42 resources, 3 paths, 15 salary bands, 6 cities, 15 employers, 6 projects, 6 steps.

**API routes** (`app/api/*/route.ts`)
- `search` — global search.
- `ratings` — `POST { skillId, value }` → upserts SkillRating.
- `progress` — `POST { kind, id, done }` → upserts ProjectStatus/StepStatus.
- `jobs` — `GET ?city=&role=&timeframe=&page=&_t=` → Adzuna proxy (validates role + timeframe against whitelists, `_t` triggers `cache: no-store`).
- `jobs/save` — `POST/DELETE { jobId, ... }` → upserts/removes SavedJob.
- `jobs/status` — `POST { jobId, status }` → upserts ApplicationStatus.

**Components**
- `components/shell/` — `Header`, `Footer`.
- `components/ui/` — `Chapter`/`Section`/`ChartBlock`; `ReadinessRing`.
- `components/market/` — `IndexTable`, `Charts`, `MarketEditorial`.
- `components/plan/` — `PlanClient`, `snapshot.ts`.
- `components/salary/` — `SalaryExplorer`.
- `components/library/` — `LibraryClient`.
- `components/jobs/` — `JobsClient` (city/role/timeframe/keyword filters, grid/list toggle, save state, match scores), `JobCard` (expand drawer, freshness border, skill tags, match badge, save button, list/grid view).

**App-level UX** — `loading.tsx`, `error.tsx`, `global-error.tsx` (required by Next.js 16 — must render its own `<html>`), `not-found.tsx`.

## Jobs page specifics

- **Adzuna params always set:** `category=it-jobs`, `sort_by=date`, `max_days_old` (from timeframe whitelist).
- **Role + timeframe are whitelisted server-side** — client sends value keys, never raw query strings.
- **Cache strategy:** normal fetches use `{ next: { revalidate: 3600 } }`; refresh (`_t` param) uses `{ cache: 'no-store' }`.
- **Match score:** compares job's extracted tech tags against profile's `SkillRating` rows — fetched server-side, passed as prop.
- **Saved jobs + application tracker** stored in SQLite under Profile id=1.

## Conventions

- **Server Components read; API routes write.** Dynamic pages set `export const dynamic = "force-dynamic"`.
- Client interactivity updates state optimistically, then POSTs to an API route.
- Scoring/labels/colors from `lib/scoring.ts` only.
- Editorial prose → `lib/content.ts`; structured/per-user data → DB.
- Never pass raw user strings to external APIs — whitelist and validate server-side.
