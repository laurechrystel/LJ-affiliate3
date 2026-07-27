import { useState } from "react";
import { Check, X, Eye, Download, Mail } from "lucide-react";
import { approveOrderAndSendPdf, rejectOrder } from "@/lib/pdfEmailService";

interface OrderActionsProps {
  order: any;
  onSuccess: () => void;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function OrderActions({
  order,
  onSuccess,
  addToast,
}: OrderActionsProps) {
  const [loading, setLoading] = useState(false);
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  if (order.status !== "pending") {
    return (
      <div className="flex items-center gap-2">
        <span
          className={`badge text-xs ${
            order.status === "paid"
              ? "badge-green"
              : order.status === "rejected"
              ? "badge-red"
              : "badge-yellow"
          }`}
        >
          {order.status === "paid" && "✓ Payée"}
          {order.status === "pending" && "⏳ En attente"}
          {order.status === "rejected" && "✗ Rejetée"}
        </span>
        {order.status === "paid" && order.product_pdf && (
          <a
            href={order.product_pdf}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 rounded hover:bg-white/5 text-blue-400"
            title="Télécharger le PDF"
          >
            <Download size={14} />
          </a>
        )}
      </div>
    );
  }

  const handleApprove = async () => {
    setLoading(true);
    try {
      await approveOrderAndSendPdf(order.id);
      addToast(
        `✅ Commande #${order.id} validée! PDF envoyé à ${order.email}`,
        "success"
      );
      onSuccess();
    } catch (error: any) {
      addToast("Erreur: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      addToast("Veuillez donner une raison", "error");
      return;
    }
    setLoading(true);
    try {
      await rejectOrder(order.id, rejectReason);
      addToast("Commande rejetée et email envoyé au client", "info");
      onSuccess();
    } catch (error: any) {
      addToast("Erreur: " + error.message, "error");
    } finally {
      setLoading(false);
      setShowRejectForm(false);
      setRejectReason("");
    }
  };

  return (
    <div>
      {showRejectForm ? (
        <div className="space-y-2">
          <input
            type="text"
            placeholder="Raison du rejet..."
            className="input mb-0 text-xs h-8"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            maxLength={100}
          />
          <div className="flex gap-2">
            <button
              onClick={handleReject}
              disabled={loading || !rejectReason.trim()}
              className="btn-red text-xs px-2 py-1 h-auto rounded flex items-center gap-1"
            >
              <X size={12} /> Confirmer
            </button>
            <button
              onClick={() => setShowRejectForm(false)}
              className="btn-ghost text-xs px-2 py-1 h-auto rounded"
            >
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={handleApprove}
            disabled={loading}
            className="btn-green text-xs px-3 py-1.5 h-auto rounded-lg flex items-center gap-1.5 hover:shadow-lg hover:shadow-green-500/20 transition"
            title="Valider et envoyer le PDF au client"
          >
            <Check size={12} />
            <span className="hidden sm:inline">Valider</span>
          </button>
          <button
            onClick={() => setShowRejectForm(true)}
            className="btn-red text-xs px-3 py-1.5 h-auto rounded-lg flex items-center gap-1.5"
            title="Rejeter cette commande"
          >
            <X size={12} />
            <span className="hidden sm:inline">Rejeter</span>
          </button>
        </div>
      )}
    </div>
  );
}
