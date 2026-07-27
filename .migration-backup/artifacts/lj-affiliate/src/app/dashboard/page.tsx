"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Tab =
  | "overview"
  | "sales"
  | "products"
  | "notifications";

export default function DashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [tab, setTab] = useState<Tab>("overview");

  useEffect(() => {
    init();
  }, []);

  async function init() {
    const user = await supabase.auth.getUser();
    if (!user.data.user) return;

    const { data: p } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.data.user.id)
      .single();

    const { data: pr } = await supabase
      .from("products")
      .select("*");

    setProfile(p);
    setProducts(pr || []);
  }

  function greeting(name: string) {
    const h = new Date().getHours();

    if (h < 12) return `Bonjour ${name}`;
    if (h < 18) return `Bon après-midi ${name}`;
    if (h < 23) return `Bonsoir ${name}`;
    return `Bonne nuit ${name}`;
  }

  const copyLink = async () => {
    const link = `${window.location.origin}/?ref=${profile.affiliate_code}`;
    await navigator.clipboard.writeText(link);
  };

  return (
    <div className="min-h-screen bg-black text-white relative">

      {/* GLOW BACKGROUND PREMIUM */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(255,0,0,0.18),transparent_60%)] pointer-events-none" />

      {/* HEADER PREMIUM */}
      <div className="px-8 pt-10">
        <div className="glass rounded-3xl p-6 flex justify-between items-center">

          <div className="flex items-center gap-4">

            <img
              src={profile?.avatar_url || "/avatar.png"}
              className="w-16 h-16 rounded-full border border-red-500/40 object-cover"
            />

            <div>
              <h1 className="text-3xl font-semibold">
                {profile ? greeting(profile.username) : "Chargement..."}
              </h1>

              <p className="text-gray-500 text-sm mt-1">
                Dashboard affilié premium
              </p>
            </div>

          </div>

          <button
            onClick={copyLink}
            className="bg-red-600 px-4 py-2 rounded-xl hover:bg-red-700 transition"
          >
            Copier lien affilié
          </button>

        </div>
      </div>

      {/* NAVIGATION PREMIUM */}
      <div className="px-8 mt-6 flex gap-3 flex-wrap">

        <TabBtn active={tab === "overview"} onClick={() => setTab("overview")}>
          Vue d’ensemble
        </TabBtn>

        <TabBtn active={tab === "sales"} onClick={() => setTab("sales")}>
          Ventes & Commissions
        </TabBtn>

        <TabBtn active={tab === "products"} onClick={() => setTab("products")}>
          Produits
        </TabBtn>

        <TabBtn active={tab === "notifications"} onClick={() => setTab("notifications")}>
          Notifications
        </TabBtn>

      </div>

      {/* CONTENT */}
      <div className="px-8 mt-8 pb-24">

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="grid md:grid-cols-3 gap-5">

            <Card title="Revenus total" value={`${profile?.total_revenue || 0} FCFA`} />
            <Card title="Commandes" value={profile?.total_orders || 0} />
            <Card title="Produits vendus" value={profile?.total_sales || 0} />

            <Card title="Clients" value={profile?.total_clients || 0} />
            <Card title="Commission actuelle" value={`${profile?.commission_rate || 20}%`} />
            <Card title="Statut compte" value="Actif" />

          </div>
        )}

        {/* SALES */}
        {tab === "sales" && (
          <div className="grid md:grid-cols-3 gap-5">

            <Card title="Ventes personnelles" value={profile?.total_sales || 0} />
            <Card title="Commissions générées" value={`${profile?.total_commission || 0} FCFA`} />
            <Card title="Revenus affilié" value={`${profile?.total_revenue || 0} FCFA`} />

          </div>
        )}

        {/* PRODUCTS */}
        {tab === "products" && (
          <div className="grid md:grid-cols-3 gap-5">

            {products.map((p) => (
              <div
                key={p.id}
                className="glass rounded-3xl p-5 hover:scale-[1.02] transition"
              >
                <h2 className="text-lg font-medium">{p.name}</h2>

                <p className="text-gray-500 text-sm mt-2">
                  {p.description}
                </p>

                <div className="text-red-500 mt-4 font-semibold">
                  {p.price} FCFA
                </div>
              </div>
            ))}

          </div>
        )}

        {/* NOTIFICATIONS */}
        {tab === "notifications" && (
          <div className="space-y-4">

            <Notif title="Nouvelle vente enregistrée" />
            <Notif title="Paiement validé" />
            <Notif title="Paiement refusé" />

          </div>
        )}

      </div>

    </div>
  );
}

/* CARD PREMIUM */
function Card({ title, value }: any) {
  return (
    <div className="glass rounded-3xl p-6 hover:scale-[1.02] transition border border-white/5">
      <p className="text-gray-500 text-sm">{title}</p>
      <h2 className="text-2xl font-semibold mt-2">{value}</h2>
    </div>
  );
}

/* NOTIF */
function Notif({ title }: any) {
  return (
    <div className="glass rounded-2xl p-5 border border-white/5">
      {title}
    </div>
  );
}

/* TAB BUTTON PREMIUM */
function TabBtn({ active, children, onClick }: any) {
  return (
    <button
      onClick={onClick}
      className={`
        px-5 py-2 rounded-xl transition font-medium

        ${
          active
            ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
            : "text-gray-400 hover:text-white hover:bg-white/5"
        }
      `}
    >
      {children}
    </button>
  );
}