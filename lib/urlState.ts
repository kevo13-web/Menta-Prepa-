"use client";

/* Petits utilitaires pour refléter un état d'interface (filtre, onglet…) dans l'URL,
   sans rechargement ni entrée d'historique : le lien copié rouvre la même vue. */
export function readParam(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

export function writeParam(name: string, value: string | null) {
  const url = new URL(window.location.href);
  if (value === null || value === "") url.searchParams.delete(name);
  else url.searchParams.set(name, value);
  window.history.replaceState(window.history.state, "", url);
}
