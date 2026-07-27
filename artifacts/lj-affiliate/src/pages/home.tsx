import { useLocation } from "wouter";
import { useState, useEffect, useRef } from "react";
import {
  ArrowRight, User, Shield, ShoppingBag, X, Menu, Zap, Check, Star, TrendingUp,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

const getAdminPw = () => localStorage.getItem("admin_pw") || "adminneW";

export default function HomePage() {
  const [, navigate] = useLocation();
  const tapRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string>(localStorage.getItem("platform_logo_url") || "");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref) localStorage.setItem("affiliate_ref", ref);

    /* sync logo live when admin changes it in another tab */
    const onStorage = (e: StorageEvent) => {
      if (e.key === "platform_logo_url") setLogoUrl(e.newValue || "");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const adminAccess = () => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapRef.current += 1;
    if (tapRef.current >= 3) {
      tapRef.current = 0;
      const pw = window.prompt("Mot de passe PDG");
      if (pw === getAdminPw()) {
        localStorage.setItem("admin", "true");
        navigate("/admin");
      } else if (pw !== null) {
        alert("Accès refusé");
      }
      return;
    }
    tapTimerRef.current = setTimeout(() => { tapRef.current = 0; }, 1500);
  };

  const products = [
    { title: "Masterclass E-commerce", price: "49 000", old: "79 000", sales: 214, icon: "🛒" },
    { title: "Formation Facebook Ads", price: "29 000", old: "59 000", sales: 132, icon: "📱" },
    { title: "Pack Business Digital", price: "89 000", old: "129 000", sales: 89, icon: "💼" },
  ];

  const features = [
    { icon: "💰", title: "Commissions élevées", desc: "Jusqu'à 40% par vente réalisée" },
    { icon: "⚡", title: "Paiements rapides", desc: "Retirez vos gains sous 48h" },
    { icon: "📊", title: "Dashboard temps réel", desc: "Suivez vos ventes en direct" },
    { icon: "🎯", title: "Support dédié", desc: "Équipe disponible 24/7" },
    { icon: "🔒", title: "Plateforme sécurisée", desc: "Transactions cryptées SSL" },
    { icon: "🌍", title: "Afrique & diaspora", desc: "Paiement mobile money accepté" },
  ];

  return (
    <main className="relative z-10 min-h-screen">
      <div className="glow-bg" />

      {/* ===== HEADER ===== */}
      <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-8 pt-4 pb-2">
        <div
          className="glass max-w-7xl mx-auto h-[68px] rounded-2xl px-5 sm:px-8 flex items-center justify-between"
          style={{ backdropFilter: "blur(40px)" }}
        >
          {/* Logo — triple-tap for admin */}
          <button onClick={adminAccess} className="flex items-center gap-3 group">
            <div
              className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center transition-all group-hover:scale-110 shrink-0"
              style={{ background: logoUrl ? "transparent" : "#dc2626", boxShadow: "0 0 30px rgba(255,30,45,0.4)" }}
            >
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-full h-full object-cover rounded-xl" onError={() => setLogoUrl("")} />
              ) : (
                <Zap size={18} fill="white" color="white" />
              )}
            </div>
            <div className="text-left hidden sm:block">
              <div className="font-black text-[17px] leading-tight tracking-tight">
                LJ <span className="text-red-500">AFFILIATE</span>
              </div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-2 text-[14px]">
            <button
              onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
              className="px-4 py-2 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition"
            >
              Produits
            </button>
            <button
              onClick={() => document.getElementById("why")?.scrollIntoView({ behavior: "smooth" })}
              className="px-4 py-2 rounded-xl text-white/70 hover:text-white hover:bg-white/5 transition"
            >
              Avantages
            </button>

            {session ? (
              <button
                onClick={() => navigate("/dashboard")}
                className="btn-red flex items-center gap-2 h-[38px] px-5 ml-2 btn-pulse"
              >
                <TrendingUp size={15} />
                Mon Dashboard
              </button>
            ) : (
              <>
                <button
                  onClick={() => navigate("/login")}
                  className="btn-outline flex items-center gap-2 h-[38px] px-5"
                >
                  <User size={15} />
                  Connexion
                </button>
                <button
                  onClick={() => navigate("/register")}
                  className="btn-red flex items-center gap-2 h-[38px] px-5 ml-1"
                >
                  Devenir Affilié <ArrowRight size={14} />
                </button>
              </>
            )}
          </nav>

          {/* Mobile right — connexion + hamburger */}
          <div className="flex md:hidden items-center gap-2">
            {session ? (
              <button
                onClick={() => navigate("/dashboard")}
                className="btn-red text-[13px] px-4 h-[36px] flex items-center gap-1"
              >
                Dashboard
              </button>
            ) : (
              <button
                onClick={() => navigate("/login")}
                className="btn-outline text-[13px] px-4 h-[36px] flex items-center gap-1"
              >
                <User size={14} /> Connexion
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl hover:bg-white/5 transition"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div
            className="glass max-w-7xl mx-auto mt-2 rounded-2xl p-4 flex flex-col gap-2 fade-in"
            style={{ backdropFilter: "blur(40px)" }}
          >
            <button
              onClick={() => { document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); setMobileMenuOpen(false); }}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 transition text-white/80"
            >
              Produits
            </button>
            <button
              onClick={() => { document.getElementById("why")?.scrollIntoView({ behavior: "smooth" }); setMobileMenuOpen(false); }}
              className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/5 transition text-white/80"
            >
              Avantages
            </button>
            {!session && (
              <button
                onClick={() => navigate("/register")}
                className="btn-red w-full py-3 rounded-xl text-center"
              >
                Devenir Affilié →
              </button>
            )}
          </div>
        )}
      </header>

      {/* ===== HERO ===== */}
      <section className="pt-16 sm:pt-24 pb-20 sm:pb-32 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center slide-up">
          <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass text-red-400 mb-8 text-sm font-medium">
            <Star size={14} fill="currentColor" />
            La #1 des plateformes d'affiliation en Afrique
          </div>

          <h1 className="text-[42px] sm:text-[64px] md:text-[80px] font-black leading-[1.05] mb-6 tracking-tight">
            Transformez vos{" "}
            <span
              className="text-red-500"
              style={{ textShadow: "0 0 60px rgba(255,30,45,0.4)" }}
            >
              ventes digitales
            </span>
            <br />
            en{" "}
            <span
              className="gradient-text"
              style={{ textShadow: "0 0 80px rgba(255,30,45,0.3)" }}
            >
              revenus automatiques
            </span>
          </h1>

          <p className="text-white/50 text-lg sm:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Plateforme moderne de vente de produits digitaux premium et d'affiliation.
            Recevez des commissions sur chaque vente générée.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-3 mb-12">
            <button
              onClick={() => navigate("/register")}
              className="btn-red btn-pulse flex items-center justify-center gap-2 h-[52px] px-8 text-[16px] rounded-2xl"
            >
              Devenir Affilié <ArrowRight size={18} />
            </button>
            <button
              onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}
              className="btn-outline flex items-center justify-center gap-2 h-[52px] px-8 text-[16px] rounded-2xl"
            >
              Découvrir les Produits
            </button>
          </div>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-white/40 text-sm">
            <span className="flex items-center gap-1.5"><Check size={13} className="text-green-500" /> Paiement sécurisé</span>
            <span className="flex items-center gap-1.5"><Check size={13} className="text-green-500" /> Livraison instantanée</span>
            <span className="flex items-center gap-1.5"><Check size={13} className="text-green-500" /> Support 24/7</span>
            <span className="flex items-center gap-1.5"><Check size={13} className="text-green-500" /> Commission jusqu'à 40%</span>
          </div>
        </div>
      </section>

      {/* ===== PRODUITS ===== */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="text-center mb-12">
          <div className="badge badge-red mb-4">Catalogue</div>
          <h2 className="text-3xl sm:text-5xl font-black">
            Nos Produits <span className="text-red-500">Digitaux</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
          {products.map((p) => (
            <div key={p.title} className="glass rounded-[24px] overflow-hidden group fade-in">
              <div
                className="h-[200px] sm:h-[240px] flex flex-col items-center justify-center text-center p-6 relative overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, rgba(180,0,10,0.3) 0%, rgba(5,5,5,0.8) 100%)",
                }}
              >
                <div className="text-5xl mb-3 float-anim">{p.icon}</div>
                <p className="text-xl font-bold text-white/90">{p.title}</p>
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ background: "radial-gradient(circle at center, rgba(255,30,45,0.15), transparent 70%)" }}
                />
              </div>
              <div className="p-6">
                <div className="flex items-end gap-3 mb-1">
                  <div className="text-2xl font-black text-green-400">{p.price} FCFA</div>
                  <div className="text-white/30 line-through text-sm pb-1">{p.old} FCFA</div>
                </div>
                <div className="flex items-center gap-1 text-white/40 text-sm mb-5">
                  <ShoppingBag size={13} />
                  <span>{p.sales} ventes</span>
                </div>
                <div className="flex gap-3">
                  <button className="btn-outline flex-1 text-sm h-[40px]">Détails</button>
                  <button
                    onClick={() => navigate(`/checkout?product=${encodeURIComponent(p.title)}`)}
                    className="btn-red flex-1 text-sm h-[40px] flex items-center justify-center gap-1"
                  >
                    Acheter <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== WHY ===== */}
      <section id="why" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-28">
        <div className="text-center mb-12">
          <div className="badge badge-red mb-4">Avantages</div>
          <h2 className="text-3xl sm:text-5xl font-black">
            Pourquoi nous <span className="text-red-500">choisir</span> ?
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 stagger">
          {features.map((f) => (
            <div key={f.title} className="glass p-6 rounded-2xl group fade-in">
              <div className="text-3xl mb-3">{f.icon}</div>
              <div className="font-bold text-lg mb-1">{f.title}</div>
              <div className="text-white/40 text-sm">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CTA BAND ===== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-28">
        <div
          className="glass rounded-[28px] p-10 sm:p-14 text-center relative overflow-hidden"
          style={{ background: "linear-gradient(135deg, rgba(180,0,10,0.15), rgba(5,5,5,0.6))" }}
        >
          <div className="absolute inset-0 pointer-events-none"
            style={{ background: "radial-gradient(circle at 50% 0%, rgba(255,30,45,0.25), transparent 60%)" }} />
          <h2 className="text-3xl sm:text-5xl font-black mb-4 relative z-10">
            Prêt à générer vos <span className="text-red-500">premiers revenus</span> ?
          </h2>
          <p className="text-white/50 mb-8 text-lg relative z-10">
            Inscrivez-vous gratuitement et commencez à vendre dès aujourd'hui.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center relative z-10">
            <button
              onClick={() => navigate("/register")}
              className="btn-red btn-pulse h-[52px] px-10 text-[16px] rounded-2xl flex items-center justify-center gap-2"
            >
              Commencer maintenant <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-white/5 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="font-black text-xl mb-3">LJ <span className="text-red-500">AFFILIATE</span></div>
            <p className="text-white/30 text-sm leading-relaxed">
              Plateforme d'affiliation et de vente de produits digitaux premium.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4 uppercase text-xs tracking-wider">Navigation</h4>
            <div className="space-y-2">
              <p><a href="/" className="text-white/40 hover:text-white text-sm transition">Accueil</a></p>
              <p><a href="#products" className="text-white/40 hover:text-white text-sm transition" onClick={(e) => { e.preventDefault(); document.getElementById("products")?.scrollIntoView({ behavior: "smooth" }); }}>Produits</a></p>
              <p><a href="/register" className="text-white/40 hover:text-white text-sm transition" onClick={(e) => { e.preventDefault(); navigate("/register"); }}>Devenir Affilié</a></p>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4 uppercase text-xs tracking-wider">Compte</h4>
            <div className="space-y-2">
              <p><a href="/login" className="text-white/40 hover:text-white text-sm transition" onClick={(e) => { e.preventDefault(); navigate("/login"); }}>Connexion</a></p>
              <p><a href="/register" className="text-white/40 hover:text-white text-sm transition" onClick={(e) => { e.preventDefault(); navigate("/register"); }}>Inscription</a></p>
              <p><a href="/dashboard" className="text-white/40 hover:text-white text-sm transition" onClick={(e) => { e.preventDefault(); navigate("/dashboard"); }}>Dashboard</a></p>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4 uppercase text-xs tracking-wider">Fondateurs</h4>
            <div className="space-y-4">
              {[{ name: "Florent AKAKPO", role: "Fondateur" }, { name: "Justin OCLOO", role: "Co-fondateur" }].map((f) => (
                <div key={f.name} className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-red-600/20 rounded-full flex items-center justify-center shrink-0">
                    <User size={16} className="text-red-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{f.name}</p>
                    <p className="text-white/30 text-xs">{f.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-white/5 mt-10 pt-8 text-center text-white/20 text-xs">
          © 2026 LJ AFFILIATE — Tous droits réservés · Fondé par Florent AKAKPO & Justin OCLOO
        </div>
      </footer>
    </main>
  );
}
