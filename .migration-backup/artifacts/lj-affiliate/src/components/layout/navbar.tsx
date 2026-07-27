"use client";

import { useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-black/70 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">

        {/* Logo */}
        <div className="text-red-500 font-bold text-xl">
          LJ AFFILIATE
        </div>

        {/* Desktop menu */}
        <nav className="hidden md:flex gap-6 text-sm text-gray-300">
          <a href="/" className="hover:text-white transition">Accueil</a>
          <a href="/products" className="hover:text-white transition">Produits</a>
          <a href="/login" className="hover:text-white transition">Connexion</a>
        </nav>

        {/* Button */}
        <a
          href="/register"
          className="hidden md:block bg-red-600 hover:bg-red-500 transition px-4 py-2 rounded-lg text-sm"
        >
          Devenir Affilié
        </a>

        {/* Mobile menu button */}
        <button
          className="md:hidden text-white"
          onClick={() => setOpen(!open)}
        >
          ☰
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden px-6 pb-4 flex flex-col gap-3 text-gray-300">
          <a href="/">Accueil</a>
          <a href="/products">Produits</a>
          <a href="/login">Connexion</a>
          <a href="/register" className="text-red-500">
            Devenir Affilié
          </a>
        </div>
      )}
    </header>
  );
}