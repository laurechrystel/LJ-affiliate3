---
name: Orders table schema
description: orders table columns — no amount column, never insert price at checkout
---

The `orders` table schema (as inserted by CheckoutModal):
- `product_name`, `firstname`, `lastname`, `email`, `phone`, `country`
- `payment_method`, `payment_reference`, `affiliate_code`, `status`
- NO `amount` column — never inserted at creation, never update it

**Why:** The checkout flow never stores price in orders. Product price lives in `products.price` / `products.promo_price`.

**How to apply:** When validating an order, get price from `products` table via `product_name` ILIKE match. Do NOT put `amount` in any orders UPDATE.
