import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { X, Plus, Upload, FileText, Trash2 } from "lucide-react";

interface ProductFormProps {
  product?: any;
  onSave: () => void;
  onCancel: () => void;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

/* Parse pdf_url field: can be a plain URL string or a JSON array of URLs */
function parsePdfUrls(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((u): u is string => typeof u === "string" && u.length > 0);
  } catch { /* plain string */ }
  return raw ? [raw] : [];
}

export default function AdminProductForm({ product, onSave, onCancel, addToast }: ProductFormProps) {
  const [form, setForm] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price || "",
    promo_price: product?.promo_price || "",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>(product?.image_url || "");

  /* Multi-PDF state */
  const [existingPdfUrls, setExistingPdfUrls] = useState<string[]>(parsePdfUrls(product?.pdf_url));
  const [newPdfFiles, setNewPdfFiles] = useState<File[]>([]);

  const [loading, setLoading] = useState(false);
  const [compressing, setCompressing] = useState(false);

  /* ─── IMAGE COMPRESSION ─── */
  async function compressImage(file: File, maxWidth = 1200, quality = 0.82): Promise<File> {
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
            (blob) => resolve(blob ? new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }) : file),
            "image/jpeg", quality
          );
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleImagePick(file: File) {
    if (!file.type.startsWith("image/")) { addToast("Sélectionnez une image valide", "error"); return; }
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
    setCompressing(true);
    const compressed = await compressImage(file);
    setCompressing(false);
    setImageFile(compressed);
  }

  function handlePdfPick(files: FileList | null) {
    if (!files) return;
    const valid: File[] = [];
    for (const f of Array.from(files)) {
      if (f.type !== "application/pdf") { addToast(`"${f.name}" n'est pas un PDF`, "error"); continue; }
      if (f.size > 50 * 1024 * 1024) { addToast(`"${f.name}" dépasse 50 MB`, "error"); continue; }
      valid.push(f);
    }
    if (valid.length > 0) setNewPdfFiles((prev) => [...prev, ...valid]);
  }

  function removeNewPdf(index: number) {
    setNewPdfFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function removeExistingPdf(url: string) {
    setExistingPdfUrls((prev) => prev.filter((u) => u !== url));
  }

  /* ─── UPLOAD FILE to Supabase Storage ─── */
  async function uploadFile(file: File, bucket: "products"): Promise<string> {
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
    const { error } = await supabase.storage.from(bucket).upload(fileName, file);
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    return data.publicUrl;
  }

  /* ─── SUBMIT ─── */
  async function handleSubmit() {
    if (!form.name || !form.price) { addToast("Nom et prix requis", "error"); return; }
    setLoading(true);
    try {
      let imageUrl = product?.image_url || "";
      if (imageFile) {
        console.log("[product-form] STEP 1 — upload image via supabase.storage");
        imageUrl = await uploadFile(imageFile, "products");
        console.log("[product-form] STEP 1 OK — imageUrl:", imageUrl);
      }

      console.log("[product-form] STEP 2 — upload PDFs via supabase.storage, count:", newPdfFiles.length);
      const uploadedUrls: string[] = await Promise.all(newPdfFiles.map((f) => uploadFile(f, "products")));
      console.log("[product-form] STEP 2 OK — pdfUrls:", uploadedUrls);
      const allPdfUrls = [...existingPdfUrls, ...uploadedUrls];

      const pdfUrlValue = allPdfUrls.length === 0
        ? ""
        : allPdfUrls.length === 1
          ? allPdfUrls[0]
          : JSON.stringify(allPdfUrls);

      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        promo_price: form.promo_price ? Number(form.promo_price) : null,
        image_url: imageUrl,
        pdf_url: pdfUrlValue,
      };

      const base = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
      const method = product ? "PATCH" : "POST";
      const url = product ? `${base}/api/admin/products/${product.id}` : `${base}/api/admin/products`;
      console.log("[product-form] STEP 3 — calling API:", method, url, payload);

      let resp: Response;
      if (product) {
        resp = await fetch(url, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      } else {
        resp = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, active: true, affiliate_link: "lj-" + Date.now() }),
        });
      }

      console.log("[product-form] STEP 3 response — status:", resp.status, resp.statusText);
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ error: resp.statusText }));
        console.error("[product-form] STEP 3 ERROR:", err);
        throw new Error(err.error ?? "Erreur serveur");
      }

      addToast(product ? "Produit modifié ✓" : "Produit ajouté ✓", "success");
      onSave();
    } catch (error: any) {
      console.error("[product-form] FATAL ERROR:", error.message);
      addToast("Erreur: " + error.message, "error");
    } finally {
      setLoading(false);
    }
  }

  const totalPdfs = existingPdfUrls.length + newPdfFiles.length;

  return (
    <div className="glass rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-base">{product ? "Modifier produit" : "Nouveau produit"}</h3>
        <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-white/5 transition text-white/40"><X size={18} /></button>
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">Nom du produit *</label>
        <input className="input" placeholder="Ex: Cours Digital Marketing" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>

      <div>
        <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">Description</label>
        <textarea className="input resize-none" rows={2} placeholder="Détails du produit..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">Prix (FCFA) *</label>
          <input className="input mb-0" type="number" placeholder="50000" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">Prix promo</label>
          <input className="input mb-0" type="number" placeholder="35000" value={form.promo_price} onChange={(e) => setForm({ ...form, promo_price: e.target.value })} />
        </div>
      </div>

      {/* IMAGE UPLOAD */}
      <div>
        <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider">Image du produit</label>
        <div
          className="border-2 border-dashed border-white/10 hover:border-red-500/30 rounded-xl p-6 text-center cursor-pointer transition"
          onClick={() => (document.getElementById("image-input") as HTMLInputElement)?.click()}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("border-red-500/40", "bg-red-500/5"); }}
          onDragLeave={(e) => { e.currentTarget.classList.remove("border-red-500/40", "bg-red-500/5"); }}
          onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove("border-red-500/40", "bg-red-500/5"); const f = e.dataTransfer.files[0]; if (f?.type.startsWith("image/")) handleImagePick(f); }}
        >
          {compressing ? (
            <div className="py-4 text-white/30 text-sm">Compression...</div>
          ) : imagePreview ? (
            <img src={imagePreview} alt="preview" className="max-h-40 mx-auto rounded-lg object-cover" />
          ) : (
            <div className="py-4">
              <Plus size={24} className="mx-auto mb-2 text-white/20" />
              <p className="text-sm text-white/50">Cliquez ou glissez une image</p>
              <p className="text-xs text-white/30 mt-1">JPG, PNG, WEBP</p>
            </div>
          )}
        </div>
        <input id="image-input" type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImagePick(f); }} />
      </div>

      {/* PDF UPLOAD — MULTI-PDF */}
      <div>
        <label className="block text-xs text-white/50 mb-1.5 uppercase tracking-wider flex items-center gap-2">
          📄 PDFs à envoyer au client après validation
          {totalPdfs > 0 && <span className="ml-1 px-1.5 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-bold">{totalPdfs} fichier{totalPdfs > 1 ? "s" : ""}</span>}
        </label>

        {/* List of existing PDFs */}
        {existingPdfUrls.length > 0 && (
          <div className="space-y-2 mb-3">
            {existingPdfUrls.map((url) => {
              const filename = url.split("/").pop()?.split("?")[0] || "fichier.pdf";
              return (
                <div key={url} className="flex items-center gap-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                  <FileText size={16} className="text-blue-400 shrink-0" />
                  <span className="text-sm text-blue-300 truncate flex-1" title={url}>{decodeURIComponent(filename)}</span>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:text-blue-300 shrink-0">Voir</a>
                  <button onClick={() => removeExistingPdf(url)} className="p-1 rounded hover:bg-red-500/20 text-white/30 hover:text-red-400 transition shrink-0">
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* List of new PDFs to upload */}
        {newPdfFiles.length > 0 && (
          <div className="space-y-2 mb-3">
            {newPdfFiles.map((f, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
                <FileText size={16} className="text-green-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-green-300 truncate">{f.name}</p>
                  <p className="text-xs text-white/30">{(f.size / 1024 / 1024).toFixed(2)} MB · Nouveau</p>
                </div>
                <button onClick={() => removeNewPdf(i)} className="p-1 rounded hover:bg-red-500/20 text-white/30 hover:text-red-400 transition shrink-0">
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Drop zone to add more PDFs */}
        <div
          className="border-2 border-dashed border-blue-500/20 hover:border-blue-500/40 rounded-xl p-5 text-center cursor-pointer transition bg-blue-500/5"
          onClick={() => (document.getElementById("pdf-input") as HTMLInputElement)?.click()}
          onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("border-blue-500/50", "bg-blue-500/10"); }}
          onDragLeave={(e) => { e.currentTarget.classList.remove("border-blue-500/50", "bg-blue-500/10"); }}
          onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove("border-blue-500/50", "bg-blue-500/10"); handlePdfPick(e.dataTransfer.files); }}
        >
          <Upload size={20} className="mx-auto mb-2 text-blue-400/50" />
          <p className="text-sm text-white/40">{totalPdfs > 0 ? "Ajouter d'autres PDFs" : "Cliquez ou glissez des PDFs"}</p>
          <p className="text-xs text-white/20 mt-1">Max 50 MB par fichier · Plusieurs PDFs acceptés</p>
        </div>
        <input id="pdf-input" type="file" accept=".pdf" multiple className="hidden" onChange={(e) => handlePdfPick(e.target.files)} />
      </div>

      <div className="flex gap-2 pt-2">
        <button onClick={handleSubmit} disabled={loading} className="btn-red flex-1 text-sm px-4 py-2.5 h-auto rounded-xl">
          {loading ? "Enregistrement..." : product ? "Modifier" : "Créer"}
        </button>
        <button onClick={onCancel} className="btn-ghost flex-1 text-sm px-4 py-2.5 h-auto rounded-xl">Annuler</button>
      </div>
    </div>
  );
}
