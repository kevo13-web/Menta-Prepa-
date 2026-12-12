"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { clearAccountStorage, readSignedInUserId } from "@/lib/accountStorage";

/** Suppression définitive du compte, après avoir tapé SUPPRIMER. */
export function DeleteAccount() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    const owner = readSignedInUserId();
    try {
      const response = await fetch("/api/account", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirm }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(data.message || "Suppression impossible pour le moment. Réessaie ou écris-nous."); setBusy(false); return; }
      try { if (owner) clearAccountStorage(owner); } catch { /* stockage local indisponible */ }
      window.location.href = "/auth?message=account_deleted";
    } catch {
      setError("Connexion impossible. Vérifie ton accès à internet, puis réessaie.");
      setBusy(false);
    }
  }

  return (
    <div className="mt-10 rounded-[4px] border border-line p-6">
      <h2 className="font-serif text-xl text-frost">Supprimer mon compte</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">Efface définitivement ton compte, tes fiches, les cours importés, ton planning, la mémoire du coach et tes conversations. C’est immédiat et irréversible.</p>
      {open ? (
        <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); if (confirm === "SUPPRIMER") void remove(); }}>
          <label className="grid gap-1 text-sm text-frost">
            Tape SUPPRIMER pour confirmer
            <input value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} className="min-h-11 rounded-[4px] border border-line bg-paper px-3 text-base text-frost outline-none focus:border-warn" />
          </label>
          <button type="submit" disabled={confirm !== "SUPPRIMER" || busy} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-warn px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">
            <Trash2 className="h-4 w-4" />{busy ? "Suppression…" : "Supprimer définitivement"}
          </button>
          <button type="button" onClick={() => { setOpen(false); setConfirm(""); setError(""); }} className="min-h-11 rounded-full border border-line px-5 text-sm font-semibold text-frost">Annuler</button>
          {error ? <p role="alert" className="w-full text-sm text-warn">{error}</p> : null}
        </form>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-frost transition hover:bg-surface">
          <Trash2 className="h-4 w-4" /> Supprimer mon compte…
        </button>
      )}
    </div>
  );
}
