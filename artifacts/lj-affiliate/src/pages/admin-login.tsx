import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Eye, EyeOff, Shield } from "lucide-react";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [, navigate] = useLocation();

  const handleLogin = () => {
    setError("");
    const validPw = localStorage.getItem("admin_pw") || "adminneW";
    if (password === validPw) {
      localStorage.setItem("admin", "true");
      navigate("/admin");
    } else {
      setError("Mot de passe incorrect.");
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 relative">
      <div className="glow-bg" />

      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 flex items-center gap-2 text-white/40 hover:text-white transition group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition" />
        <span className="text-sm">Retour</span>
      </button>

      <div className="w-full max-w-[380px] slide-up relative z-10">
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center mx-auto mb-5"
            style={{ boxShadow: "0 0 40px rgba(255,30,45,0.2)" }}
          >
            <Shield size={28} className="text-red-400" />
          </div>
          <h1 className="text-2xl font-black mb-1">Espace PDG</h1>
          <p className="text-white/30 text-sm">Accès réservé à l'administration</p>
        </div>

        <div className="glass p-7 rounded-[24px]">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wider">
            Mot de passe PDG
          </label>
          <div className="relative mb-6">
            <input
              type={showPw ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              className="input mb-0 pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition p-1"
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          <button
            onClick={handleLogin}
            className="btn-red w-full h-[50px] text-[15px] font-semibold rounded-xl flex items-center justify-center gap-2"
          >
            <Shield size={16} /> Accéder au panneau admin
          </button>
        </div>
      </div>
    </div>
  );
}
