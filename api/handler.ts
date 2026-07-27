/**
 * Vercel Serverless Function — LJ Affiliate API
 *
 * This file is the entry point for the Vercel deployment.
 * It imports the Express app from the api-server package and
 * exports it as a default handler (Vercel handles the HTTP lifecycle).
 *
 * Routes exposed:
 *   GET  /api/healthz
 *   POST /api/orders/validate
 *   POST /api/orders/reject
 *   POST /api/admin/reset-password
 *   GET  /api/admin/affiliates
 *   GET  /api/admin/orders
 *   GET  /api/admin/products
 *   PATCH /api/admin/affiliates/:id
 *   GET  /api/affiliate/me
 *   GET  /api/affiliate/orders
 *   GET  /api/affiliate/products
 */
import app from "../artifacts/api-server/src/app.js";

export default app;
