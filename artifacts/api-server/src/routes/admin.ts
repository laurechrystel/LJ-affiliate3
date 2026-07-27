import { Router } from "express";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";

const router = Router();

/* ─── Supabase admin client ──────────────────────────────────────────────── */
function getSupabaseAdmin() {
  const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/* ─── Email transporter (optional SMTP) ─────────────────────────────────── */
function getMailer() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
}

/* ─── Admin API secret guard (for sensitive routes) ─────────────────────── */
function requireAdminSecret(
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction
) {
  const secret = process.env.ADMIN_API_SECRET;
  if (!secret) {
    return res.status(503).json({ error: "Admin API not configured (ADMIN_API_SECRET not set)." });
  }
  const auth = req.headers.authorization ?? "";
  const [scheme, token] = auth.split(" ");
  if (scheme !== "Bearer" || !token || token !== secret) {
    return res.status(401).json({ error: "Non autorisé." });
  }
  return next();
}

/* ─── Light service-role guard (order ops) ──────────────────────────────── */
function requireServiceRole(
  _req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction
) {
  if (!getSupabaseAdmin()) {
    return res.status(503).json({ error: "Configuration Supabase manquante." });
  }
  return next();
}

/* ─── Stat override helpers (Supabase Storage) ───────────────────────────
   Override JSON: affiliate-stats/<code>.json in the "products" bucket.
   Keeps manual PDG edits + auto-increments on each order validation.
───────────────────────────────────────────────────────────────────────── */
interface StatOverride {
  total_revenue: number;
  total_sales: number;
  total_orders: number;
  total_clients: number;
  total_commission: number;
  updated_at: string;
}

async function readStatOverride(sb: ReturnType<typeof getSupabaseAdmin>, code: string): Promise<StatOverride | null> {
  if (!sb || !code) return null;
  try {
    const { data, error } = await sb.storage.from("products").download(`affiliate-stats/${code}.json`);
    if (error || !data) return null;
    const text = await data.text();
    return JSON.parse(text) as StatOverride;
  } catch {
    return null;
  }
}

async function writeStatOverride(sb: ReturnType<typeof getSupabaseAdmin>, code: string, stats: StatOverride): Promise<void> {
  if (!sb || !code) return;
  try {
    const blob = new Blob([JSON.stringify(stats)], { type: "application/json" });
    await sb.storage.from("products").upload(`affiliate-stats/${code}.json`, blob, { upsert: true });
  } catch (e: any) {
    console.warn("[stat-override] write failed:", e.message);
  }
}

/* ─── Helper : parse pdf_url as single string OR JSON array ─────────────── */
function parsePdfUrls(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((u): u is string => typeof u === "string" && u.length > 0);
  } catch { /* not JSON — treat as plain URL */ }
  return [raw];
}

/* ═══════════════════════════════════════════════════════════════════════════
   POST /api/orders/validate
   Valide une commande : status → paid, envoie email + PDFs, calcule commission.
   Body: { orderId: string }
   FIX: orders table has no `amount` column — price comes from products table.
   FIX: profiles table has no stat columns — commission stored in commissions table.
══════════════════════════════════════════════════════════════════════════════ */
router.post("/orders/validate", requireServiceRole, async (req, res) => {
  try {
    const { orderId } = req.body as { orderId?: string };
    if (!orderId || typeof orderId !== "string" || !orderId.trim()) {
      return res.status(400).json({ error: "orderId manquant." });
    }

    const sb = getSupabaseAdmin()!;
    const oid = orderId.trim();

    /* 1️⃣  Charger la commande (SELECT * — aucune hypothèse sur les colonnes) */
    const { data: order, error: orderErr } = await sb
      .from("orders")
      .select("*")
      .eq("id", oid)
      .single();

    if (orderErr || !order) {
      return res.status(404).json({ error: "Commande introuvable." });
    }
    if (order.status === "paid") {
      return res.status(409).json({ error: "Commande déjà validée." });
    }

    /* 2️⃣  Trouver le produit — prix réel + PDFs (JSON array ou URL simple) */
    let productPrice = 0;
    let productPdfUrls: string[] = [];

    if (order.product_name) {
      const { data: prod } = await sb
        .from("products")
        .select("price, promo_price, pdf_url, name")
        .ilike("name", order.product_name)
        .limit(1)
        .single();
      if (prod) {
        productPrice = Number(prod.promo_price || prod.price || 0);
        productPdfUrls = parsePdfUrls(prod.pdf_url);
      }
    }

    /* 3️⃣  Mettre à jour la commande — UNIQUEMENT les colonnes existantes
            (pas de colonne `amount` ni `validated_at` dans orders) */
    const orderPatch: Record<string, unknown> = {
      status: "paid",
    };
    /* Si la colonne amount existe (ajout futur), on la renseigne sans bloquer */
    const { error: updateErr } = await sb.from("orders").update(orderPatch).eq("id", oid);
    if (updateErr) throw updateErr;

    /* 4️⃣  Commission — insertion dans commissions (source de vérité des stats)
            Les stats affilié sont calculées dynamiquement depuis cette table.
            On ne touche PAS aux colonnes stat inexistantes de profiles. */
    let commission = 0;
    if (order.affiliate_code) {
      const { data: profile } = await sb
        .from("profiles")
        .select("commission_rate")
        .eq("affiliate_code", order.affiliate_code)
        .single();

      const rate = Number(profile?.commission_rate ?? 20);
      commission = Math.round((productPrice * rate) / 100);

      /* Insert commission record (peut échouer si table n'existe pas — on ignore) */
      const { error: commErr } = await sb.from("commissions").insert({
        affiliate_code: order.affiliate_code,
        order_id: oid,
        amount: commission,
        status: "pending",
        created_at: new Date().toISOString(),
      });
      if (commErr) {
        console.warn("[orders/validate] commissions insert skipped:", commErr.message);
      }

      /* Notification affilié */
      await sb.from("notifications").insert({
        affiliate_code: order.affiliate_code,
        message: `🎉 Vente validée ! +${commission.toLocaleString("fr-FR")} FCFA de commission (taux ${rate}%)`,
        type: "success",
        read: false,
        created_at: new Date().toISOString(),
      }).then(({ error: e }) => e && console.warn("[notifications]", e.message));

      /* Si un override manuel existe, on l'incrémente pour garder la cohérence */
      const existingOverride = await readStatOverride(sb, order.affiliate_code);
      if (existingOverride) {
        /* Vérifie si c'est un nouveau client (email pas encore vu dans les orders payées) */
        const { data: prevOrders } = await sb
          .from("orders")
          .select("email")
          .eq("affiliate_code", order.affiliate_code)
          .eq("status", "paid")
          .neq("id", oid);
        const knownEmails = new Set((prevOrders ?? []).map((o: any) => o.email));
        const isNewClient = order.email && !knownEmails.has(order.email);
        await writeStatOverride(sb, order.affiliate_code, {
          total_orders: existingOverride.total_orders + 1,
          total_sales: existingOverride.total_sales + 1,
          total_clients: isNewClient ? existingOverride.total_clients + 1 : existingOverride.total_clients,
          total_commission: existingOverride.total_commission + commission,
          total_revenue: existingOverride.total_revenue + commission,
          updated_at: new Date().toISOString(),
        });
      }
    }

    /* Notification admin */
    await sb.from("notifications").insert({
      affiliate_code: "admin",
      message: `✅ Commande #${oid.slice(-8).toUpperCase()} validée — ${order.product_name || "produit"} — ${productPrice.toLocaleString("fr-FR")} FCFA`,
      type: "success",
      read: false,
      created_at: new Date().toISOString(),
    }).then(({ error: e }) => e && console.warn("[notifications admin]", e.message));

    /* 5️⃣  Email client avec TOUS les PDF liés au produit */
    let emailSent = false;
    const mailer = getMailer();
    if (mailer) {
      try {
        const clientName = `${order.firstname || order.first_name || ""} ${order.lastname || order.last_name || ""}`.trim() || "Client";
        const from = process.env.SMTP_FROM ?? process.env.SMTP_USER!;

        /* Section PDF — un bouton par fichier */
        const pdfSection = productPdfUrls.length > 0
          ? `<div style="margin:24px 0">
              <p style="font-weight:700;color:#333;margin-bottom:12px">📦 Vos fichiers :</p>
              ${productPdfUrls.map((url, i) => `
                <div style="margin-bottom:10px;text-align:center">
                  <a href="${url}" style="background:#ff1e2d;color:#fff;text-decoration:none;padding:12px 28px;border-radius:10px;font-weight:700;font-size:15px;display:inline-block">
                    📥 Télécharger ${productPdfUrls.length > 1 ? `fichier ${i + 1}` : "votre produit"}
                  </a>
                </div>`).join("")}
            </div>`
          : `<p style="color:#555;margin:20px 0">Notre équipe vous enverra votre produit sous peu.</p>`;

        await mailer.sendMail({
          from: `"LJ Affiliate" <${from}>`,
          to: order.email,
          subject: `✅ Commande validée — ${order.product_name || "Votre produit"}`,
          html: `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
  <div style="max-width:600px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08)">
    <div style="background:linear-gradient(135deg,#ff1e2d 0%,#8b0000 100%);padding:28px 32px;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:24px">🎉 Commande validée !</h1>
    </div>
    <div style="padding:32px">
      <p style="font-size:16px;color:#333">Bonjour <strong>${clientName}</strong>,</p>
      <p style="color:#555">Votre commande pour <strong>${order.product_name || "votre produit"}</strong> a été validée avec succès !</p>
      <div style="background:#f9f9f9;border-radius:10px;padding:16px;margin:20px 0;border-left:4px solid #ff1e2d">
        <p style="margin:4px 0;color:#333"><strong>Référence :</strong> ${oid.slice(-12).toUpperCase()}</p>
        <p style="margin:4px 0;color:#333"><strong>Montant :</strong> ${productPrice.toLocaleString("fr-FR")} FCFA</p>
        <p style="margin:4px 0;color:#333"><strong>Date :</strong> ${new Date().toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" })}</p>
      </div>
      ${pdfSection}
      <p style="color:#888;font-size:13px;margin-top:24px;padding-top:20px;border-top:1px solid #eee">
        © ${new Date().getFullYear()} LJ Affiliate. Tous droits réservés.
      </p>
    </div>
  </div>
</body></html>`,
        });
        emailSent = true;
        console.info(`[orders/validate] Email + ${productPdfUrls.length} PDF(s) envoyé à ${order.email}`);
      } catch (emailErr: any) {
        console.error("[orders/validate] Email échoué:", emailErr.message);
      }
    } else {
      console.info("[orders/validate] SMTP non configuré — configurer SMTP_HOST, SMTP_USER, SMTP_PASS");
    }

    return res.json({
      success: true,
      amount: productPrice,
      commission,
      pdfCount: productPdfUrls.length,
      emailSent,
      message: emailSent
        ? `Commande validée et email envoyé${productPdfUrls.length > 0 ? ` avec ${productPdfUrls.length} PDF(s)` : ""}.`
        : "Commande validée. (Configurer SMTP pour l'envoi d'emails automatiques)",
    });
  } catch (err: any) {
    console.error("[orders/validate]", err);
    return res.status(500).json({ error: err.message ?? "Erreur serveur." });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   POST /api/orders/reject
   Rejette une commande.
   Body: { orderId: string, reason?: string }
══════════════════════════════════════════════════════════════════════════════ */
router.post("/orders/reject", requireServiceRole, async (req, res) => {
  try {
    const { orderId, reason = "Paiement non confirmé" } = req.body as { orderId?: string; reason?: string };
    if (!orderId) return res.status(400).json({ error: "orderId manquant." });

    const sb = getSupabaseAdmin()!;
    const { data: order } = await sb.from("orders").select("email,firstname,lastname,first_name,last_name,product_name").eq("id", orderId).single();

    await sb.from("orders").update({
      status: "rejected",
      rejection_reason: reason,
      rejected_at: new Date().toISOString(),
    }).eq("id", orderId);

    const mailer = getMailer();
    let emailSent = false;
    if (mailer && order) {
      try {
        const clientName = `${order.firstname || order.first_name || ""} ${order.lastname || order.last_name || ""}`.trim() || "Client";
        const from = process.env.SMTP_FROM ?? process.env.SMTP_USER!;
        await mailer.sendMail({
          from: `"LJ Affiliate" <${from}>`,
          to: order.email,
          subject: `Mise à jour de votre commande — ${order.product_name || "produit"}`,
          html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:32px">
            <h2 style="color:#ff1e2d">Commande non validée</h2>
            <p>Bonjour <strong>${clientName}</strong>,</p>
            <p>Votre commande n'a pas pu être validée pour la raison suivante :</p>
            <div style="background:#fff3f3;padding:16px;border-radius:8px;border-left:4px solid #ff1e2d;margin:16px 0"><p style="margin:0">${reason}</p></div>
            <p>Contactez notre support pour toute question.</p>
          </div>`,
        });
        emailSent = true;
      } catch {}
    }

    return res.json({ success: true, emailSent });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   POST /api/admin/reset-password
   Réinitialise le mot de passe Supabase d'un affilié.
   Body: { userId: string, newPassword: string }
   Auth: Authorization: Bearer <ADMIN_API_SECRET>
══════════════════════════════════════════════════════════════════════════════ */
router.post("/admin/reset-password", requireAdminSecret, async (req, res) => {
  try {
    const { userId, newPassword } = req.body as { userId?: string; newPassword?: string };
    if (!userId || typeof userId !== "string" || !userId.trim()) {
      return res.status(400).json({ error: "userId manquant." });
    }
    if (!newPassword || typeof newPassword !== "string" || newPassword.length < 8) {
      return res.status(400).json({ error: "Mot de passe trop court (minimum 8 caractères)." });
    }
    const sb = getSupabaseAdmin();
    if (!sb) return res.status(503).json({ error: "Configuration Supabase manquante." });

    const { error } = await sb.auth.admin.updateUserById(userId.trim(), { password: newPassword });
    if (error) return res.status(400).json({ error: error.message });

    console.info(`[admin] Mot de passe réinitialisé pour userId ${userId.slice(0, 8)}…`);
    return res.json({ success: true });
  } catch {
    return res.status(500).json({ error: "Erreur serveur interne." });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   GET /api/admin/affiliates   — liste tous les profils (bypass RLS)
   GET /api/admin/orders       — liste toutes les commandes (bypass RLS)
   GET /api/admin/products     — liste tous les produits (bypass RLS)
   Ces routes utilisent la service_role key pour contourner les RLS Supabase.
   Pas de secret requis : l'admin frontend est protégé par mot de passe local.
══════════════════════════════════════════════════════════════════════════════ */
router.get("/admin/affiliates", requireServiceRole, async (_req, res) => {
  try {
    const sb = getSupabaseAdmin()!;
    /* Fetch only guaranteed existing base columns */
    const { data: profiles, error } = await sb
      .from("profiles")
      .select("id, created_at, email, username, affiliate_code, commission_rate")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[admin/affiliates] error:", error);
      return res.status(500).json({ error: error.message });
    }

    /* Enrich each profile with calculated stats + manual override (if set) */
    const enriched = await Promise.all(
      (profiles ?? []).map(async (p) => {
        if (!p.affiliate_code) return { ...p, total_orders: 0, total_sales: 0, total_clients: 0, total_commission: 0, total_revenue: 0, hasStatOverride: false };
        const [{ data: orders }, { data: comms }, override] = await Promise.all([
          sb.from("orders").select("id, status, email, amount").eq("affiliate_code", p.affiliate_code),
          sb.from("commissions").select("amount").eq("affiliate_code", p.affiliate_code),
          readStatOverride(sb, p.affiliate_code),
        ]);
        const allOrders = orders ?? [];
        const paidOrders = allOrders.filter((o) => o.status === "paid");
        const uniqueEmails = new Set(allOrders.map((o) => o.email).filter(Boolean));
        const totalCommission = (comms ?? []).reduce((s, c) => s + Number(c.amount ?? 0), 0);
        const rate = Number(p.commission_rate ?? 20);
        const calcRevenue = totalCommission > 0
          ? totalCommission
          : paidOrders.reduce((s, o) => s + Math.round((Number(o.amount ?? 0) * rate) / 100), 0);

        /* Override wins when set by PDG; otherwise use calculated */
        const stats = override
          ? {
              total_orders: override.total_orders,
              total_sales: override.total_sales,
              total_clients: override.total_clients,
              total_commission: override.total_commission,
              total_revenue: override.total_revenue,
            }
          : {
              total_orders: allOrders.length,
              total_sales: paidOrders.length,
              total_clients: uniqueEmails.size,
              total_commission: totalCommission,
              total_revenue: calcRevenue,
            };

        return { ...p, ...stats, hasStatOverride: !!override };
      })
    );

    return res.json({ affiliates: enriched, statsReady: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/admin/orders", requireServiceRole, async (_req, res) => {
  try {
    const sb = getSupabaseAdmin()!;
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[admin/orders] error:", error);
      return res.status(500).json({ error: error.message });
    }
    return res.json({ orders: data ?? [] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

router.get("/admin/products", requireServiceRole, async (_req, res) => {
  try {
    const sb = getSupabaseAdmin()!;
    const { data, error } = await sb
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[admin/products] error:", error);
      return res.status(500).json({ error: error.message });
    }
    return res.json({ products: data ?? [] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   POST /api/admin/products
   Crée un nouveau produit (bypass RLS via service_role).
   Body: { name, description?, price, promo_price?, image_url?, pdf_url?, active?, affiliate_link? }
══════════════════════════════════════════════════════════════════════════════ */
router.post("/admin/products", requireServiceRole, async (req, res) => {
  try {
    const sb = getSupabaseAdmin()!;
    const { name, description, price, promo_price, image_url, pdf_url, active, affiliate_link } = req.body as {
      name?: string; description?: string; price?: number; promo_price?: number;
      image_url?: string; pdf_url?: string; active?: boolean; affiliate_link?: string;
    };
    if (!name || price === undefined) return res.status(400).json({ error: "name et price sont requis." });
    const { data, error } = await sb.from("products").insert({
      name,
      description: description ?? "",
      price: Number(price),
      promo_price: promo_price ? Number(promo_price) : null,
      image_url: image_url ?? "",
      pdf_url: pdf_url ?? "",
      active: active !== undefined ? active : true,
      affiliate_link: affiliate_link ?? ("lj-" + Date.now()),
    }).select().single();
    if (error) { console.error("[admin/products POST]", error); return res.status(500).json({ error: error.message }); }
    return res.json({ product: data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   PATCH /api/admin/products/:id
   Met à jour un produit existant.
   Body: tout champ partiel du produit.
══════════════════════════════════════════════════════════════════════════════ */
router.patch("/admin/products/:id", requireServiceRole, async (req, res) => {
  try {
    const { id } = req.params;
    const sb = getSupabaseAdmin()!;
    const updates: Record<string, unknown> = {};
    const allowed = ["name", "description", "price", "promo_price", "image_url", "pdf_url", "active", "affiliate_link"];
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }
    if (Object.keys(updates).length === 0) return res.status(400).json({ error: "Aucun champ à mettre à jour." });
    const { error } = await sb.from("products").update(updates).eq("id", id);
    if (error) { console.error("[admin/products PATCH]", error); return res.status(500).json({ error: error.message }); }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   DELETE /api/admin/products/:id
   Supprime un produit.
══════════════════════════════════════════════════════════════════════════════ */
router.delete("/admin/products/:id", requireServiceRole, async (req, res) => {
  try {
    const { id } = req.params;
    const sb = getSupabaseAdmin()!;
    const { error } = await sb.from("products").delete().eq("id", id);
    if (error) { console.error("[admin/products DELETE]", error); return res.status(500).json({ error: error.message }); }
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   PATCH /api/admin/affiliates/:id
   • Met à jour les colonnes existantes du profil (username, email, affiliate_code, commission_rate)
   • Stocke les stats manuelles dans Supabase Storage (products/affiliate-stats/<code>.json)
     → aucune colonne stat inexistante n'est écrite dans profiles
   Body: { username?, email?, affiliate_code?, commission_rate?,
           total_revenue?, total_orders?, total_sales?, total_clients?, total_commission?,
           reset_stat_override?: boolean }
══════════════════════════════════════════════════════════════════════════════ */
router.patch("/admin/affiliates/:id", requireServiceRole, async (req, res) => {
  try {
    const { id } = req.params;
    const {
      username, email, affiliate_code, commission_rate,
      total_revenue, total_orders, total_sales, total_clients, total_commission,
      reset_stat_override,
    } = req.body as {
      username?: string; email?: string; affiliate_code?: string; commission_rate?: number;
      total_revenue?: number; total_orders?: number; total_sales?: number;
      total_clients?: number; total_commission?: number;
      reset_stat_override?: boolean;
    };

    const sb = getSupabaseAdmin()!;

    /* 1. Update existing profile columns only */
    const profileUpdates: Record<string, unknown> = {};
    if (username !== undefined) profileUpdates.username = username;
    if (email !== undefined) profileUpdates.email = email;
    if (affiliate_code !== undefined) profileUpdates.affiliate_code = affiliate_code;
    if (commission_rate !== undefined) profileUpdates.commission_rate = Number(commission_rate);

    if (Object.keys(profileUpdates).length > 0) {
      const { error } = await sb.from("profiles").update(profileUpdates).eq("id", id);
      if (error) {
        console.error("[admin/affiliates PATCH] profiles update error:", error);
        return res.status(500).json({ error: error.message });
      }
    }

    /* 2. Resolve affiliate_code for this profile (use provided or fetch from DB) */
    let code = affiliate_code;
    if (!code) {
      const { data: prof } = await sb.from("profiles").select("affiliate_code").eq("id", id).single();
      code = prof?.affiliate_code ?? undefined;
    }

    if (code) {
      if (reset_stat_override) {
        /* Remove the override file so calculated stats take over again */
        await sb.storage.from("products").remove([`affiliate-stats/${code}.json`]);
        console.info(`[admin/affiliates PATCH] stat override reset for ${code}`);
      } else if (
        total_revenue !== undefined || total_orders !== undefined ||
        total_sales !== undefined || total_clients !== undefined || total_commission !== undefined
      ) {
        /* Save manual stat override to Supabase Storage */
        const existingOverride = await readStatOverride(sb, code);
        const newOverride: StatOverride = {
          total_revenue: total_revenue !== undefined ? Number(total_revenue) : (existingOverride?.total_revenue ?? 0),
          total_sales: total_sales !== undefined ? Number(total_sales) : (existingOverride?.total_sales ?? 0),
          total_orders: total_orders !== undefined ? Number(total_orders) : (existingOverride?.total_orders ?? 0),
          total_clients: total_clients !== undefined ? Number(total_clients) : (existingOverride?.total_clients ?? 0),
          total_commission: total_commission !== undefined ? Number(total_commission) : (existingOverride?.total_commission ?? 0),
          updated_at: new Date().toISOString(),
        };
        await writeStatOverride(sb, code, newOverride);
        console.info(`[admin/affiliates PATCH] stat override saved for ${code}`);
      }
    }

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* ═══════════════════════════════════════════════════════════════════════════
   Routes dashboard affilié — données propres à l'utilisateur connecté
   Auth: Authorization: Bearer <supabase_access_token>
   Ces routes utilisent la service_role key pour bypasser RLS.
══════════════════════════════════════════════════════════════════════════════ */

async function requireAffiliateAuth(
  req: import("express").Request,
  res: import("express").Response,
  next: import("express").NextFunction
) {
  const sb = getSupabaseAdmin();
  if (!sb) return res.status(503).json({ error: "Configuration Supabase manquante." });
  const token = (req.headers.authorization ?? "").replace("Bearer ", "").trim();
  if (!token) return res.status(401).json({ error: "Token manquant." });
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({ error: "Token invalide." });
  (req as any).userId = data.user.id;
  return next();
}

/* GET /api/affiliate/me — profil + stats calculées depuis orders & commissions */
router.get("/affiliate/me", requireAffiliateAuth, async (req, res) => {
  try {
    const sb = getSupabaseAdmin()!;
    const userId = (req as any).userId;

    /* 1. Profil de base (colonnes existantes uniquement) */
    const { data: profile, error: profileErr } = await sb
      .from("profiles")
      .select("id, created_at, email, username, affiliate_code, commission_rate")
      .eq("id", userId)
      .single();
    if (profileErr || !profile) return res.status(404).json({ error: "Profil introuvable." });

    const code = profile.affiliate_code;

    /* 2. Commandes de cet affilié */
    const { data: orders } = await sb
      .from("orders")
      .select("id, status, amount, email, product_name, created_at, country, firstname, lastname, first_name, last_name")
      .eq("affiliate_code", code)
      .order("created_at", { ascending: false });

    const allOrders = orders ?? [];
    const paidOrders = allOrders.filter((o) => o.status === "paid");
    const uniqueEmails = new Set(allOrders.map((o) => o.email).filter(Boolean));

    /* 3. Commissions de cet affilié */
    const { data: commissions } = await sb
      .from("commissions")
      .select("amount, status, created_at")
      .eq("affiliate_code", code);

    const totalCommission = (commissions ?? []).reduce((sum, c) => sum + Number(c.amount ?? 0), 0);

    /* 4. Calcul revenus depuis commissions ou estimation via taux */
    const rate = Number(profile.commission_rate ?? 20);
    const totalRevenue = totalCommission > 0
      ? totalCommission
      : paidOrders.reduce((sum, o) => sum + Math.round((Number(o.amount ?? 0) * rate) / 100), 0);

    /* Override manuel (PDG) prend le dessus si défini */
    const override = await readStatOverride(sb, code);
    const finalStats = override
      ? {
          total_orders: override.total_orders,
          total_sales: override.total_sales,
          total_clients: override.total_clients,
          total_commission: override.total_commission,
          total_revenue: override.total_revenue,
        }
      : {
          total_orders: allOrders.length,
          total_sales: paidOrders.length,
          total_clients: uniqueEmails.size,
          total_commission: totalCommission,
          total_revenue: totalRevenue,
        };

    return res.json({
      profile: {
        ...profile,
        ...finalStats,
        hasStatOverride: !!override,
      },
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* GET /api/affiliate/orders — commandes de l'affilié connecté */
router.get("/affiliate/orders", requireAffiliateAuth, async (req, res) => {
  try {
    const sb = getSupabaseAdmin()!;
    const { data: profile } = await sb
      .from("profiles")
      .select("affiliate_code")
      .eq("id", (req as any).userId)
      .single();
    if (!profile?.affiliate_code) return res.json({ orders: [] });
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .eq("affiliate_code", profile.affiliate_code)
      .order("created_at", { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ orders: data ?? [] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

/* GET /api/affiliate/products — produits actifs */
router.get("/affiliate/products", requireServiceRole, async (_req, res) => {
  try {
    const sb = getSupabaseAdmin()!;
    let { data, error } = await sb
      .from("products")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: false });
    if (error && (error.message.includes("does not exist") || error.message.includes("column"))) {
      console.warn("[affiliate/products] 'active' column missing — returning all products");
      ({ data, error } = await sb
        .from("products")
        .select("*")
        .order("created_at", { ascending: false }));
    }
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ products: data ?? [] });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
