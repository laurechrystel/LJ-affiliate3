import { useEffect } from "react";
import { useLocation, useParams } from "wouter";

export default function ReferralPage() {
  const params = useParams<{ code: string }>();
  const [, navigate] = useLocation();
  const code = params.code;

  useEffect(() => {
    if (!code) return;
    localStorage.setItem("affiliate_code", code);
    navigate("/products");
  }, [code]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <p>Redirection...</p>
    </div>
  );
}
