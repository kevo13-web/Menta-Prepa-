"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/* Champ mot de passe avec bouton afficher / masquer (évite les fautes de frappe,
   utile surtout sur mobile). */
export function PasswordInput({ id, autoComplete }: { id: string; autoComplete: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <>
      <input
        id={id}
        name="password"
        type={visible ? "text" : "password"}
        required
        minLength={8}
        autoComplete={autoComplete}
        spellCheck={false}
        autoCapitalize="none"
        placeholder="8 caractères minimum"
        className="min-h-12 flex-1 bg-transparent text-sm text-frost outline-none placeholder:text-muted"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-pressed={visible}
        aria-label={visible ? "Masquer le mot de passe" : "Afficher le mot de passe"}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[4px] text-muted hover:bg-surface hover:text-frost"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </>
  );
}
