import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useLocation } from "wouter";
import { ArrowLeft, CheckCircle, Zap } from "lucide-react";

export default function CheckoutPage() {
  const [, navigate] = useLocation();
  const params = new URLSearchParams(window.location.search);
  const product = params.get("product") || "";

  const [form, setForm] = useState({
    firstname: "", lastname: "", email: "", phone: "", country: "", payment: "", reference: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  function update(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function order() {
    if (!form.firstname || !form.email || !form.phone || !form.payment || form.payment === "Choisir paiement") {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    setLoading(true);
    setError("");
    const ref = localStorage.getItem("affiliate_ref") || null;
    const { error: err } = await supabase.from("orders").insert({
      product_name: product,
      firstname: form.firstname,
      lastname: form.lastname,
      email: form.email,
      phone: form.phone,
      country: form.country,
      payment_method: form.payment,
      payment_reference: form.reference,
      affiliate_code: ref,
      status: "pending",
    });
    if (err) {
      setError(err.message);
      setLoading(false);
      return;
    }
    setSuccess(true);
    setLoading(false);
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4 relative">
        <div className="glow-bg" />
        <div className="glass max-w-md w-full p-10 rounded-[28px] text-center slide-up relative z-10">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={32} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-black mb-3">Commande envoyée !</h2>
          <p className="text-white/50 mb-2">Votre commande a été enregistrée avec succès.</p>
          <p className="text-white/30 text-sm mb-8">Notre équipe vous contactera pour valider le paiement.</p>
          <button onClick={() => navigate("/")} className="btn-red w-full h-[48px] rounded-xl">
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white px-4 py-8 sm:py-16 relative">
      <div className="glow-bg" />

      {/* Back button */}
      <button
        onClick={() => navigate(-1 as any)}
        className="fixed top-5 left-5 z-50 flex items-center gap-2 text-white/40 hover:text-white transition group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition" />
        <span className="text-sm hidden sm:block">Retour</span>
      </button>

      <div className="max-w-lg mx-auto relative z-10 slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <button onClick={() => navigate("/")} className="inline-flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center" style={{ boxShadow: "0 0 30px rgba(255,30,45,0.4)" }}>
              <Zap size={16} fill="white" color="white" />
            </div>
            <div className="font-black text-lg">LJ <span className="text-red-500">AFFILIATE</span></div>
          </button>
          <h1 className="text-3xl sm:text-4xl font-black mb-3">Finaliser la commande</h1>
          {product && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm">
              <span className="text-white/50">Produit :</span>
              <span className="text-red-400 font-semibold">{product}</span>
            </div>
          )}
        </div>

        <div className="glass p-6 sm:p-8 rounded-[28px]">
          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 mb-1">
            <div>
              <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Prénom *</label>
              <input name="firstname" placeholder="Prénom" onChange={update} className="input mb-0" />
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Nom</label>
              <input name="lastname" placeholder="Nom" onChange={update} className="input mb-0" />
            </div>
          </div>

          <div className="mt-3">
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Email *</label>
            <input name="email" type="email" placeholder="votre@email.com" onChange={update} className="input mb-0" />
          </div>

          <div className="mt-3">
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Numéro payeur *</label>
            <input name="phone" placeholder="+228 XX XX XX XX" onChange={update} className="input mb-0" />
          </div>

          <div className="mt-3">
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Pays</label>
            <input name="country" placeholder="Togo, Bénin, Côte d'Ivoire..." onChange={update} className="input mb-0" />
          </div>

          <div className="mt-4">
            <label className="block text-xs text-white/40 mb-2 uppercase tracking-wider">Mode de paiement *</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-0">
              {[
                {
                  value: "Moovmoney (+228 97 26 62 32)",
                  label: "Moovmoney",
                  number: "+228 97 26 62 32",
                  logo: "https://tse1.mm.bing.net/th/id/OIP.9i-A-cGi46VevzoUMuFLWQHaEo?cb=thfvnextfalcon2&rs=1&pid=ImgDetMain&o=7&rm=3",
                  fallback: "🔵",
                },
                {
                  value: "Mixx by Yas (+228 71 56 78 19)",
                  label: "Mixx by Yas",
                  number: "+228 71 56 78 19",
                  logo: "https://tse2.mm.bing.net/th/id/OIP.9iP-hObotLEECfPUax9DZQHaFP?cb=thfvnextfalcon2&rs=1&pid=ImgDetMain&o=7&rm=3",
                  fallback: "🟠",
                },
              ].map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition ${
                    form.payment === opt.value
                      ? "border-red-500 bg-red-500/10 shadow-sm shadow-red-500/10"
                      : "border-white/10 hover:border-white/20 hover:bg-white/[0.02]"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={opt.value}
                    checked={form.payment === opt.value}
                    onChange={update}
                    className="hidden"
                  />
                  {/* Logo */}
                  <div className="w-11 h-11 rounded-xl overflow-hidden bg-white flex items-center justify-center shrink-0">
                    <img
                      src={opt.logo}
                      alt={opt.label}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = "none";
                        (e.target as HTMLImageElement).parentElement!.textContent = opt.fallback;
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-white">{opt.label}</p>
                    <p className="text-white/40 text-xs">{opt.number}</p>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 transition ${form.payment === opt.value ? "border-red-500" : "border-white/20"}`}>
                    {form.payment === opt.value && <div className="w-2 h-2 rounded-full bg-red-500" />}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs text-white/40 mb-1.5 uppercase tracking-wider">Référence paiement (facultatif)</label>
            <input name="reference" placeholder="Ex: TXN123456" onChange={update} className="input mb-0" />
          </div>

          <button
            onClick={order}
            disabled={loading}
            className="btn-red btn-pulse w-full h-[52px] text-[15px] font-semibold rounded-xl mt-7 flex items-center justify-center"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Envoi en cours...
              </span>
            ) : "Passer la commande →"}
          </button>
        </div>
      </div>
    </div>
  );
}
