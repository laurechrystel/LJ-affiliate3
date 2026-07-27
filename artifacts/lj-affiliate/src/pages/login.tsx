import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLocation } from "wouter";
import { ArrowLeft, Eye, EyeOff, Zap } from "lucide-react";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const login = async () => {
    if (!email || !password) { setError("Remplissez tous les champs."); return; }
    setLoading(true);
    setError("");
    const { data: authData, error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    if (authData.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", authData.user.id)
        .single();
      if (!profile) {
        await supabase.auth.signOut();
        setError("Compte affilié introuvable. Veuillez vous inscrire.");
        setLoading(false);
        return;
      }
    }
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 relative">
      <div className="glow-bg" />

      {/* Back button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 flex items-center gap-2 text-white/40 hover:text-white transition group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition" />
        <span className="text-sm">Retour</span>
      </button>

      <div className="w-full max-w-[400px] slide-up relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <button onClick={() => navigate("/")} className="inline-flex items-center gap-3 group">
            <div
              className="w-12 h-12 rounded-2xl bg-red-600 flex items-center justify-center"
              style={{ boxShadow: "0 0 40px rgba(255,30,45,0.4)" }}
            >
              <Zap size={20} fill="white" color="white" />
            </div>
            <div className="text-left">
              <div className="font-black text-xl">LJ <span className="text-red-500">AFFILIATE</span></div>
            </div>
          </button>
          <h1 className="text-2xl font-bold mt-6 mb-1">Bon retour 👋</h1>
          <p className="text-white/40 text-sm">Connectez-vous à votre espace affilié</p>
        </div>

        <div className="glass p-7 rounded-[24px]">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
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
              onKeyDown={(e) => e.key === "Enter" && login()}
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
                onKeyDown={(e) => e.key === "Enter" && login()}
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
            onClick={login}
            disabled={loading}
            className="btn-red w-full h-[50px] text-[15px] font-semibold rounded-xl flex items-center justify-center"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Connexion...
              </span>
            ) : "Se connecter →"}
          </button>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-white/5" />
            <span className="text-white/20 text-xs">ou</span>
            <div className="flex-1 h-px bg-white/5" />
          </div>

          <button
            onClick={() => navigate("/register")}
            className="btn-ghost w-full h-[46px] text-[14px] rounded-xl"
          >
            Créer un compte affilié
          </button>
        </div>
      </div>
    </div>
  );
}
