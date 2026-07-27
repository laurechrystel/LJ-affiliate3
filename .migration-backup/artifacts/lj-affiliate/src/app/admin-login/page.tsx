"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = () => {
    if (password === "adminneW") {
      localStorage.setItem("admin", "true");
      router.push("/admin");
    } else {
      alert("Mot de passe incorrect");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="bg-white/10 backdrop-blur-lg p-8 rounded-xl w-[400px]">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Administration
        </h1>

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full p-3 text-black rounded mb-4"
        />

        <button
          onClick={handleLogin}
          className="w-full bg-green-600 py-3 rounded"
        >
          Connexion
        </button>
      </div>
    </div>
  );
}