import type { Metadata } from "next";
import Link from "next/link";
import { Camera, FileText, Link2, Sparkles, Type } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ResourceLibrary } from "@/components/ResourceLibrary";

export const metadata: Metadata = {
  title: "Fiches & Méthodes | Menta Prépa",
};

export default function FichesPage() {
  return (
    <>
      <PageHero
        eyebrow="Fiches & Méthodes"
        title="Une bibliothèque pour ficher moins, retenir mieux et répondre plus précisément."
        description="Crée tes propres fiches à partir de tes vrais cours, puis transforme-les en rappel actif et en quiz de maîtrise."
      />
      <section className="px-4 pb-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 overflow-hidden rounded-[4px] border border-line/15 bg-gradient-to-r from-paper via-surface to-surface p-6 shadow-[0_18px_55px_rgba(var(--c-shade),.08)] sm:p-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-line px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-muted shadow-sm">
                  <Sparkles className="h-3.5 w-3.5" /> Créer avec Menta AI
                </div>
                <h2 className="mt-4 display-serif text-3xl font-semibold text-fg2 sm:text-4xl">Transforme ton cours en vraie fiche de révision.</h2>
                <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-muted">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-line px-3 py-1.5"><Camera className="h-3.5 w-3.5 text-info" /> Photo</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-line px-3 py-1.5"><FileText className="h-3.5 w-3.5 text-warn" /> PDF</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-line px-3 py-1.5"><Type className="h-3.5 w-3.5 text-muted" /> Texte</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-line px-3 py-1.5"><Link2 className="h-3.5 w-3.5 text-sun" /> URL</span>
                </div>
              </div>
              <Link href="/fiches/creer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[4px] bg-accent px-6 py-3 text-sm font-semibold text-on-accent shadow-[0_12px_30px_rgba(var(--c-info),.25)] transition hover:-translate-y-0.5 hover:bg-accent">
                <Sparkles className="h-4 w-4" /> Créer une fiche
              </Link>
            </div>
          </div>

          <ResourceLibrary />
        </div>
      </section>
    </>
  );
}
