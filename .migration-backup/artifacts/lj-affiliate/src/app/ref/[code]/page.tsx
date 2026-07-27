"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

export default function ReferralPage() {
  const params = useParams();
  const router = useRouter();

  const code = params?.code as string;

  useEffect(() => {
    if (!code) return;

    // Stocker le code affilié dans localStorage
    localStorage.setItem("affiliate_code", code);

    // Redirection vers produits
    router.push("/products");
  }, [code]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <p>Redirection...</p>
    </div>
  );
}