# LJ Affiliate

Plateforme d'affiliation et de vente de produits digitaux premium en Afrique. Les affiliés gagnent jusqu'à 40% de commission sur chaque vente.

## Run & Operate

- `pnpm --filter @workspace/lj-affiliate run dev` — run the web frontend (Vite)
- `pnpm --filter @workspace/api-server run dev` — run the API server
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- Required env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + wouter routing
- Backend: Express 5 (API server)
- Auth & DB: Supabase
- UI: shadcn/ui components + custom LJ Affiliate dark theme

## Where things live

- `artifacts/lj-affiliate/src/pages/` — page components (home, login, register, dashboard, admin, checkout, products, ref)
- `artifacts/lj-affiliate/src/components/` — shared UI components + shadcn/ui
- `artifacts/lj-affiliate/src/lib/supabase.ts` — Supabase client
- `artifacts/lj-affiliate/src/index.css` — LJ Affiliate theme (dark, red accent)
- `artifacts/api-server/src/routes/` — Express routes (health, admin)

## Architecture decisions

- Supabase handles auth and database — no local PostgreSQL needed
- wouter used for client-side routing (already in scaffold, lightweight alternative to react-router)
- Admin password reset goes through Express `/api/admin/reset-password` using Supabase service role key
- `VITE_SUPABASE_*` env vars used for frontend, `SUPABASE_SERVICE_ROLE_KEY` for server-only admin ops

## Product

- Home landing page with product showcase and affiliate signup CTA
- User registration/login via Supabase auth
- Affiliate dashboard with earnings tracking and referral link
- Admin panel (PDG) for managing products, orders, and users
- Referral system via `/ref/:code` URL routing
- Checkout flow with Mobile Money support

## User preferences

_Populate as you build._

## Gotchas

- The `.migration-backup/` artifacts workflows will show as failed — this is expected, those are backup copies not meant to run
- Supabase secrets must be set: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
