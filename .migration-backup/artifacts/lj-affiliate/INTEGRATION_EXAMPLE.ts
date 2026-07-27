/**
 * 📋 EXEMPLE D'INTÉGRATION
 * 
 * Ce fichier montre comment intégrer les nouveaux composants PDG
 * dans le fichier admin.tsx existant
 * 
 * À adapter selon votre structure actuelle
 */

// ============================================================================
// 1️⃣ IMPORTS À AJOUTER EN HAUT DE admin.tsx
// ============================================================================

// Nouveaux composants PDG
import AdminProductForm from "@/components/AdminProductForm";
import AdminDashboardPDG from "@/components/AdminDashboardPDG";
import AdminSettingsPDG from "@/components/AdminSettingsPDG";
import OrderActions from "@/components/OrderActions";

// Service pour email + validation
import { approveOrderAndSendPdf, rejectOrder } from "@/lib/pdfEmailService";

// ============================================================================
// 2️⃣ AJOUTER AUX MENUS
// ============================================================================

// Après le MENUS existant, ajouter:
type MenuKey =
  | "pdg-dashboard"      // ← NOUVEAU
  | "dashboard"
  | "revenus"
  | "ventes"
  | "users"
  | "products"
  | "orders"
  | "notifications"
  | "payments"
  | "settings";

const MENUS: { key: MenuKey; label: string; icon: React.ReactNode }[] = [
  { key: "pdg-dashboard", label: "Dashboard PDG", icon: <LayoutDashboard size={16} /> }, // ← NOUVEAU (à mettre en premier)
  { key: "dashboard", label: "Dashboard", icon: <LayoutDashboard size={16} /> },
  { key: "revenus", label: "Revenus", icon: <Wallet size={16} /> },
  { key: "ventes", label: "Ventes", icon: <TrendingUp size={16} /> },
  { key: "users", label: "Affiliés", icon: <Users size={16} /> },
  { key: "products", label: "Produits", icon: <Package size={16} /> },
  { key: "orders", label: "Commandes", icon: <ShoppingCart size={16} /> },
  { key: "notifications", label: "Notifications", icon: <Bell size={16} /> },
  { key: "payments", label: "Paiements", icon: <CreditCard size={16} /> },
  { key: "settings", label: "Paramètres", icon: <Settings size={16} /> },
];

// ============================================================================
// 3️⃣ AJOUTER DANS LA SECTION CONTENT (après le topbar)
// ============================================================================

{/* ═══ DASHBOARD PDG ═══ */}
{menu === "pdg-dashboard" && (
  <AdminDashboardPDG 
    orders={orders} 
    products={products} 
    users={users}
    addToast={addToast}
  />
)}

// ============================================================================
// 4️⃣ REMPLACER LA SECTION PRODUITS (simplifiée)
// ============================================================================

{/* ═══ PRODUITS ═══ */}
{menu === "products" && (
  <div className="fade-in">
    <div className="flex items-center justify-between mb-6">
      <p className="text-white/30 text-sm">
        {products.length} produit{products.length !== 1 ? "s" : ""}
      </p>
      <button
        onClick={() => {
          setShowAdd(true);
          setEditProduct(null);
        }}
        className="btn-red flex items-center gap-2 text-sm px-4 py-2.5 h-auto rounded-xl"
      >
        <Plus size={15} /> Ajouter produit
      </button>
    </div>

    {/* FORMULAIRE NOUVEAU/ÉDITION */}
    {(showAdd || editProduct) && (
      <AdminProductForm
        product={editProduct}
        onSave={() => {
          setShowAdd(false);
          setEditProduct(null);
          load();
        }}
        onCancel={() => {
          setShowAdd(false);
          setEditProduct(null);
        }}
        addToast={addToast}
      />
    )}

    {/* LISTE PRODUITS */}
    <div className="space-y-3">
      {products.map((p: any) => (
        <div key={p.id} className="glass rounded-xl overflow-hidden">
          {/* ROW */}
          <div className="p-4 flex items-center gap-4">
            {p.image_url && (
              <img
                src={p.image_url}
                alt={p.name}
                className="w-16 h-16 rounded-lg object-cover shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">{p.name}</p>
              <p className="text-white/40 text-xs truncate">
                {p.description}
              </p>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="badge badge-red">
                  {p.price} FCFA
                </span>
                {p.promo_price && (
                  <span className="badge badge-green">
                    -20% ({p.promo_price} FCFA)
                  </span>
                )}
                {p.pdf_url && (
                  <span className="badge badge-blue text-[11px]">
                    📄 PDF
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  setEditProduct(p);
                  setShowAdd(true);
                }}
                className="p-2 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-400"
              >
                <Edit3 size={14} />
              </button>
              <button
                onClick={() => deleteProduct(p.id)}
                className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

// ============================================================================
// 5️⃣ REMPLACER LA SECTION COMMANDES (avec actions)
// ============================================================================

{/* ═══ COMMANDES ═══ */}
{menu === "orders" && (
  <div className="fade-in">
    <p className="text-white/30 text-sm mb-6">
      {orders.length} commande{orders.length !== 1 ? "s" : ""}
    </p>
    <div className="space-y-3">
      {orders.map((o: any) => (
        <div key={o.id} className="glass rounded-xl p-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">
                {o.product_name || "Produit inconnu"}
              </p>
              <p className="text-white/40 text-xs">
                {o.first_name} {o.last_name} • {o.email}
              </p>
              <div className="flex items-center gap-2 mt-1 flex-wrap text-xs">
                <span className="text-white/30">
                  {o.payment_method}
                </span>
                <span className="text-white/30">•</span>
                <span className="text-white/30">
                  {new Date(o.created_at).toLocaleDateString("fr-FR")}
                </span>
              </div>
            </div>

            {/* ACTIONS SELON LE STATUT */}
            <OrderActions
              order={o}
              onSuccess={load}
              addToast={addToast}
            />
          </div>
        </div>
      ))}
    </div>
  </div>
)}

// ============================================================================
// 6️⃣ REMPLACER LA SECTION PARAMÈTRES (avancée)
// ============================================================================

{/* ═══ PARAMÈTRES ═══ */}
{menu === "settings" && (
  <AdminSettingsPDG 
    users={users} 
    addToast={addToast}
  />
)}

// ============================================================================
// 7️⃣ FONCTION DE SUPPRESSION PRODUIT (à adapter)
// ============================================================================

async function deleteProduct(id: string) {
  if (!confirm("Supprimer ce produit ?")) return;
  await supabase.from("products").delete().eq("id", id);
  addToast("Produit supprimé.", "success");
  load();
}

// ============================================================================
// 8️⃣ FONCTION DE CHARGEMENT (inchangée mais avec plus de données)
// ============================================================================

const load = useCallback(async () => {
  const [{ data: p }, { data: u }, { data: o }] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);
  setProducts(p || []);
  setUsers(u || []);
  setOrders(o || []);
}, []);

// ============================================================================
// 9️⃣ EXEMPLE COMPLET DE COMPOSANT WRAPPÉ
// ============================================================================

/*
export default function AdminPage() {
  const [, navigate] = useLocation();
  const [menu, setMenu] = useState<MenuKey>("pdg-dashboard"); // ← Changé
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const toastCounter = useRef(0);

  const addToast = useCallback((msg: string, type: Toast["type"] = "success") => {
    const id = ++toastCounter.current;
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  useEffect(() => {
    if (localStorage.getItem("admin") !== "true") {
      navigate("/admin-login");
      return;
    }
    load();
  }, []);

  const load = useCallback(async () => {
    const [{ data: p }, { data: u }, { data: o }] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").order("created_at", { ascending: false }),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
    ]);
    setProducts(p || []);
    setUsers(u || []);
    setOrders(o || []);
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
    addToast("Données actualisées.", "info");
  };

  const signOut = () => {
    localStorage.removeItem("admin");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex">
      {/* Sidebar */}
      <aside className="w-64 h-screen border-r border-white/[0.05] bg-[#050505]">
        {/* Menu items */}
        <nav className="p-4 space-y-1">
          {MENUS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMenu(m.key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                menu === m.key
                  ? "bg-red-600 text-white"
                  : "text-white/40 hover:text-white"
              }`}
            >
              {m.icon} {m.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Topbar */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-5 py-4 border-b border-white/[0.05]">
          <h2 className="font-bold text-lg">
            {MENUS.find((m) => m.key === menu)?.label}
          </h2>
          <button
            onClick={refresh}
            className="p-2 rounded-xl hover:bg-white/5 transition"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-auto">
          {/* Tous les menus rendus ici */}
          {menu === "pdg-dashboard" && (
            <AdminDashboardPDG orders={orders} products={products} users={users} addToast={addToast} />
          )}
          
          {menu === "products" && (
            // ... section produits (voir ci-dessus)
          )}

          {menu === "orders" && (
            // ... section commandes (voir ci-dessus)
          )}

          {menu === "settings" && (
            <AdminSettingsPDG users={users} addToast={addToast} />
          )}
        </div>
      </div>

      {/* Toasts */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
*/

// ============================================================================
// Notes de déploiement
// ============================================================================

/*
✅ CHECKLIST D'INTÉGRATION:

1. [ ] Importer tous les composants et services en haut
2. [ ] Mettre à jour MenuKey et MENUS
3. [ ] Ajouter menu === "pdg-dashboard" dans le rendu
4. [ ] Remplacer section produits avec AdminProductForm
5. [ ] Remplacer section commandes avec OrderActions
6. [ ] Remplacer section paramètres avec AdminSettingsPDG
7. [ ] Tester le typage TypeScript
8. [ ] Tester chaque section du dashboard
9. [ ] Vérifier localStorage pour pdg_stats
10. [ ] Exécuter migration DB (DATABASE_MIGRATION.sql)

📚 RESSOURCES:
- INTEGRATION_GUIDE.md - Guide complet
- DATABASE_MIGRATION.sql - Schéma BD
- DEPLOYMENT_CHECKLIST.md - Checklist de déploiement
*/
