import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function CheckoutModal({
  productId,
  affiliateCode,
  onClose,
}: any) {
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    payment_method: "flooz",
    payer_number: "",
    transaction_reference: "",
  });

  const paymentNumber =
    form.payment_method === "flooz"
      ? "97 26 62 32"
      : "71 56 78 19";

  const handleSubmit = async () => {
    if (!form.first_name || !form.last_name || !form.email || !form.payer_number) {
      alert("Champs obligatoires manquants");
      return;
    }

    setLoading(true);

    // 1️⃣ CREATE ORDER
    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        product_id: productId,
        affiliate_code: affiliateCode || null,
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        payment_method: form.payment_method,
        payer_number: form.payer_number,
        transaction_reference: form.transaction_reference || null,
        status: "pending",
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      alert("Erreur création commande");
      return;
    }

    // 2️⃣ CALCUL COMMISSION (20%)
    const commissionAmount = 1000 * 0.2;

    // 3️⃣ INSERT COMMISSION
    await supabase.from("commissions").insert({
      affiliate_code: affiliateCode,
      order_id: order.id,
      amount: commissionAmount,
    });

    // 4️⃣ NOTIFICATION AFFILIÉ
    await supabase.from("notifications").insert({
      affiliate_code: affiliateCode,
      message: `🎉 Nouvelle vente ! +${commissionAmount} FCFA`,
      type: "success",
    });

    // 5️⃣ NOTIFICATION ADMIN
    await supabase.from("notifications").insert({
      affiliate_code: "admin",
      message: `🛒 Nouvelle commande reçue`,
      type: "info",
    });

    setStep(3);
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center backdrop-blur-xl">

      <div className="bg-black border border-red-500/30 p-6 rounded-2xl w-[420px]">

        <h2 className="text-xl font-bold mb-4">
          {step === 1 && "Informations"}
          {step === 2 && "Paiement"}
          {step === 3 && "Succès"}
        </h2>

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-3">

            <input
              placeholder="Nom"
              className="w-full p-3 bg-black border border-white/10 rounded-xl"
              onChange={(e) =>
                setForm({ ...form, first_name: e.target.value })
              }
            />

            <input
              placeholder="Prénom"
              className="w-full p-3 bg-black border border-white/10 rounded-xl"
              onChange={(e) =>
                setForm({ ...form, last_name: e.target.value })
              }
            />

            <input
              placeholder="Email"
              className="w-full p-3 bg-black border border-white/10 rounded-xl"
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            <button
              className="w-full bg-red-600 p-3 rounded-xl"
              onClick={() => setStep(2)}
            >
              Continuer
            </button>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">

            <div className="p-4 border border-white/10 rounded-xl">
              <p className="text-zinc-400">Numéro de paiement</p>
              <p className="text-red-500 text-xl font-bold">{paymentNumber}</p>
            </div>

            <label className="flex justify-between">
              Flooz
              <input
                type="radio"
                checked={form.payment_method === "flooz"}
                onChange={() =>
                  setForm({ ...form, payment_method: "flooz" })
                }
              />
            </label>

            <label className="flex justify-between">
              Mixx by Yas
              <input
                type="radio"
                checked={form.payment_method === "mixx"}
                onChange={() =>
                  setForm({ ...form, payment_method: "mixx" })
                }
              />
            </label>

            <input
              placeholder="Numéro payeur"
              className="w-full p-3 bg-black border border-white/10 rounded-xl"
              onChange={(e) =>
                setForm({ ...form, payer_number: e.target.value })
              }
            />

            <input
              placeholder="Référence (optionnel)"
              className="w-full p-3 bg-black border border-white/10 rounded-xl"
              onChange={(e) =>
                setForm({
                  ...form,
                  transaction_reference: e.target.value,
                })
              }
            />

            <button
              disabled={loading}
              className="w-full bg-red-600 p-3 rounded-xl"
              onClick={handleSubmit}
            >
              {loading ? "Traitement..." : "Confirmer"}
            </button>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="text-center space-y-4">
            <p className="text-green-500 text-3xl">✔</p>
            <p>Commande enregistrée</p>

            <button
              className="bg-red-600 px-4 py-2 rounded-xl"
              onClick={onClose}
            >
              Fermer
            </button>
          </div>
        )}

      </div>
    </div>
  );
}