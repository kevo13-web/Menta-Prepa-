"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BookOpen, Clock, X } from "lucide-react";
import { adviceSections } from "@/data/adviceArticles";
import { cn } from "@/lib/utils";
import { useDialog } from "@/lib/useDialog";

type Article = (typeof adviceSections)[number]["articles"][number] & {
  category: string;
};

export function AdviceExplorer() {
  const categories = ["Tous", ...adviceSections.map((section) => section.category)];
  const [active, setActive] = useState("Tous");
  const [selected, setSelected] = useState<Article | null>(null);
  const dialogRef = useDialog<HTMLElement>(Boolean(selected), () => setSelected(null));

  /* la catégorie choisie vit dans l'URL (?categorie=…) pour être partageable */
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("categorie");
    if (fromUrl && categories.includes(fromUrl)) setActive(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chooseCategory = (category: string) => {
    setActive(category);
    const url = new URL(window.location.href);
    if (category === "Tous") url.searchParams.delete("categorie");
    else url.searchParams.set("categorie", category);
    window.history.replaceState(window.history.state, "", url);
  };

  const articles = useMemo(() => {
    return adviceSections.flatMap((section) =>
      section.articles.map((article) => ({ ...article, category: section.category })),
    );
  }, []);

  const visibleArticles = active === "Tous" ? articles : articles.filter((article) => article.category === active);

  return (
    <>
      <div className="rounded-[4px] border border-line bg-surface/60 p-3 shadow-[0_12px_35px_rgba(var(--c-shade),0.05)]">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => chooseCategory(category)}
              aria-pressed={active === category}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm transition",
                active === category
                  ? "border-line bg-surface text-frost"
                  : "border-line bg-paper text-muted hover:border-line hover:text-frost",
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visibleArticles.map((article, index) => (
          <motion.article
            key={`${article.category}-${article.title}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.035 }}
            className="group rounded-[4px] border border-line bg-paper/95 p-6 shadow-[0_12px_35px_rgba(var(--c-shade),0.05)] transition duration-300 motion-safe:hover:-translate-y-1 hover:border-line hover:shadow-[0_18px_45px_rgba(var(--c-shade),0.09)]"
          >
            <div className="mb-6 flex items-center justify-between gap-3">
              <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted">
                {article.category}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted">
                <Clock className="h-3.5 w-3.5" />
                {article.readTime}
              </span>
            </div>
            <span className="flex h-11 w-11 items-center justify-center rounded-[4px] bg-surface text-muted">
              <BookOpen className="h-5 w-5" />
            </span>
            <h3 className="mt-5 font-serif text-2xl font-semibold leading-tight text-frost">{article.title}</h3>
            <p className="mt-4 min-h-20 text-sm leading-6 text-muted">{article.summary}</p>
            <button
              type="button"
              onClick={() => setSelected(article)}
              aria-label={`Lire « ${article.title} »`}
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface/60 px-4 py-2 text-sm font-semibold text-frost transition group-hover:border-line group-hover:bg-surface"
            >
              Lire
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </motion.article>
        ))}
      </div>

      <AnimatePresence>
        {selected ? (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-surface2/28 px-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(event) => { if (event.target === event.currentTarget) setSelected(null); }}
          >
            <motion.article
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="conseil-titre"
              tabIndex={-1}
              initial={{ scale: 0.96, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 20 }}
              data-lenis-prevent className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-[4px] border border-line bg-paper p-7 shadow-[0_30px_100px_rgba(var(--c-info),0.2)] sm:p-9"
            >
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-frost"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">{selected.category}</p>
              <h2 id="conseil-titre" className="mt-4 max-w-xl font-serif text-3xl font-semibold text-frost">{selected.title}</h2>
              <p className="mt-4 text-muted">{selected.summary}</p>
              <div className="mt-7 space-y-6 border-t border-line pt-6 text-sm leading-7 text-frost/85">
                {selected.sections.map((block, blockIndex) => (
                  <div key={blockIndex} className="space-y-3">
                    {block.heading ? <h3 className="font-serif text-lg font-semibold text-frost">{block.heading}</h3> : null}
                    {block.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
                  </div>
                ))}
              </div>
              <div className="mt-8 rounded-[4px] border border-line bg-surface/70 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">À retenir</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-frost/85">
                  {selected.keyPoints.map((point) => <li key={point} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{point}</li>)}
                </ul>
              </div>
            </motion.article>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
