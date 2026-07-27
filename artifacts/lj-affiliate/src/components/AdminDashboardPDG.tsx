import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  TrendingUp,
  Wallet,
  Users,
  Package,
  ShoppingCart,
  Edit3,
  Save,
  X,
} from "lucide-react";

interface DashboardStats {
  total_revenue: number;
  total_sales: number;
  total_affiliates: number;
  total_products: number;
}

export default function AdminDashboardPDG({
  orders,
  products,
  users,
  addToast,
}: any) {
  // 🔴 STATS GÉRABLES PAR LE PDG
  const [stats, setStats] = useState<DashboardStats>({
    total_revenue: 0,
    total_sales: 0,
    total_affiliates: 0,
    total_products: 0,
  });

  const [editStats, setEditStats] = useState(false);
  const [editForm, setEditForm] = useState<DashboardStats>(stats);
  const [loading, setLoading] = useState(false);

  /* ─── Load stats from localStorage ─── */
  useEffect(() => {
    const savedStats = localStorage.getItem("pdg_stats");
    if (savedStats) {
      setStats(JSON.parse(savedStats));
      setEditForm(JSON.parse(savedStats));
    } else {
      // Initialize with current data
      const calculated = {
        total_revenue: orders
          .filter((o: any) => o.status === "paid")
          .reduce((s: number, o: any) => s + Number(o.amount || 0), 0),
        total_sales: orders.filter((o: any) => o.status === "paid").length,
        total_affiliates: users.length,
        total_products: products.filter((p: any) => p.active).length,
      };
      setStats(calculated);
      setEditForm(calculated);
      localStorage.setItem("pdg_stats", JSON.stringify(calculated));
    }
  }, []);

  /* ─── Save stats ─── */
  async function saveStats() {
    setLoading(true);
    try {
      localStorage.setItem("pdg_stats", JSON.stringify(editForm));
      setStats(editForm);
      addToast("Statistiques mises à jour ✓", "success");
      setEditStats(false);
    } catch (error) {
      addToast("Erreur lors de la sauvegarde", "error");
    } finally {
      setLoading(false);
    }
  }

  /* ─── Auto-increment on order paid ─── */
  useEffect(() => {
    const paidOrders = orders.filter((o: any) => o.status === "paid");
    if (paidOrders.length > stats.total_sales) {
      const newStats = {
        ...stats,
        total_sales: paidOrders.length,
        total_revenue: paidOrders.reduce(
          (s: number, o: any) => s + Number(o.amount || 0),
          0
        ),
      };
      setStats(newStats);
      setEditForm(newStats);
      localStorage.setItem("pdg_stats", JSON.stringify(newStats));
    }
  }, [orders]);

  const formatNumber = (num: number) =>
    new Intl.NumberFormat("fr-FR").format(num);

  return (
    <div className="fade-in">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Tableau de bord PDG</h1>
          <p className="text-white/30 text-sm mt-1">
            Gestion des revenus et des statistiques
          </p>
        </div>
        <button
          onClick={() => {
            if (editStats) saveStats();
            else {
              setEditStats(true);
              setEditForm(stats);
            }
          }}
          disabled={loading}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition ${
            editStats
              ? "btn-red"
              : "bg-white/5 hover:bg-white/10 text-white/70 hover:text-white"
          }`}
        >
          {editStats ? (
            <>
              <Save size={15} /> {loading ? "Sauvegarde..." : "Enregistrer"}
            </>
          ) : (
            <>
              <Edit3 size={15} /> Modifier
            </>
          )}
        </button>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Total Revenue */}
        <div className="glass rounded-[18px] p-6 group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-green-400/10 flex items-center justify-center text-green-400">
              <Wallet size={18} />
            </div>
            {editStats && (
              <span className="text-xs text-white/30">Éditable</span>
            )}
          </div>
          <p className="text-white/40 text-xs mb-1 uppercase tracking-wider">
            Revenus totaux
          </p>
          {editStats ? (
            <input
              type="number"
              className="input mb-0 text-lg font-bold bg-white/5"
              value={editForm.total_revenue}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  total_revenue: Number(e.target.value),
                })
              }
            />
          ) : (
            <p className="text-3xl font-bold text-green-400">
              {formatNumber(stats.total_revenue)}
            </p>
          )}
          <p className="text-white/20 text-xs mt-2">FCFA</p>
        </div>

        {/* Total Sales */}
        <div className="glass rounded-[18px] p-6 group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-400/10 flex items-center justify-center text-blue-400">
              <ShoppingCart size={18} />
            </div>
            {editStats && (
              <span className="text-xs text-white/30">Éditable</span>
            )}
          </div>
          <p className="text-white/40 text-xs mb-1 uppercase tracking-wider">
            Nombre de ventes
          </p>
          {editStats ? (
            <input
              type="number"
              className="input mb-0 text-lg font-bold bg-white/5"
              value={editForm.total_sales}
              onChange={(e) =>
                setEditForm({ ...editForm, total_sales: Number(e.target.value) })
              }
            />
          ) : (
            <p className="text-3xl font-bold text-blue-400">
              {formatNumber(stats.total_sales)}
            </p>
          )}
          <p className="text-white/20 text-xs mt-2">commandes payées</p>
        </div>

        {/* Total Affiliates */}
        <div className="glass rounded-[18px] p-6 group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-purple-400/10 flex items-center justify-center text-purple-400">
              <Users size={18} />
            </div>
            {editStats && (
              <span className="text-xs text-white/30">Éditable</span>
            )}
          </div>
          <p className="text-white/40 text-xs mb-1 uppercase tracking-wider">
            Affiliés actifs
          </p>
          {editStats ? (
            <input
              type="number"
              className="input mb-0 text-lg font-bold bg-white/5"
              value={editForm.total_affiliates}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  total_affiliates: Number(e.target.value),
                })
              }
            />
          ) : (
            <p className="text-3xl font-bold text-purple-400">
              {formatNumber(stats.total_affiliates)}
            </p>
          )}
          <p className="text-white/20 text-xs mt-2">utilisateurs</p>
        </div>

        {/* Total Products */}
        <div className="glass rounded-[18px] p-6 group relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-orange-400/10 flex items-center justify-center text-orange-400">
              <Package size={18} />
            </div>
            {editStats && (
              <span className="text-xs text-white/30">Éditable</span>
            )}
          </div>
          <p className="text-white/40 text-xs mb-1 uppercase tracking-wider">
            Produits actifs
          </p>
          {editStats ? (
            <input
              type="number"
              className="input mb-0 text-lg font-bold bg-white/5"
              value={editForm.total_products}
              onChange={(e) =>
                setEditForm({
                  ...editForm,
                  total_products: Number(e.target.value),
                })
              }
            />
          ) : (
            <p className="text-3xl font-bold text-orange-400">
              {formatNumber(stats.total_products)}
            </p>
          )}
          <p className="text-white/20 text-xs mt-2">en ligne</p>
        </div>
      </div>

      {/* RECENT SALES */}
      <div>
        <h3 className="text-white/50 text-xs uppercase tracking-wider mb-3">
          Dernières ventes
        </h3>
        <div className="space-y-2">
          {orders
            .filter((o: any) => o.status === "paid")
            .slice(0, 5)
            .map((o: any) => (
              <div
                key={o.id}
                className="glass rounded-xl p-4 flex items-center gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-red-600/20 flex items-center justify-center shrink-0">
                  <TrendingUp size={14} className="text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{o.product_name || "—"}</p>
                  <p className="text-white/30 text-xs">
                    {o.first_name} {o.last_name}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-green-400 text-sm">
                    +{formatNumber(Number(o.amount || 0))} FCFA
                  </p>
                  <p className="text-white/30 text-xs">
                    {new Date(o.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
              </div>
            ))}
          {orders.filter((o: any) => o.status === "paid").length === 0 && (
            <div className="glass rounded-xl p-8 text-center text-white/20">
              <p>Aucune vente enregistrée</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
