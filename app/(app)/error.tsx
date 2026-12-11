"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

/* Une erreur dans une page de l'espace de travail ne fait plus tomber tout l'écran :
   la barre latérale reste, l'élève peut réessayer ou aller ailleurs. */
export default function WorkspaceError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="app-page is-read">
      <h1 className="app-page-title">Cette page n’a pas pu s’afficher.</h1>
      <p className="app-page-desc">
        Une donnée n’a pas été lue correctement. Tes informations enregistrées ne sont pas touchées : réessaie, ou passe par une autre page.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className="btn btn-primary"><RotateCcw className="h-4 w-4" />Réessayer</button>
        <Link href="/dashboard" className="btn btn-ghost">Revenir à Aujourd’hui</Link>
      </div>
      {error.digest ? <p className="mt-6 text-xs text-muted">Référence : {error.digest}</p> : null}
    </div>
  );
}
