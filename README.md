# KrishiVerse | Farmer Field Almanac

A minimal, bilingual (**English + Hindi `EN / हि`**) digital assistant for Indian farmers built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Supabase Auth + Postgres (RLS)**, free no-key **Open-Meteo** weather forecasts, and an optional farm-grounded **Gemini 2.5 Flash** AI assistant.

Designed as a calm, high-contrast **field almanac** | open editorial hairlines, mobile-first ergonomics, guest-ready offline support, and deterministic crop rule engines.

---

## Core Modules

- **Home (`/`)** | Full-bleed 5-crop animated field reel, concise feature walkthrough, and direct links to all crop guides.
- **Crop Suitability Finder (`/recommend`)** | Transparent 100-point scoring (`Soil 30 · Season/Temp 25 · Water 25 · pH 10 · Drainage 10`) across **Wheat, Rice (Paddy), Cotton, Chickpea (Chana), and Tomato**, powered by live Open-Meteo weather.
- **Today's Field Diary (`/dashboard`)** | Growth-stage timeline, rain/heat-adjusted irrigation call, interactive Do's & Don'ts checklist, area-scaled manure doses (`acre / hectare / bigha`), spray window check, 7-day forecast, weather hazards, and forecast-triggered disease warnings.
- **Harvest & Storage Guide (`/storage`)** | Interactive harvest readiness signs, safe drying moisture targets, spoilage checks, low-cost storage methods, and sell-vs-store preview.
- **Profit & Seasonal Price Ledger (`/profit`)** | Editable cost breakdown, yield scenarios (`Low / Average / Good`), local mandi price override, break-even rate, 12-month SVG price trend chart, hold-vs-sell verdict, 2-crop comparison, and saved account snapshots.
- **AI (`/ask`)** | Minimal, farm-grounded Q&A assistant tailored to your active crop, day/stage, plot size, and 48-hour forecast. Uses **Gemini 2.5 Flash** when signed in with `GEMINI_API_KEY`, enforces a per-account daily quota via Supabase Postgres, and automatically falls back to the built-in Field Guide offline or for guests.
- **Account & Multi-Plot Sync (`/login`, `/account`)** | Email/password auth (Supabase), password reset, automatic `localStorage` to cloud import on first sign-in, multiple plots per account, profile preferences, and saved profit history.
- **Crop Almanac Pages (`/crops/[slug]`)** | Static bilingual reference guide for each of the 5 crops.

---

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, Cache Components, `src/proxy.ts`)
- **UI:** React 19, TypeScript, Tailwind CSS v4, Lucide icons, custom HTML5 `<canvas>` & SVG art
- **Validation:** Zod v4
- **Weather:** [Open-Meteo](https://open-meteo.com/) (free, zero key required, `localStorage` cached)
- **Database & Auth:** Supabase Auth + Postgres with Row Level Security (RLS)
- **AI:** Google Gemini 2.5 Flash REST API (server-side only) + deterministic offline Field Guide fallback
- **PWA:** Web app manifest (`src/app/manifest.ts`) + network-first service worker (`public/sw.js`)

---

## Local Setup

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local` (see Environment Variables below), then run the SQL migrations in your Supabase Dashboard **SQL Editor** in order:

1. [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) | creates `profiles`, `farms`, `checklist_items`, `profit_snapshots`, triggers, and RLS policies.
2. [`supabase/migrations/0002_ai_usage.sql`](supabase/migrations/0002_ai_usage.sql) | creates `ai_usage` and the atomic `consume_ai_quota` RPC for per-account daily AI limits.

Then run:

```bash
npm test          # Zod schema validation + rule engines + weather tests
npm run lint      # ESLint check
npm run dev       # Local server at http://localhost:3000
npm run build     # Production build + TypeScript check
```

> On Windows PowerShell where script execution policies restrict `npm.ps1`, use `npm.cmd` and `npx.cmd`.

---

## Environment Variables

Copy [`.env.example`](.env.example) to `.env.local` for local dev (never commit `.env.local`).

| Variable | Required | Scope | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes (for Auth/DB) | Client & Server | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes (for Auth/DB) | Client & Server | Your Supabase anon/publishable key (never use `service_role`) |
| `GEMINI_API_KEY` | Optional | Server only | Free API key from [Google AI Studio](https://aistudio.google.com/apikey) for live `/ask` answers |
| `AI_DAILY_LIMIT` | Optional | Server only | Per-account daily Gemini question cap (defaults to `10`, max `500`) |

Without Supabase keys, the app runs seamlessly in guest `localStorage` mode. Without `GEMINI_API_KEY`, `/ask` serves deterministic answers from the built-in Field Guide.

---

## Production Deployment (Vercel)

1. Push this repository to GitHub (`main` branch).
2. Import the repo into [vercel.com](https://vercel.com) (Hobby tier | **\$0/month**).
3. Add the 4 environment variables above under **Project Settings | Environment Variables** (mark `GEMINI_API_KEY` as sensitive; never prefix it with `NEXT_PUBLIC_`).
4. Deploy with default Next.js build settings (`npm run build`).
5. In **Supabase Dashboard | Authentication | URL Configuration**:
   - Set **Site URL** to `https://<your-vercel-domain>`.
   - Add `https://<your-vercel-domain>/auth/callback` to **Redirect URLs**.
6. Under **Supabase Dashboard | Authentication | Sign In / Providers**, keep **Confirm email** enabled for production.

---

## Repository Layout

```text
src/
  app/              # App Router pages, /api/ask, /auth/callback, manifest
  components/       # Editorial UI views, canvas reel, SVG art, AiMark
  data/crops/       # 5 bilingual Zod-validated crop datasets
  data/districts.ts # 18 Indian agro-climatic district presets
  hooks/            # Farm state, weather, scroll hooks
  lib/
    ai/             # Gemini prompt builder + offline Field Guide fallback
    engines/        # Pure deterministic recommend, dailyPlan, diseaseRisk, profit
    i18n/           # EN / HI copy and context
    supabase/       # Browser/server SSR clients, DB helpers, auth context
  proxy.ts          # Next.js 16 session refresh proxy
supabase/
  migrations/       # 0001_init.sql & 0002_ai_usage.sql
tests/              # Zero-dependency engine & weather tests
```

---

## Advisory Disclaimer

All crop care guidance, indicative costs, yields, seasonal price indices, and AI responses are educational/advisory estimates. Farmers should confirm high-risk or chemical decisions with their local **Krishi Vigyan Kendra (KVK)** or licensed agriculture officer.
