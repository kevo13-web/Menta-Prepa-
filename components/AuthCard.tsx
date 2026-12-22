import type { ReactNode } from "react";

/** Carte centrée des pages liées au mot de passe. */
export function AuthCard({ title, intro, error, message, children }: { title: string; intro: string; error: string | null; message?: string | null; children: ReactNode }) {
  return (
    <section className="min-h-screen bg-paper px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-lg space-y-5">
        {error ? <p role="alert" className="rounded-[4px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p> : null}
        {message ? <p role="status" className="rounded-[4px] border border-line bg-surface px-4 py-3 text-sm leading-6 text-fg2">{message}</p> : null}
        <div className="rounded-[4px] border border-line bg-surface/75 p-5 shadow-[0_24px_70px_rgba(var(--c-shade),0.12)] sm:p-8">
          <h1 className="display-serif text-3xl font-medium text-frost">{title}</h1>
          <p className="mb-6 mt-3 text-sm leading-6 text-muted">{intro}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
