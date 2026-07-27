# 🏗️ **ARCHITECTURE - SYSTÈME PDG**

## **Vue d'ensemble de l'implémentation**

```
┌─────────────────────────────────────────────────────────────────┐
│                        ADMIN DASHBOARD                          │
│                   (admin.tsx - Point d'entrée)                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  SIDEBAR MENUS                                           │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │  ★ Dashboard PDG (NOUVEAU)        ← Affiche 4 stats      │   │
│  │  • Dashboard                                              │   │
│  │  • Revenus                                                │   │
│  │  • Ventes                                                 │   │
│  │  • Affiliés                                               │   │
│  │  • Produits (AMÉLIORÉ)            ← Inclut PDF upload   │   │
│  │  • Commandes (AMÉLIORÉ)           ← Boutons validations │   │
│  │  • Notifications                                          │   │
│  │  • Paiements                                              │   │
│  │  • Paramètres (AMÉLIORÉ)          ← Gestion affiliés    │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  MAIN CONTENT AREA                                       │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │                                                           │   │
│  │  Menu: "pdg-dashboard"                                  │   │
│  │  ├─ AdminDashboardPDG Component                         │   │
│  │  │  ├─ Stats Cards (4x éditable)                        │   │
│  │  │  └─ Dernières ventes en temps réel                   │   │
│  │  │                                                       │   │
│  │  │ Ou                                                    │   │
│  │  │                                                       │   │
│  │  Menu: "products"                                       │   │
│  │  ├─ AdminProductForm Component (NOUVEAU)               │   │
│  │  │  ├─ Image upload + compression                       │   │
│  │  │  ├─ PDF upload (NOUVEAU)                             │   │
│  │  │  └─ Validation formulaire                            │   │
│  │  └─ Liste des produits avec actions                     │   │
│  │                                                           │   │
│  │  Ou                                                      │   │
│  │                                                           │   │
│  │  Menu: "orders"                                         │   │
│  │  ├─ Liste des commandes                                 │   │
│  │  └─ OrderActions Component (NOUVEAU)                    │   │
│  │     ├─ [✓ Valider & Envoyer PDF]                       │   │
│  │     └─ [✗ Rejeter]                                      │   │
│  │                                                           │   │
│  │  Ou                                                      │   │
│  │                                                           │   │
│  │  Menu: "settings"                                       │   │
│  │  └─ AdminSettingsPDG Component (NOUVEAU)               │   │
│  │     ├─ Configuration plateforme                         │   │
│  │     └─ Gestion affiliés détaillée                       │   │
│  │                                                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  TOAST NOTIFICATIONS                                     │   │
│  ├──────────────────────────────────────────────────────────┤   │
│  │  ✓ Succès: "Commande validée et PDF envoyé!"           │   │
│  │  ✗ Erreur: "Erreur lors de l'envoi du PDF"             │   │
│  │  ℹ Info: "Données actualisées"                           │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## **Diagramme des flux de données**

```
┌──────────────────────────────────────────────────────────────────┐
│                       CLIENT (Frontend)                          │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  1. CLIENT ACHÈTE                                               │
│     └─→ CheckoutModal.tsx (existant)                           │
│         └─→ Crée Order avec status="pending"                  │
│             └─→ Sauvegarde dans Supabase                       │
│                                                                  │
│  2. PDG VU TABLEAU BORD                                         │
│     └─→ AdminDashboardPDG.tsx (NOUVEAU)                       │
│         ├─→ Affiche 4 stats                                    │
│         └─→ Utilise localStorage pour persistance              │
│                                                                  │
│  3. PDG AJOUTE PRODUIT AVEC PDF                                │
│     └─→ AdminProductForm.tsx (NOUVEAU)                        │
│         ├─→ Upload image + PDF                                 │
│         └─→ Sauvegarde dans Supabase Storage                   │
│                                                                  │
│  4. PDG VALIDE COMMANDE                                        │
│     └─→ OrderActions.tsx (NOUVEAU)                             │
│         └─→ Clique [✓ Valider]                                │
│             └─→ Appelle pdfEmailService.approveOrderAndSendPdf│
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
           ↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓
┌──────────────────────────────────────────────────────────────────┐
│                    SERVICES (Backend Logic)                      │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  pdfEmailService.ts (NOUVEAU)                                  │
│  ├─ approveOrderAndSendPdf(orderId)                            │
│  │  ├─ Récupère Order + Product                               │
│  │  ├─ Change status: "pending" → "paid"                      │
│  │  ├─ sendPdfEmailToClient()                                 │
│  │  │  ├─ Crée template email HTML                            │
│  │  │  └─ Envoie via Resend/SendGrid/Edge (prêt)             │
│  │  ├─ Crée commission affilié                                │
│  │  ├─ Met à jour pdg_stats (localStorage)                    │
│  │  ├─ Crée notifications (admin + affilié)                   │
│  │  └─ Retourne succès                                         │
│  │                                                              │
│  └─ rejectOrder(orderId, reason)                               │
│     ├─ Change status: "pending" → "rejected"                  │
│     ├─ Envoie email de rejet au client                         │
│     └─ Crée notification                                       │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
           ↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓
┌──────────────────────────────────────────────────────────────────┐
│                      DATA LAYER (Supabase)                       │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  TABLES:                                                         │
│  ├─ orders                                                      │
│  │  ├─ id, product_id, product_name, product_price            │
│  │  ├─ first_name, last_name, email                           │
│  │  ├─ status: "pending" | "paid" | "rejected"                │
│  │  ├─ validated_at, rejection_reason                         │
│  │  └─ amount, affiliate_code                                 │
│  │                                                              │
│  ├─ products (MODIFIÉE)                                        │
│  │  ├─ id, name, description, price, promo_price             │
│  │  ├─ image_url                                              │
│  │  ├─ pdf_url (NOUVEAU)  ← Lien vers PDF Supabase Storage   │
│  │  └─ affiliate_link                                         │
│  │                                                              │
│  ├─ profiles (MODIFIÉE)                                        │
│  │  ├─ id, username, email, affiliate_code                   │
│  │  ├─ commission_rate                                        │
│  │  ├─ total_revenue, total_sales (NOUVEAU)                  │
│  │  └─ last_sale_date                                         │
│  │                                                              │
│  ├─ commissions (CRÉÉE)                                        │
│  │  ├─ id, affiliate_code, order_id                          │
│  │  ├─ amount, status                                         │
│  │  └─ created_at, paid_at                                    │
│  │                                                              │
│  ├─ pdg_statistics (CRÉÉE)                                     │
│  │  ├─ total_revenue, total_sales                             │
│  │  ├─ total_affiliates, total_products                       │
│  │  └─ updated_at                                              │
│  │                                                              │
│  ├─ notifications (AMÉLIORÉE)                                  │
│  │  ├─ id, affiliate_code, message                            │
│  │  ├─ type: "success" | "error" | "info" | "pending"        │
│  │  └─ read, created_at                                       │
│  │                                                              │
│  STORAGE:                                                        │
│  └─ products bucket                                             │
│     ├─ image files (product-timestamp.jpg)                     │
│     └─ PDF files (timestamp-filename.pdf) (NOUVEAU)           │
│                                                                  │
│  TRIGGERS:                                                       │
│  └─ trigger_update_pdg_stats                                    │
│     └─ Lors de UPDATE orders status → "paid"                  │
│         ├─ total_revenue += amount                             │
│         └─ total_sales += 1                                    │
│                                                                  │
│  VUES:                                                           │
│  ├─ affiliate_sales_summary                                    │
│  ├─ affiliate_commissions_summary                              │
│  └─ daily_revenue_summary                                      │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
           ↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓
┌──────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES (TBD)                       │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  EMAIL SERVICE (Prêt pour intégration)                          │
│  ├─ Resend API ← Recommandé                                    │
│  ├─ SendGrid API                                               │
│  ├─ Supabase Edge Functions                                    │
│  └─ Custom SMTP                                                 │
│                                                                  │
│  RÉSULTAT:                                                       │
│  └─ Client reçoit email + PDF en pièce jointe                  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## **État de chaque commande**

```
CLIENT CHECKOUT
        ↓
   ┌────────────────────┐
   │ Créer Order        │
   │ status: "pending"  │
   │ (EN ATTENTE PDG)   │
   └────────────────────┘
        ↓
   PDG REÇOIT
   NOTIFICATION
        ↓
   ┌────────────────────────────────────────┐
   │ PDG VA SUR DASHBOARD → COMMANDES       │
   └────────────────────────────────────────┘
        ↓
   ┌────────────────────────────────────────┐
   │ PDG CLIQUE [✓ VALIDER & ENVOYER PDF]  │
   └────────────────────────────────────────┘
        ↓
   SERVICE AUTOMATIQUE:
   ├─ Change status: "pending" → "paid"
   ├─ Envoie PDF par email au client
   ├─ Crée commission affilié
   ├─ Met à jour stats PDG
   └─ Crée notifications
        ↓
   ┌────────────────────────────────────────┐
   │ CLIENT REÇOIT EMAIL + PDF              │
   │ AFFILIÉ VU COMMISSION                  │
   │ PDG VU STATS +1 VENTE, +X FCFA        │
   └────────────────────────────────────────┘

OU (SI REJET)

   ┌────────────────────────────────────────┐
   │ PDG CLIQUE [✗ REJETER]                 │
   │ Entre raison du rejet                  │
   └────────────────────────────────────────┘
        ↓
   SERVICE AUTOMATIQUE:
   ├─ Change status: "pending" → "rejected"
   ├─ Envoie email de rejet au client
   └─ Crée notification
        ↓
   ┌────────────────────────────────────────┐
   │ CLIENT REÇOIT EMAIL DE REJET            │
   │ PDG VU NOTIFICATION                     │
   └────────────────────────────────────────┘
```

---

## **Composants et dépendances**

```
admin.tsx (Point d'entrée)
│
├─ AdminDashboardPDG.tsx (NOUVEAU)
│  ├─ State: stats (localStorage)
│  ├─ useEffect: sync avec orders
│  └─ Features: Affichage + édition stats
│
├─ AdminProductForm.tsx (NOUVEAU)
│  ├─ State: form, imageFile, pdfFile
│  ├─ Services: supabase.storage.upload()
│  └─ Features: Upload image + PDF
│
├─ OrderActions.tsx (NOUVEAU)
│  ├─ Props: order, onSuccess, addToast
│  ├─ Services: approveOrderAndSendPdf()
│  └─ Features: Boutons valider/rejeter
│
├─ AdminSettingsPDG.tsx (NOUVEAU)
│  ├─ State: settings, users
│  ├─ Services: supabase.from("profiles").update()
│  └─ Features: Config + gestion affiliés
│
└─ pdfEmailService.ts (NOUVEAU)
   ├─ approveOrderAndSendPdf()
   ├─ rejectOrder()
   ├─ sendPdfEmailToClient()
   └─ Services: supabase.from().select/update/insert()
```

---

## **Flux de stockage des données**

```
USER INPUT (UI)
    ↓
VALIDATION (TypeScript Types)
    ↓
LOCAL STATE (React useState)
    ↓
LOCALSTORAGE (Persistence rapide)
    ↓
SUPABASE (Persistence durable)
    ↓
SUPABASE STORAGE (Images + PDFs)
    ↓
TRIGGERS & VUES (Auto-calculs)
    ↓
EMAIL SERVICE (Notifications externes)
```

---

## **Performance & Optimisations**

```
✅ Image Compression
   └─ Canvas API (no external lib)
      └─ Max 1200px, quality 0.82

✅ localStorage Caching
   └─ pdg_stats (accès rapide)
   └─ platform_name, platform_desc
   └─ support_email

✅ Database Indexing
   └─ orders(status, created_at)
   └─ commissions(affiliate_code, order_id)
   └─ notifications(affiliate_code, created_at)
   └─ products(active)

✅ Lazy Loading
   └─ Triggers BD au lieu de calculs FE
   └─ Vues pour analytics

✅ Batch Operations
   └─ Promise.all() pour chargement concurrent
   └─ Multi-insert commissions
```

---

## **Sécurité**

```
✅ TypeScript Strict
   └─ noImplicitAny: true
   └─ strictNullChecks: true

✅ Validation Entrée
   └─ Formulaires React Hook Form
   └─ Zod schemas (prêt)

✅ Supabase RLS
   └─ Authentification requise
   └─ Policies par rôle (admin/affiliate)

✅ File Upload Validation
   └─ File type check
   └─ File size limit
   └─ MIME type verification

✅ SQL Injection Prevention
   └─ Supabase client abstraction
   └─ Parameterized queries
```

---

## **Structure React**

```
<AdminPage>
  ├─ <Sidebar>
  │  └─ Menu items (MENUS array)
  │
  ├─ <Topbar>
  │  ├─ Titre menu actif
  │  ├─ Bouton refresh
  │  └─ Bouton accueil
  │
  ├─ <MainContent>
  │  ├─ {menu === "pdg-dashboard" && <AdminDashboardPDG />}
  │  ├─ {menu === "products" && <AdminProductForm />}
  │  ├─ {menu === "orders" && <OrderActions />}
  │  ├─ {menu === "settings" && <AdminSettingsPDG />}
  │  └─ ... autres sections
  │
  ├─ <ToastContainer>
  │  └─ {toasts.map(t => <Toast />)}
  │
  └─ Modals/Overlays si nécessaires
```

---

## **Checklist d'intégration rapide**

```
1. ✓ Base de données
   [ ] Exécuter DATABASE_MIGRATION.sql

2. ✓ Fichiers
   [ ] Copier 4 composants
   [ ] Copier pdfEmailService.ts
   [ ] Copier types.ts

3. ✓ Admin.tsx
   [ ] Ajouter imports
   [ ] Ajouter MenuKey type
   [ ] Ajouter menu items
   [ ] Ajouter sections de rendu

4. ✓ Test
   [ ] TypeScript compile
   [ ] Produit avec PDF
   [ ] Validation commande
   [ ] Stats augmentent
   [ ] Affiliés modifiables

5. ✓ Déploiement
   [ ] Build success
   [ ] Tests E2E
   [ ] Performance check
   [ ] Production push
```

---

**Architecture complète et prête pour implémentation!** 🎉
