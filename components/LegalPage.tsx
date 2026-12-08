import type { ReactNode } from "react";
import { legal } from "@/data/legal";

export function ToComplete({ value, label }: { value: string; label: string }) {
  if (value.trim()) return <>{value}</>;
  return (
    <mark className="rounded bg-[#fde68a] px-1.5 py-0.5 font-semibold text-[#7c2d12]">[À compléter : {label}]</mark>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="display-serif text-2xl font-semibold text-frost">{title}</h2>
      <div className="mt-4 grid gap-3 text-sm leading-7 text-[#41566b] [&_a]:text-[#2f5f8f] [&_a]:underline [&_a]:underline-offset-2 [&_li]:ml-5 [&_li]:list-disc">
        {children}
      </div>
    </section>
  );
}

export function LegalPage({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-3xl rounded-[28px] border border-[#d6e1e8] bg-white/70 px-6 py-10 shadow-[0_18px_55px_rgba(53,82,110,0.07)] sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#5b7e9c]">Informations légales</p>
        <h1 className="display-serif mt-3 text-4xl font-medium leading-tight text-[#15314f] sm:text-5xl">{title}</h1>
        <p className="mt-3 text-xs text-muted">Dernière mise à jour : {legal.lastUpdated}</p>
        {intro ? <p className="mt-6 text-base leading-7 text-[#52687b]">{intro}</p> : null}
        {children}
      </article>
    </section>
  );
}
