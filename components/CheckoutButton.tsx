"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type CheckoutButtonProps = {
  plan: "etudiant_plus" | "prepa_pro";
  featured?: boolean;
};

export function CheckoutButton({ plan, featured = false }: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function checkout() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });

      if (response.status === 401) {
        router.push(`/auth?message=${encodeURIComponent("Connecte-toi avant de choisir ton abonnement.")}`);
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.url) {
        setError(data.error ?? "Impossible d’ouvrir le paiement. Réessaie dans un instant.");
        setLoading(false);
        return;
      }

      window.location.href = data.url;
    } catch {
      /* coupure réseau : le bouton ne reste plus bloqué sur « Ouverture… » */
      setError("Connexion impossible. Vérifie ton accès à internet, puis réessaie.");
      setLoading(false);
    }
  }

  return (
    <div className="mt-8">
      <button
        type="button"
        onClick={checkout}
        disabled={loading}
        aria-busy={loading}
        className={featured
          ? "min-h-11 w-full rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-strong disabled:opacity-60"
          : "min-h-11 w-full rounded-full border border-line bg-surface/70 px-5 py-2.5 text-sm font-semibold text-frost transition hover:bg-surface disabled:opacity-60"}
      >
        {loading ? "Ouverture du paiement…" : "Choisir cette offre"}
      </button>
      {error ? <p role="alert" className="mt-2 text-center text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
