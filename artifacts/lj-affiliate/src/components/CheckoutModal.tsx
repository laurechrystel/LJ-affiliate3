import { useState } from "react";
import { supabase } from "@/lib/supabase";

/* ─── CheckoutModal ──────────────────────────────────────────────────────────
   Schema matches the canonical orders table used by checkout.tsx and admin.tsx:
   firstname, lastname, email, phone, country, payment_method, payment_reference,
   affiliate_code, product_name, status.
──────────────────────────────────────────────────────────────────────────── */
export default function CheckoutModal({
  productId,
  productName,
  affiliateCode,
  onClose,
}: {
  productId?: string;
  productName?: string;
  affiliateCode?: string;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [submitError, setSubmitError] = useState("");

  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    country: "",
    payment_method: "Moovmoney (+228 97 26 62 32)",
    payment_reference: "",
  });

  const paymentNumber =
    form.payment_method.includes("Moovmoney") ? "+228 97 26 62 32" : "+228 71 56 78 19";

  const handleSubmit = async () => {
    if (!form.firstname || !form.email || !form.phone) {
      setSubmitError("Prénom, email et téléphone sont obligatoires.");
      return;
    }
    setSubmitError("");
    setLoading(true);

    const ref = affiliateCode || localStorage.getItem("affiliate_ref") || null;

    const { error } = await supabase.from("orders").insert({
      product_name: productName || productId || "Produit",
      firstname: form.firstname,
      lastname: form.lastname,
      email: form.email,
      phone: form.phone,
      country: form.country,
      payment_method: form.payment_method,
      payment_reference: form.payment_reference || null,
      affiliate_code: ref,
      status: "pending",
    });

    setLoading(false);

    if (error) {
      setSubmitError("Erreur lors de la commande: " + error.message);
      return;
    }

    setStep(3);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center backdrop-blur-xl z-50 p-4">
      <div className="glass w-full max-w-[440px] rounded-[24px] p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/40 hover:text-white transition text-xl leading-none"
        >
          ×
        </button>

        <h2 className="text-xl font-bold mb-5">
          {step === 1 && "📋 Informations"}
          {step === 2 && "💳 Paiement"}
          {step === 3 && "✅ Commande envoyée"}
        </h2>

        {submitError && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {submitError}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-white/40 mb-1 uppercase tracking-wider">Prénom *</label>
                <input
                  placeholder="Prénom"
                  className="input mb-0 text-sm"
                  value={form.firstname}
                  onChange={(e) => setForm({ ...form, firstname: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs text-white/40 mb-1 uppercase tracking-wider">Nom</label>
                <input
                  placeholder="Nom"
                  className="input mb-0 text-sm"
                  value={form.lastname}
                  onChange={(e) => setForm({ ...form, lastname: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1 uppercase tracking-wider">Email *</label>
              <input
                type="email"
                placeholder="votre@email.com"
                className="input mb-0 text-sm"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1 uppercase tracking-wider">Téléphone *</label>
              <input
                placeholder="+228 XX XX XX XX"
                className="input mb-0 text-sm"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-white/40 mb-1 uppercase tracking-wider">Pays</label>
              <input
                placeholder="Togo, Bénin..."
                className="input mb-0 text-sm"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
              />
            </div>
            <button
              className="btn-red w-full h-[46px] rounded-xl mt-2"
              onClick={() => {
                if (!form.firstname || !form.email || !form.phone) {
                  setSubmitError("Prénom, email et téléphone sont obligatoires.");
                  return;
                }
                setSubmitError("");
                setStep(2);
              }}
            >
              Continuer →
            </button>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="p-4 border border-red-500/30 rounded-xl bg-red-500/5">
              <p className="text-white/40 text-xs uppercase tracking-wider mb-1">Envoyez vers ce numéro</p>
              <p className="text-red-400 text-xl font-bold">{paymentNumber}</p>
            </div>

            <div className="space-y-2">
              {[
                { value: "Moovmoney (+228 97 26 62 32)", label: "Moovmoney" },
                { value: "Mixx by Yas (+228 71 56 78 19)", label: "Mixx by Yas" },
              ].map((opt) => (
                <label key={opt.value} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${form.payment_method === opt.value ? "border-red-500 bg-red-500/10" : "border-white/10 hover:border-white/20"}`}>
                  <input
                    type="radio"
                    name="payment"
                    value={opt.value}
                    checked={form.payment_method === opt.value}
                    onChange={() => setForm({ ...form, payment_method: opt.value })}
                    className="hidden"
                  />
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${form.payment_method === opt.value ? "border-red-500" : "border-white/20"}`}>
                    {form.payment_method === opt.value && <div className="w-2 h-2 rounded-full bg-red-500" />}
                  </div>
                  <span className="text-sm font-medium">{opt.label}</span>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-xs text-white/40 mb-1 uppercase tracking-wider">Référence de paiement (optionnel)</label>
              <input
                placeholder="Ex: TXN123456"
                className="input mb-0 text-sm"
                value={form.payment_reference}
                onChange={(e) => setForm({ ...form, payment_reference: e.target.value })}
              />
            </div>

            <button
              disabled={loading}
              className="btn-red w-full h-[46px] rounded-xl flex items-center justify-center gap-2"
              onClick={handleSubmit}
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Traitement...</>
              ) : "Confirmer la commande →"}
            </button>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="text-center space-y-4 py-4">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <span className="text-green-400 text-3xl">✓</span>
            </div>
            <h3 className="text-xl font-bold">Commande enregistrée !</h3>
            <p className="text-white/40 text-sm">Notre équipe va valider votre paiement et vous contacter.</p>
            <button className="btn-red px-8 h-[42px] rounded-xl" onClick={onClose}>
              Fermer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
