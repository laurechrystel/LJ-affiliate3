"use client";

import { useState } from "react";

export default function Header() {
  const [clickCount, setClickCount] = useState(0);

  const handleLogoClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);

    if (newCount >= 3) {
      const pass = prompt("Mot de passe admin ?");

      if (pass === "adminneW") {
        window.location.href = "/admin";
      }

      setClickCount(0);
    }

    setTimeout(() => {
      setClickCount(0);
    }, 1000);
  };

  return (
    <header className="p-4 border-b">
      <h1
        onClick={handleLogoClick}
        className="text-2xl font-bold cursor-pointer"
      >
        LJ AFFILIATE
      </h1>
    </header>
  );
}