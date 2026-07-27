"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

import {
  LayoutDashboard,
  Users,
  Package,
  ShoppingCart,
  Lock,
  Wallet,
  Bell,
  CreditCard,
  Settings,
} from "lucide-react";

export default function AdminPage() {
  const [menu, setMenu] = useState("dashboard");

  const [users, setUsers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    console.log("DEBUT CHARGEMENT ADMIN");

    const { data: sessionData, error: sessionError } =
      await supabase.auth.getSession();

    console.log("SESSION :", sessionData);
    console.log("SESSION ERROR :", sessionError);

    const { data: u, error: uError } = await supabase

      .from("profiles")

      .select("*");

    console.log("PROFILES :", u);
    console.log("PROFILE ERROR :", uError);

    const { data: p, error: pError } = await supabase

      .from("products")

      .select("*");

    console.log("PRODUCTS :", p);
    console.log("PRODUCT ERROR :", pError);

    const { data: o, error: oError } = await supabase

      .from("orders")

      .select("*");

    console.log("ORDERS :", o);
    console.log("ORDERS ERROR :", oError);

    setUsers(u || []);

    setProducts(p || []);

    setOrders(o || []);
  }

  async function deleteUser(id: string) {
    await supabase

      .from("profiles")

      .delete()

      .eq("id", id);

    load();
  }

  async function resetPassword(id: string) {
    const password = prompt("Nouveau mot de passe");

    if (!password) return;

    await fetch("/api/admin/reset-password", {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        userId: id,

        password,
      }),
    });

    alert("Mot de passe modifié");
  }

  return (
    <div
      className="
min-h-screen
bg-black
text-white
flex
"
    >
      <aside
        className="
w-72
border-r
border-red-500/20
p-6
"
      >
        <h1
          className="
text-3xl
font-black
mb-10
"
        >
          LJ
          <span className="text-red-500">AFFILIATE</span>
        </h1>

        <Menu
          icon={<LayoutDashboard />}
          text="Dashboard"
          click={() => setMenu("dashboard")}
        />

        <Menu icon={<Users />} text="Affiliés" click={() => setMenu("users")} />

        <Menu
          icon={<Package />}
          text="Produits"
          click={() => setMenu("products")}
        />

        <Menu
          icon={<ShoppingCart />}
          text="Commandes"
          click={() => setMenu("orders")}
        />

        <Menu
          icon={<Wallet />}
          text="Revenus"
          click={() => setMenu("revenus")}
        />

        <Menu
          icon={<Bell />}
          text="Notifications"
          click={() => setMenu("notifications")}
        />

        <Menu
          icon={<CreditCard />}
          text="Paiements"
          click={() => setMenu("payments")}
        />

        <Menu
          icon={<Settings />}
          text="Paramètres"
          click={() => setMenu("settings")}
        />
      </aside>

      <main
        className="
flex-1
p-10
"
      >
        {menu === "dashboard" && (
          <>
            <h1 className="text-4xl font-bold mb-8">Dashboard</h1>

            <div
              className="
grid
grid-cols-3
gap-5
"
            >
              <Card title="Affiliés" value={users.length} />

              <Card title="Produits" value={products.length} />

              <Card title="Commandes" value={orders.length} />
            </div>
          </>
        )}

        {menu === "users" && (
          <>
            <h1
              className="
text-3xl
mb-8
"
            >
              Gestion Affiliés
            </h1>

            {users.length === 0 && (
              <p className="text-gray-400">Aucun affilié trouvé</p>
            )}

            {users.map((u) => (
              <div
                key={u.id}
                className="
bg-white/5
p-6
rounded-xl
mb-4
"
              >
                <h2 className="text-xl font-bold">{u.username}</h2>

                <p>Email :{u.email}</p>

                <p>
                  Code affilié :
                  <span className="text-red-400">{u.affiliate_code}</span>
                </p>

                <p>Commission :{u.commission_rate || 20}%</p>

                <button
                  onClick={() => resetPassword(u.id)}
                  className="
text-red-400
mt-4
flex
gap-2
"
                >
                  <Lock size={18} />
                  Reset mot de passe
                </button>

                <button
                  onClick={() => deleteUser(u.id)}
                  className="
ml-5
text-red-500
"
                >
                  Supprimer
                </button>
              </div>
            ))}
          </>
        )}

        {menu === "products" && (
          <h1 className="text-3xl">Produits :{products.length}</h1>
        )}

        {menu === "orders" && (
          <h1 className="text-3xl">Commandes :{orders.length}</h1>
        )}
      </main>
    </div>
  );
}

function Menu({ icon, text, click }: any) {
  return (
    <button
      onClick={click}
      className="
w-full
flex
gap-3
items-center
p-4
rounded-xl
hover:bg-red-500/10
"
    >
      {icon}

      {text}
    </button>
  );
}

function Card({ title, value }: any) {
  return (
    <div
      className="
bg-white/5
p-6
rounded-xl
border
border-white/10
"
    >
      <p>{title}</p>

      <h2
        className="
text-3xl
font-bold
"
      >
        {value}
      </h2>
    </div>
  );
}
