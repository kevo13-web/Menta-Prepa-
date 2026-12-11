"use client";

import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <section className="mx-auto max-w-xl px-6 pb-24 pt-40">
      <h1 className="text-4xl text-fg">Cette page n’a pas pu s’afficher.</h1>
      <p className="mt-4 text-muted">Réessaie dans un instant. Si le problème continue, repasse par l’accueil.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={reset} className="btn btn-primary">Réessayer</button>
        <a href="/" className="btn btn-ghost">Accueil</a>
      </div>
    </section>
  );
}
