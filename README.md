# Sinai Healthcare - Ops & Compliance Hub (Demo MVP)

A clickable pitch MVP for Sinai Healthcare Ltd (https://www.sinaihealthcare.co.uk):
one dashboard that consolidates the staff/client spreadsheet sprawl into an
audit-ready operations & compliance workspace.

## What's inside

- **Dashboard** - KPIs, compliance charts, urgent renewals & team watchlist
- **Staff Centre** - DBS, right-to-work, NMC and the training/competency matrix
- **Client Centre** - service type, complex-care flags, care-plan & risk reviews
- **Expiry & Compliance Tracker** - every renewal date, filterable, Excel export
- **Audit & Reports** - CQC readiness summary, branded PDF + Excel export
- **Demo login** - cookie-based gate (demo@sinaihealthcare.co.uk / sinai123)
- **Light / dark mode** - moon/sun toggle in the top bar, persisted per browser

### Data input (pitch-friendly, browser-persisted)

- **Add staff** / **Add client** - full entry forms on the list pages; records
  appear immediately and persist for the session.
- **Mark renewed** - one-click renew on any overdue/expiring tracker item; it
  turns green and re-scores instantly.
- **Reset demo data** - restore the pristine sample dataset from the sidebar.

Additions, renewals and resets are stored in the browser's localStorage
(`sinai_demo_v1`) - no backend, deployed anywhere, safe for live demo use.
The core dataset is seeded relative to today, so overdue/expiring states always
look current.

## Run locally

```bash
npm install
npm run dev -- --webpack   # use --webpack; native Turbopack bindings differ per machine
# open http://localhost:3000
```

Production build/start:

```bash
npm run build -- --webpack
npm start
```

## Deploy

- **Live demo:** https://sinai-ops-hub.vercel.app
- **Source:** https://github.com/MJ-PM/sinai-ops-hub
- No environment variables required for the demo mode. Works on Vercel's
  default (Turbopack) pipeline.

Push to GitHub → import into Vercel, or deploy directly from the CLI
(`vercel --prod --yes`).

## Notes

- **Brand theme** derives from the Sinai website palette:
  `#6a93c3` (brand blue), `#678fbe`, `#555e6e` slate, `#2c2c2c` ink,
  `#f0ebec` background, `#ab828b` rose.
- **Supabase-ready** - `src/lib/supabase/*` client is pre-wired and
  `src/lib/types.ts` models the production schema. Live mode switches on when
  `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are present
  (see `src/lib/data.ts`).
- Demo auth should be swapped for Supabase Auth in the full build; demo cookie
  gate lives in `src/app/actions.ts` and `src/app/(app)/layout.tsx`.