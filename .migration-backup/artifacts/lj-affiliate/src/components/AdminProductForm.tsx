import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { X, Plus, Upload, FileText } from "lucide-react";

interface ProductFormProps {
  product?: any;
  onSave: () => void;
  onCancel: () => void;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function AdminProductForm({
  product,
  onSave,
  onCancel,
  addToast,
}: ProductFormProps) {
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price || "",
    promo_price: product?.promo_price || "",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>(product?.image_url || "");

  // 🔴 NOUVEAU : PDF À ENVOYER AU CLIENT
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfPreview, setPdfPreview] = useState<string>(
    product?.pdf_url || ""
  );

  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);

  /* ─── IMAGE COMPRESSION ─── */
  async function compressImage(
    file: File,
    maxWidth = 1200,
    quality = 0.82
  ): Promise<File> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new window.Image();
        img.onload = () => {
          const ratio = Math.min(maxWidth / img.width, 1);
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * ratio);
          canvas.height = Math.round(img.height * ratio);
          const ctx = canvas.getContext("2d")!;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(
            (blob) => {
              if (blob) {
                const name = file.name.replace(/\.[^.]+$/, ".jpg");
                resolve(new File([blob], name, { type: "image/jpeg" }));
              } else {
                resolve(file);
              }
            },
            "image/jpeg",
            quality
          );
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  }

  /* ─── HANDLE IMAGE PICK ─── */
  async function handleImagePick(file: File) {
    if (!file.type.startsWith("image/")) {
      addToast("Sélectionnez une image valide", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
    setCompressing(true);
    const compressed = await compressImage(file);
    setCompressing(false);
    setImageFile(compressed);
  }

  /* ─── HANDLE PDF PICK ─── */
  function handlePdfPick(file: File) {
    if (file.type !== "application/pdf") {
      addToast("Sélectionnez un fichier PDF valide", "error");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      addToast("Le PDF ne doit pas dépasser 50MB", "error");
      return;
    }
    setPdfFile(file);
    setPdfPreview(file.name);
  }

  /* ─── UPLOAD FILES ─── */
  async function uploadFile(
    file: File,
    bucket: "products"
  ): Promise<string> {
    const fileName = `${Date.now()}-${file.name}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file);
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  }

  /* ─── SUBMIT ─── */
  async function handleSubmit() {
    if (!form.name || !form.price) {
      addToast("Nom et prix requis", "error");
      return;
    }

    setLoading(true);

    try {
      let imageUrl = product?.image_url || "";
      let pdfUrl = product?.pdf_url || "";

      if (imageFile) {
        imageUrl = await uploadFile(imageFile, "products");
      }

      if (pdfFile) {
        pdfUrl = await uploadFile(pdfFile, "products");
      }

      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        promo_price: form.promo_price ? Number(form.promo_price) : null,
        image_url: imageUrl,
        pdf_url: pdfUrl, // 🔴 NOUVEAU CHAMP
      };

      if (product) {
        await supabase.from("products").update(payload).eq("id", product.id);
        addToast("Produit modifié ✓", "success");
      } else {
        await supabase.from("products").insert({
          ...payload,
          active: true,
          affiliate_link: "lj-" + Date.now(),
        });
        addToast("Produit ajouté ✓", "success");
      }

      onSave();
    } catch (error: any) {
      addToast("Erreur: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-base">
          {product ? "Modifier produit" : "Nouveau produit"}
        </h3>
        <button
          onClick={onCancel}
          className="p-1.5 rounded-lg hover:bg-white/5 transition text-white/40"
        >
          <X size={18} />
        </button>
      </div>

      {/* FORM FIELDS */}
      <div>
        <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
          Nom du produit *
        </label>
        <input
          className="input"
          placeholder="Ex: Cours Digital Marketing"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
          Description
        </label>
        <textarea
          className="input resize-none"
          rows={2}
          placeholder="Détails du produit..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
            Prix (FCFA) *
          </label>
          <input
            className="input mb-0"
            type="number"
            placeholder="50000"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
            Prix promo
          </label>
          <input
            className="input mb-0"
            type="number"
            placeholder="35000"
            value={form.promo_price}
            onChange={(e) => setForm({ ...form, promo_price: e.target.value })}
          />
        </div>
      </div>

      {/* IMAGE UPLOAD */}
      <div>
        <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
          Image du produit
        </label>
        <div
          className="border-2 border-dashed border-white/10 hover:border-red-500/30 rounded-xl p-6 text-center cursor-pointer transition"
          onClick={() =>
            (document.getElementById("image-input") as HTMLInputElement)?.click()
          }
          onDragOver={(e) => {
            e.preventDefault();
            e.currentTarget.classList.add("border-red-500/40", "bg-red-500/5");
          }}
          onDragLeave={(e) => {
            e.currentTarget.classList.remove("border-red-500/40", "bg-red-500/5");
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove(
              "border-red-500/40",
              "bg-red-500/5"
            );
            const f = e.dataTransfer.files[0];
            if (f?.type.startsWith("image/")) handleImagePick(f);
          }}
        >
          {imagePreview ? (
            <img
              src={imagePreview}
              alt="preview"
              className="max-h-40 mx-auto rounded-lg object-cover"
            />
          ) : (
            <div className="py-4">
              <Plus size={24} className="mx-auto mb-2 text-white/20" />
              <p className="text-sm text-white/50">Cliquez ou glissez une image</p>
              <p className="text-xs text-white/30 mt-1">JPG, PNG, WEBP</p>
            </div>
          )}
        </div>
        <input
          id="image-input"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleImagePick(f);
          }}
        />
      </div>

      {/* 🔴 PDF UPLOAD - NOUVEAU */}
      <div>
        <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">
          📄 PDF à envoyer au client après validation
        </label>
        <div
          className="border-2 border-dashed border-blue-500/20 hover:border-blue-500/40 rounded-xl p-6 text-center cursor-pointer transition bg-blue-500/5"
          onClick={() =>
            (document.getElementById("pdf-input") as HTMLInputElement)?.click()
          }
          onDragOver={(e) => {
            e.preventDefault();
            e.currentTarget.classList.add("border-blue-500/50", "bg-blue-500/10");
          }}
          onDragLeave={(e) => {
            e.currentTarget.classList.remove(
              "border-blue-500/50",
              "bg-blue-500/10"
            );
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.classList.remove(
              "border-blue-500/50",
              "bg-blue-500/10"
            );
            const f = e.dataTransfer.files[0];
            if (f?.type === "application/pdf") handlePdfPick(f);
          }}
        >
          {pdfPreview ? (
            <div className="flex items-center justify-center gap-2">
              <FileText size={24} className="text-blue-400" />
              <div className="text-left">
                <p className="text-sm font-medium text-blue-400">{pdfPreview}</p>
                <p className="text-xs text-white/40">
                  {pdfFile && (pdfFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
            </div>
          ) : (
            <div className="py-4">
              <Upload size={24} className="mx-auto mb-2 text-blue-400/40" />
              <p className="text-sm text-white/50">Cliquez ou glissez un PDF</p>
              <p className="text-xs text-white/30 mt-1">
                Max 50MB · Les clients recevront ce fichier par email
              </p>
            </div>
          )}
        </div>
        <input
          id="pdf-input"
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handlePdfPick(f);
          }}
        />
      </div>

      {/* ACTIONS */}
      <div className="flex gap-2 pt-2">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn-red flex-1 text-sm px-4 py-2.5 h-auto rounded-xl"
        >
          {loading ? "Enregistrement..." : product ? "Modifier" : "Créer"}
        </button>
        <button
          onClick={onCancel}
          className="btn-ghost flex-1 text-sm px-4 py-2.5 h-auto rounded-xl"
        >
          Annuler
        </button>
      </div>
    </div>
  );
}
