import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLocation } from "wouter";
import { ArrowLeft, Eye, EyeOff, Zap, Check } from "lucide-react";

export default function RegisterPage() {
  const [, navigate] = useLocation();
  const [mode, setMode] = useState<"register" | "login">("register");
  const [pseudo, setPseudo] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const register = async () => {
    if (!pseudo || !email || !password) { setError("Remplissez tous les champs."); return; }
    setLoading(true);
    setError("");
    const { data, error: err } = await supabase.auth.signUp({ email, password });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        username: pseudo,
        email,
        affiliate_code: "LJ" + Math.floor(Math.random() * 999999),
      });
      navigate("/dashboard");
    }
    setLoading(false);
  };

  const login = async () => {
    if (!email || !password) { setError("Remplissez tous les champs."); return; }
    setLoading(true);
    setError("");
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    navigate("/dashboard");
  };

  const perks = ["Commissions jusqu'à 40%", "Paiement sous 48h", "Dashboard temps réel"];

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 py-10 relative">
      <div className="glow-bg" />

      {/* Back button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 flex items-center gap-2 text-white/40 hover:text-white transition group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition" />
        <span className="text-sm">Retour</span>
      </button>

      <div className="w-full max-w-[420px] slide-up relative z-10">
        {/* Logo */}
        <div className="text-center mb-7">
          <button onClick={() => navigate("/")} className="inline-flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center"
              style={{ boxShadow: "0 0 40px rgba(255,30,45,0.4)" }}
            >
              <Zap size={20} fill="white" color="white" />
            </div>
            <div className="font-black text-xl">LJ <span className="text-red-500">AFFILIATE</span></div>
          </button>
          <h1 className="text-2xl font-bold mt-5 mb-1">
            {mode === "register" ? "Rejoignez l'élite 🚀" : "Bon retour 👋"}
          </h1>
          <p className="text-white/40 text-sm">
            {mode === "register" ? "Créez votre compte affilié gratuitement" : "Connectez-vous à votre espace"}
          </p>
        </div>

        {/* Perks — only on register */}
        {mode === "register" && (
          <div className="flex flex-wrap gap-2 justify-center mb-5">
            {perks.map((p) => (
              <span key={p} className="badge badge-green flex items-center gap-1">
                <Check size={11} />
                {p}
              </span>
            ))}
          </div>
        )}

        <div className="glass p-7 rounded-[24px]">
          {/* Tabs */}
          <div className="flex gap-2 mb-6 p-1 rounded-xl bg-white/[0.03] border border-white/5">
            {(["register", "login"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(""); }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition ${
                  mode === m
                    ? "bg-red-600 text-white shadow-lg"
                    : "text-white/40 hover:text-white"
                }`}
              >
                {m === "register" ? "Créer compte" : "Connexion"}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          {mode === "register" && (
            <div className="mb-4">
              <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Pseudo</label>
              <input
                className="input mb-0"
                placeholder="Votre pseudo"
                value={pseudo}
                onChange={(e) => setPseudo(e.target.value)}
              />
            </div>
          )}

          <div className="mb-4">
            <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Email</label>
            <input
              className="input mb-0"
              type="email"
              placeholder="votre@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="mb-6">
            <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">Mot de passe</label>
            <div className="relative">
              <input
                className="input mb-0 pr-12"
                type={showPw ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (mode === "register" ? register() : login())}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition p-1"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            disabled={loading}
            onClick={mode === "register" ? register : login}
            className="btn-red w-full h-[50px] text-[15px] font-semibold rounded-xl flex items-center justify-center"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Chargement...
              </span>
            ) : mode === "register" ? "Créer mon compte →" : "Se connecter →"}
          </button>
        </div>
      </div>
    </div>
  );
}
