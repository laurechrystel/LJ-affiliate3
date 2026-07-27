---
name: Stat override pattern
description: How affiliate stats are persisted for manual PDG edits (no stat columns in profiles table)
---

## Rule
Affiliate stats have two sources:
1. **Calculated** (default): computed from `orders` + `commissions` tables on every GET
2. **Override** (manual): JSON file stored in Supabase Storage at `products/affiliate-stats/<affiliate_code>.json`

Override wins over calculated when set. Cleared by the PDG via "Réinitialiser aux valeurs auto".

## Why
`profiles` table only has: `id, created_at, email, username, affiliate_code, commission_rate`.
No stat columns exist and cannot be added via the Supabase JS client (no DDL through PostgREST).
Supabase Storage in the existing `products` bucket is the zero-schema-change solution.

## How to apply
- `readStatOverride(sb, code)` — download and parse JSON from Storage; returns null if not found
- `writeStatOverride(sb, code, stats)` — upsert JSON to Storage
- On `GET /api/admin/affiliates`: merge calculated + override, set `hasStatOverride: true` flag
- On `PATCH /api/admin/affiliates/:id`: save stat fields to Storage, NOT to profiles UPDATE
- On `POST /api/orders/validate`: if override exists, increment it (total_orders, total_sales, total_clients, total_commission, total_revenue)
- On `GET /api/affiliate/me`: same merge logic for affiliate's own dashboard
- `reset_stat_override: true` in PATCH body → `sb.storage.from("products").remove([...])` to delete override file
