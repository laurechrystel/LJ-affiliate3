---
name: Affiliate stats — no profile stat columns
description: profiles table has no stat columns; all stats are calculated dynamically
---

The `profiles` table only has: `id, created_at, email, username, affiliate_code, commission_rate`.

NO columns: `total_revenue`, `total_sales`, `total_clients`, `total_orders`, `total_commission`, `last_sale_date`.

**Why:** Stats were planned but never added via migration. All affiliate stats must be calculated dynamically from `orders` and `commissions` tables.

**How to apply:**
- `affiliate/me` endpoint: SELECT from orders + commissions, compute totals, return in response.
- `admin/affiliates` endpoint: enrich each profile with Promise.all queries.
- `orders/validate`: insert into `commissions` table only. Never update profile stat columns.
