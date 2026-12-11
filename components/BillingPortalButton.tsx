"use client";

import { useState } from "react";

export function BillingPortalButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function openPortal() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/billing-portal", { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.url) {
        setError(data.error ?? "Impossible d’ouvrir la gestion de l’abonnement. Réessaie dans un instant.");
        setLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Connexion impossible. Vérifie ton accès à internet, puis réessaie.");
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={openPortal}
        disabled={loading}
        aria-busy={loading}
        className="mt-5 min-h-10 rounded-full border border-line bg-surface/70 px-4 py-2 text-sm font-semibold text-frost transition hover:bg-surface disabled:opacity-60"
      >
        {loading ? "Ouverture…" : "Gérer mon abonnement"}
      </button>
      {error ? <p role="alert" className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
