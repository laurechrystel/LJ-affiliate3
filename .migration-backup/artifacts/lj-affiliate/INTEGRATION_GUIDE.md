# 🔴 Guide d'intégration des nouvelles fonctionnalités PDG

## 📋 Résumé des changements

### 1. **Formulaire Produit Amélioré** (`AdminProductForm.tsx`)
- ✅ Upload d'image (avec compression automatique)
- ✅ **[NOUVEAU]** Upload de PDF que le client recevra par email
- ✅ Gestion des prix (normal + promo)

### 2. **Dashboard PDG** (`AdminDashboardPDG.tsx`)
- ✅ Affichage des 4 métriques clés :
  - Revenus totaux 💰
  - Nombre de ventes 📊
  - Affiliés actifs 👥
  - Produits actifs 📦
- ✅ **[NOUVEAU]** Édition directe de ces statistiques par le PDG
- ✅ Auto-incrémentation lors de commandes validées
- ✅ Dernières ventes en temps réel

### 3. **Paramètres Avancés PDG** (`AdminSettingsPDG.tsx`)
- ✅ Configuration plateforme (nom, description, email support)
- ✅ Gestion de la passerelle de paiement
- ✅ Configuration commission par défaut
- ✅ **[NOUVEAU]** Gestion détaillée des affiliés :
  - Modifier commission individuellement
  - Ajuster revenus et ventes
  - Voir historique par affilié

### 4. **Service d'envoi de PDF** (`pdfEmailService.ts`)
- ✅ Validation de commande avec envoi automatique du PDF
- ✅ Calculation automatique des commissions
- ✅ Notifications en temps réel

## 🔧 Étapes d'intégration

### Étape 1: Importer les nouveaux composants dans `admin.tsx`

```typescript
import AdminProductForm from "@/components/AdminProductForm";
import AdminDashboardPDG from "@/components/AdminDashboardPDG";
import AdminSettingsPDG from "@/components/AdminSettingsPDG";
import { approveOrderAndSendPdf, rejectOrder } from "@/lib/pdfEmailService";
```

### Étape 2: Ajouter le menu "Dashboard PDG" aux MENUS

```typescript
const MENUS: { key: MenuKey; label: string; icon: React.ReactNode }[] = [
  { key: "pdg-dashboard", label: "Dashboard PDG", icon: <TrendingUp size={16} /> },
  // ... reste des menus
];
```

### Étape 3: Ajouter la section PDG Dashboard dans le rendu

```typescript
{menu === "pdg-dashboard" && (
  <AdminDashboardPDG 
    orders={orders} 
    products={products} 
    users={users}
    addToast={addToast}
  />
)}
```

### Étape 4: Remplacer le formulaire produits existant

Dans la section `products`, remplacer le code existant par :

```typescript
{(showAdd || editProduct) && (
  <AdminProductForm
    product={editProduct}
    onSave={load}
    onCancel={() => {
      setShowAdd(false);
      setEditProduct(null);
    }}
    addToast={addToast}
  />
)}
```

### Étape 5: Ajouter les boutons d'action sur les commandes

Dans la section `orders`, ajouter pour chaque commande en attente :

```typescript
{o.status === "pending" && (
  <div className="flex gap-2">
    <button
      onClick={async () => {
        try {
          await approveOrderAndSendPdf(o.id);
          addToast("Commande validée et PDF envoyé ✓", "success");
          load();
        } catch (error: any) {
          addToast("Erreur: " + error.message, "error");
        }
      }}
      className="btn-green text-xs px-3 py-1.5 rounded-lg"
    >
      ✓ Valider & Envoyer PDF
    </button>
    <button
      onClick={async () => {
        const reason = prompt("Raison du rejet:");
        if (!reason) return;
        try {
          await rejectOrder(o.id, reason);
          addToast("Commande rejetée", "info");
          load();
        } catch (error: any) {
          addToast("Erreur: " + error.message, "error");
        }
      }}
      className="btn-red text-xs px-3 py-1.5 rounded-lg"
    >
      ✗ Rejeter
    </button>
  </div>
)}
```

### Étape 6: Ajouter la section Paramètres PDG

Remplacer la section `settings` existante par :

```typescript
{menu === "settings" && (
  <AdminSettingsPDG 
    users={users} 
    addToast={addToast}
  />
)}
```

## 📊 Flux de validation de commande

```
1. Client effectue un achat
   ↓
2. Commande créée avec status "pending"
   ↓
3. PDG reçoit une notification
   ↓
4. PDG clique "Valider & Envoyer PDF"
   ↓
5. Service pdfEmailService.ts:
   - Valide la commande
   - Calcule la commission affilié
   - Envoie email + PDF au client
   - Crée les notifications
   - Met à jour les stats PDG
   ↓
6. Revenus et ventes augmentent automatiquement
```

## 📧 Configuration email (TODO)

Pour l'envoi d'emails réels, vous devez configurer un service :

**Option 1: Resend (recommandé)**
```bash
npm install resend
```

**Option 2: SendGrid**
```bash
npm install @sendgrid/mail
```

**Option 3: Fonction Edge Supabase**
Créer une fonction edge dans Supabase pour envoyer les emails.

Modifier `pdfEmailService.ts` dans la fonction `sendPdfEmailToClient()` pour appeler le service réel.

## 🔐 Champs de base de données requis

Assurez-vous que votre table `products` a ces colonnes :
```sql
ALTER TABLE products ADD COLUMN IF NOT EXISTS pdf_url TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS affiliate_link TEXT;

ALTER TABLE orders ADD COLUMN IF NOT EXISTS product_name TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS product_price DECIMAL;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS validated_at TIMESTAMP;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMP;

ALTER TABLE profiles ADD COLUMN IF NOT EXISTS total_sales INT DEFAULT 0;
```

## 🎯 Fonctionnalités futures

- [ ] Intégration avec Resend ou SendGrid pour vrais emails
- [ ] Gestion des reçus de paiement
- [ ] Rapports PDF avancés
- [ ] Scheduling d'envois emails
- [ ] Analytics détaillées par affilié
- [ ] Gestion des abonnements/licences
- [ ] Système de coupons/promotions
