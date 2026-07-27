"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      alert(error.message);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center text-white">

      <div className="w-[400px] bg-white/5 p-6 rounded-2xl border border-white/10">

        <h1 className="text-2xl font-bold mb-6">Connexion Affilié</h1>

        <input
          className="w-full p-3 mb-3 bg-black border border-white/10 rounded-xl"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="w-full p-3 mb-4 bg-black border border-white/10 rounded-xl"
          type="password"
          placeholder="Mot de passe"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={login}
          className="w-full bg-red-600 py-3 rounded-xl"
        >
          Se connecter
        </button>

      </div>
    </div>
  );
}