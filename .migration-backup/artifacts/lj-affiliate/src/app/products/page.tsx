"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import CheckoutModal from "@/components/CheckoutModal";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  const [affiliateCode, setAffiliateCode] = useState<string | null>(null);

  // Charger produits
  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase.from("products").select("*");
      setProducts(data || []);
    };

    fetchProducts();
  }, []);

  // Charger affiliate code depuis localStorage
  useEffect(() => {
    const code = localStorage.getItem("affiliate_code");
    setAffiliateCode(code);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">

      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* HEADER */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 text-white">
            Produits Digitaux
          </h1>
          <p className="text-zinc-400">
            Plateforme d’affiliation moderne
          </p>
        </div>

        {/* PRODUCTS GRID */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">

          {products.map((p) => (
            <div
              key={p.id}
              className="
                bg-zinc-950
                border border-red-500/20
                rounded-3xl
                overflow-hidden
                hover:scale-[1.02]
                transition-all
                duration-300
              "
            >

              {p.image_url && (
                <img
                  src={p.image_url}
                  className="h-52 w-full object-cover"
                />
              )}

              <div className="p-6">

                <div className="flex justify-between mb-3">
                  <span className="text-sm bg-red-600 px-3 py-1 rounded-full">
                    {p.category || "Digital"}
                  </span>

                  <span className="text-red-400 font-bold">
                    {p.price} FCFA
                  </span>
                </div>

                <h2 className="text-xl font-bold mb-2">
                  {p.name}
                </h2>

                <p className="text-zinc-400 mb-4 line-clamp-3">
                  {p.description}
                </p>

                <button
                  onClick={() => {
                    setSelectedProduct(p);
                    setOpen(true);
                  }}
                  className="
                    w-full bg-red-600 hover:bg-red-700
                    py-3 rounded-xl font-semibold
                  "
                >
                  Acheter le produit
                </button>

              </div>
            </div>
          ))}

        </div>
      </div>

      {/* CHECKOUT MODAL */}
      {open && selectedProduct && (
        <CheckoutModal
          productId={selectedProduct.id}
          affiliateCode={affiliateCode || undefined}
          onClose={() => setOpen(false)}
        />
      )}

    </div>
  );
}