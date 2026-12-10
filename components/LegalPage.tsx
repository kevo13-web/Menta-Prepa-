import Link from "next/link";

/* Mise en page sobre et lisible pour les pages légales. */
export function LegalPage({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated: string; children: React.ReactNode }) {
  return (
    <section className="px-4 pb-24 pt-32 sm:px-6 lg:px-8">
      <article className="legal mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-mint">{eyebrow}</p>
        <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight text-frost sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted">Dernière mise à jour : {updated}</p>
        <div className="mt-10 space-y-8 text-[15px] leading-7 text-frost/85">{children}</div>
        <nav className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#E4DED2] pt-6 text-sm text-muted" aria-label="Informations légales">
          <Link href="/mentions-legales" className="hover:text-frost">Mentions légales</Link>
          <Link href="/conditions" className="hover:text-frost">Conditions d’utilisation et de vente</Link>
          <Link href="/confidentialite" className="hover:text-frost">Politique de confidentialité</Link>
          <Link href="/faq" className="hover:text-frost">FAQ</Link>
        </nav>
      </article>
    </section>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-serif text-2xl font-semibold text-frost">{title}</h2>
      {children}
    </section>
  );
}

/* Information que l'éditeur du site doit compléter avant la mise en ligne. */
export function ToFill({ children }: { children: React.ReactNode }) {
  return <mark className="rounded-[3px] bg-[#1F6B56]/15 px-1.5 py-0.5 font-medium text-[#1F6B56]">[À compléter : {children}]</mark>;
}
