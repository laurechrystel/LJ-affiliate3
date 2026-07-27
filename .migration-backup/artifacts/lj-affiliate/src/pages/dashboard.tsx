import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { useLocation } from "wouter";
import {
  LayoutDashboard, TrendingUp, Package, Bell, Copy, Check, LogOut,
  ArrowLeft, ExternalLink, RefreshCw, ShoppingBag, Users, Wallet, Zap,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";

type Tab = "overview" | "sales" | "products" | "notifications";
interface Toast { id: number; msg: string; type: "success" | "error" | "info"; }

/* ─── build last-7-days chart data from orders array ─── */
function buildWeekData(orders: any[]) {
  const days: { label: string; date: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({
      label: d.toLocaleDateString("fr", { weekday: "short" }),
      date: d.toISOString().slice(0, 10),
    });
  }
  return days.map(({ label, date }) => ({
    name: label,
    commandes: orders.filter((o) => o.created_at?.slice(0, 10) === date).length,
    payées: orders.filter((o) => o.created_at?.slice(0, 10) === date && o.status === "paid").length,
  }));
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass px-4 py-3 rounded-xl text-xs">
      <p className="font-semibold mb-1 text-white/70">{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const [profile, setProfile] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [tab, setTab] = useState<Tab>("overview");
  const [copied, setCopied] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>("default");
  const toastCounter = useRef(0);

  const addToast = useCallback((msg: string, type: Toast["type"] = "success") => {
    const id = ++toastCounter.current;
    setToasts((t) => [...t, { id, msg, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate("/login"); return; }
    const [{ data: p }, { data: pr }, { data: o }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("products").select("*").eq("active", true),
      supabase.from("orders").select("*").eq("affiliate_code", user.id).order("created_at", { ascending: false }),
    ]);
    setProfile(p);
    setProducts(pr || []);
    setOrders(o || []);
  }, [navigate]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const channel = supabase
      .channel("orders-live")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "orders" }, () => {
        addToast("🛒 Nouvelle commande reçue !", "success");
        if (Notification.permission === "granted") new Notification("LJ Affiliate", { body: "Nouvelle commande reçue !", icon: "/favicon.svg" });
        load();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [load, addToast]);

  useEffect(() => {
    if ("Notification" in window) setNotifPermission(Notification.permission);
  }, []);

  const requestNotifPermission = async () => {
    if (!("Notification" in window)) return;
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") addToast("✅ Notifications activées !", "success");
    else addToast("Notifications refusées.", "error");
  };

  const copyLink = async () => {
    if (!profile?.affiliate_code) return;
    const link = `${window.location.origin}/ref/${profile.affiliate_code}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      addToast("✅ Lien affilié copié !", "success");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      addToast("Erreur lors de la copie.", "error");
    }
  };

  const signOut = async () => { await supabase.auth.signOut(); navigate("/"); };

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
    addToast("Données actualisées.", "info");
  };

  const greeting = (name: string) => {
    const h = new Date().getHours();
    if (h < 12) return `Bonjour, ${name} ☀️`;
    if (h < 18) return `Bon après-midi, ${name} 👋`;
    return `Bonsoir, ${name} 🌙`;
  };

  const affiliateLink = profile ? `${window.location.origin}/ref/${profile.affiliate_code}` : "";
  const weekData = buildWeekData(orders);

  const stats = [
    { label: "Revenus total", value: `${profile?.total_revenue || 0} FCFA`, icon: <Wallet size={18} />, color: "text-green-400", bg: "bg-green-400/10" },
    { label: "Commandes", value: profile?.total_orders || 0, icon: <ShoppingBag size={18} />, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Produits vendus", value: profile?.total_sales || 0, icon: <Package size={18} />, color: "text-purple-400", bg: "bg-purple-400/10" },
    { label: "Clients", value: profile?.total_clients || 0, icon: <Users size={18} />, color: "text-orange-400", bg: "bg-orange-400/10" },
    { label: "Commission", value: `${profile?.commission_rate || 20}%`, icon: <TrendingUp size={18} />, color: "text-red-400", bg: "bg-red-400/10" },
    { label: "Statut compte", value: "Actif ✓", icon: <Zap size={18} />, color: "text-emerald-400", bg: "bg-emerald-400/10" },
  ];

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "overview", label: "Vue d'ensemble", icon: <LayoutDashboard size={15} /> },
    { key: "sales", label: "Ventes & Commissions", icon: <TrendingUp size={15} /> },
    { key: "products", label: "Produits", icon: <Package size={15} /> },
    { key: "notifications", label: "Notifications", icon: <Bell size={15} /> },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <div className="fixed inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 50% at 50% 0%, rgba(255,30,45,0.13), transparent 60%)" }} />

      {/* TOAST STACK */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.type === "error" ? "toast-error" : t.type === "success" ? "toast-success" : ""}`}>
            <span className="text-sm font-medium text-white">{t.msg}</span>
          </div>
        ))}
      </div>

      {/* TOPBAR */}
      <div className="sticky top-0 z-30 px-4 sm:px-6 lg:px-8 pt-4 pb-3 backdrop-blur-xl border-b border-white/[0.05]"
        style={{ background: "rgba(5,5,5,0.85)" }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="p-2 rounded-xl hover:bg-white/5 transition text-white/40 hover:text-white">
              <ArrowLeft size={18} />
            </button>
            <div className="w-8 h-8 rounded-xl bg-red-600 flex items-center justify-center" style={{ boxShadow: "0 0 20px rgba(255,30,45,0.4)" }}>
              <Zap size={14} fill="white" color="white" />
            </div>
            <span className="font-black text-[15px] hidden sm:block">LJ <span className="text-red-500">AFFILIATE</span></span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={refresh} className="p-2 rounded-xl hover:bg-white/5 transition text-white/40 hover:text-white" title="Actualiser">
              <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            </button>
            {notifPermission !== "granted" && (
              <button onClick={requestNotifPermission} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 transition text-xs text-white/60 hover:text-white">
                <Bell size={13} />
                <span className="hidden sm:block">Activer notifs</span>
              </button>
            )}
            <button onClick={signOut} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-red-500/10 hover:text-red-400 transition text-xs text-white/60">
              <LogOut size={13} />
              <span className="hidden sm:block">Déconnexion</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* HERO HEADER */}
        <div className="glass rounded-[22px] p-5 sm:p-7 mb-6 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(circle at 100% 50%, rgba(255,30,45,0.08), transparent 60%)" }} />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-2xl font-bold shrink-0">
                {profile?.username?.[0]?.toUpperCase() || "A"}
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold">{profile ? greeting(profile.username) : "Chargement..."}</h1>
                <p className="text-white/40 text-sm mt-0.5">Dashboard affilié premium</p>
                {profile?.affiliate_code && <span className="badge badge-red mt-1">Code: {profile.affiliate_code}</span>}
              </div>
            </div>

            {/* Affiliate link box */}
            <div className="flex flex-col gap-2 min-w-0 sm:max-w-sm w-full sm:w-auto">
              <p className="text-xs text-white/40 uppercase tracking-wider">Mon lien affilié</p>
              <div className="flex items-center gap-2 bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2">
                <ExternalLink size={13} className="text-red-400 shrink-0" />
                <span className="text-xs text-white/50 truncate flex-1 font-mono">{affiliateLink || "—"}</span>
                <button
                  onClick={copyLink}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${copied ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-600 hover:bg-red-500 text-white"}`}
                >
                  {copied ? <><Check size={12} /> Copié</> : <><Copy size={12} /> Copier</>}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-1 sm:gap-2 mb-6 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition ${tab === t.key ? "bg-red-600 text-white shadow-lg shadow-red-600/20" : "text-white/40 hover:text-white hover:bg-white/5"}`}
            >
              {t.icon}
              <span className="hidden sm:inline">{t.label}</span>
              <span className="sm:hidden">{t.key === "overview" ? "Stats" : t.key === "sales" ? "Ventes" : t.key === "products" ? "Produits" : "Notifs"}</span>
            </button>
          ))}
        </div>

        {/* ─── OVERVIEW ─── */}
        {tab === "overview" && (
          <div className="fade-in space-y-6">
            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 stagger">
              {stats.map((s) => (
                <div key={s.label} className="glass rounded-[18px] p-5 hover:scale-[1.02] transition">
                  <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center ${s.color} mb-3`}>{s.icon}</div>
                  <p className="text-white/40 text-xs mb-1">{s.label}</p>
                  <p className={`text-xl sm:text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Weekly chart */}
            <div className="glass rounded-[22px] p-5 sm:p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-bold text-base">Activité — 7 derniers jours</h3>
                  <p className="text-white/30 text-xs mt-0.5">Commandes reçues via votre lien</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-white/40">
                  <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded bg-red-500 inline-block" /> Commandes</span>
                  <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 rounded bg-green-500 inline-block" /> Payées</span>
                </div>
              </div>
              <div style={{ height: 200 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weekData} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradRed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff1e2d" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#ff1e2d" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "rgba(255,255,255,0.35)", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "rgba(255,255,255,0.25)", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: "rgba(255,30,45,0.2)", strokeWidth: 1 }} />
                    <Area type="monotone" dataKey="commandes" stroke="#ff1e2d" strokeWidth={2} fill="url(#gradRed)" dot={false} activeDot={{ r: 4, fill: "#ff1e2d", stroke: "#050505", strokeWidth: 2 }} />
                    <Area type="monotone" dataKey="payées" stroke="#22c55e" strokeWidth={2} fill="url(#gradGreen)" dot={false} activeDot={{ r: 4, fill: "#22c55e", stroke: "#050505", strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ─── SALES ─── */}
        {tab === "sales" && (
          <div className="space-y-4 fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="glass rounded-[18px] p-5">
                <p className="text-white/40 text-xs mb-1">Ventes perso.</p>
                <p className="text-2xl font-bold text-blue-400">{profile?.total_sales || 0}</p>
              </div>
              <div className="glass rounded-[18px] p-5">
                <p className="text-white/40 text-xs mb-1">Commissions générées</p>
                <p className="text-2xl font-bold text-purple-400">{profile?.total_commission || 0} FCFA</p>
              </div>
              <div className="glass rounded-[18px] p-5">
                <p className="text-white/40 text-xs mb-1">Revenus affilié</p>
                <p className="text-2xl font-bold text-green-400">{profile?.total_revenue || 0} FCFA</p>
              </div>
            </div>
            <h3 className="text-white/60 text-sm uppercase tracking-wider mb-3">Historique commandes</h3>
            {orders.length === 0 ? (
              <div className="glass rounded-2xl p-10 text-center text-white/20">
                <ShoppingBag size={36} className="mx-auto mb-3 opacity-30" />
                <p>Aucune commande pour l'instant</p>
              </div>
            ) : (
              <div className="space-y-2">
                {orders.map((o: any) => (
                  <div key={o.id} className="glass rounded-xl p-4 flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{o.product_name || "Produit"}</p>
                      <p className="text-white/30 text-xs mt-0.5">{o.email} · {o.country}</p>
                    </div>
                    <span className={`badge shrink-0 ${o.status === "pending" ? "badge-yellow" : o.status === "paid" ? "badge-green" : "badge-red"}`}>{o.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─── PRODUCTS ─── */}
        {tab === "products" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 fade-in">
            {products.map((p: any) => (
              <div key={p.id} className="glass rounded-[20px] overflow-hidden group">
                {p.image_url ? (
                  <div className="h-[140px] overflow-hidden">
                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </div>
                ) : (
                  <div className="h-[120px] flex items-center justify-center" style={{ background: "linear-gradient(135deg, rgba(180,0,10,0.2), rgba(5,5,5,0.8))" }}>
                    <Package size={36} className="text-red-500/40" />
                  </div>
                )}
                <div className="p-5">
                  <h3 className="font-bold text-base mb-1">{p.name}</h3>
                  <p className="text-white/30 text-sm mb-3 line-clamp-2">{p.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-red-400 font-bold">{p.price} FCFA</span>
                    <button onClick={() => navigate(`/checkout?product=${encodeURIComponent(p.name)}`)} className="btn-red text-xs px-3 py-1.5 h-auto rounded-lg">
                      Vendre →
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {products.length === 0 && (
              <div className="col-span-full glass rounded-2xl p-10 text-center text-white/20">
                <Package size={36} className="mx-auto mb-3 opacity-30" />
                <p>Aucun produit actif</p>
              </div>
            )}
          </div>
        )}

        {/* ─── NOTIFICATIONS ─── */}
        {tab === "notifications" && (
          <div className="space-y-3 fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Centre de notifications</h3>
              {notifPermission !== "granted" ? (
                <button onClick={requestNotifPermission} className="btn-red text-xs px-4 py-2 h-auto rounded-xl flex items-center gap-1.5">
                  <Bell size={13} /> Activer les push
                </button>
              ) : (
                <span className="badge badge-green flex items-center gap-1"><Check size={11} /> Push activés</span>
              )}
            </div>
            {orders.slice(0, 10).map((o: any) => (
              <div key={o.id} className="glass rounded-xl p-4 flex items-start gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${o.status === "paid" ? "bg-green-500/20" : "bg-yellow-500/20"}`}>
                  {o.status === "paid" ? <Check size={14} className="text-green-400" /> : <ShoppingBag size={14} className="text-yellow-400" />}
                </div>
                <div>
                  <p className="text-sm font-medium">{o.status === "paid" ? "Paiement confirmé" : "Nouvelle commande reçue"}</p>
                  <p className="text-white/30 text-xs mt-0.5">{o.product_name} · {o.email}</p>
                </div>
                <span className={`badge ml-auto shrink-0 ${o.status === "paid" ? "badge-green" : "badge-yellow"}`}>{o.status}</span>
              </div>
            ))}
            {orders.length === 0 && (
              <div className="glass rounded-2xl p-10 text-center text-white/20">
                <Bell size={36} className="mx-auto mb-3 opacity-30" />
                <p>Aucune notification pour l'instant</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
