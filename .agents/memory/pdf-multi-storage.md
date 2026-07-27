---
name: PDF multi-storage pattern
description: products.pdf_url stores one or many PDF URLs; use parsePdfUrls() to read
---

The `products.pdf_url` column stores PDFs in two backward-compatible formats:
- Single PDF: plain URL string `"https://..."`
- Multiple PDFs: JSON array `["https://...", "https://..."]`

**parsePdfUrls(raw)** helper exists in both:
- `artifacts/api-server/src/routes/admin.ts` (server side)
- `artifacts/lj-affiliate/src/components/AdminProductForm.tsx` (client side)

**How to apply:**
- Always call parsePdfUrls() before consuming pdf_url.
- When saving: 0 URLs → empty string; 1 URL → plain URL; 2+ URLs → JSON.stringify(array).
- AdminProductForm now supports multiple PDF upload (FileList, multi-select).
- orders/validate sends all PDF URLs as separate download buttons in the email.
