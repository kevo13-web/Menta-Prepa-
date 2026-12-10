"use client";

import { ActiveRecallQuiz } from "@/components/ActiveRecallQuiz";
import type { FocusSheet } from "@/data/evilStudy";
import { createClient } from "@/lib/supabase/client";
import {
  BookOpen,
  Brain,
  CheckCircle2,
  Folder,
  Heart,
  ListTree,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type SheetMeta = {
  sourceType?: string;
  sourceLabel?: string | null;
  chapter?: string | null;
  folder?: string | null;
  favorite?: boolean;
  mastery?: number;
};

const sourceLabels: Record<string, string> = {
  photo: "Photo de cours",
  pdf: "PDF",
  text: "Texte personnel",
  url: "Source web",
};

function readQuizMastery(sheet: FocusSheet, fallback: number) {
  if (typeof window === "undefined" || !sheet.quiz?.length) return fallback;
  const key = `menta-active-recall-v1:${sheet.quiz.map((question) => question.id).join("|")}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const saved = JSON.parse(raw) as { mastered?: number[]; finished?: boolean };
    if (saved.finished) return 100;
    const mastered = Array.isArray(saved.mastered) ? saved.mastered.length : 0;
    return Math.max(fallback, Math.round((mastered / sheet.quiz.length) * 100));
  } catch {
    return fallback;
  }
}

export function GeneratedSheetView({ sheet, meta = {} }: { sheet: FocusSheet; meta?: SheetMeta }) {
  const [mode, setMode] = useState<"read" | "quiz">("read");
  const [favorite, setFavorite] = useState(Boolean(meta.favorite));
  const [mastery, setMastery] = useState(meta.mastery || 0);

  const source = sourceLabels[meta.sourceType || ""] || meta.sourceType || "Source personnelle";
  const sectionCount = sheet.sections?.length || 0;

  const masteryCopy = useMemo(() => {
    if (mastery >= 80) return "Maîtrise solide";
    if (mastery >= 40) return "En progression";
    if (mastery > 0) return "À consolider";
    return "À commencer";
  }, [mastery]);

  async function syncMastery() {
    const next = readQuizMastery(sheet, mastery);
    if (next === mastery) return;
    setMastery(next);
    const supabase = createClient();
    await supabase.from("study_sheets").update({ mastery: next }).eq("id", sheet.id);
  }

  useEffect(() => {
    void syncMastery();
    const onFocus = () => void syncMastery();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
    // The current mastery value is intentionally synchronized from local quiz progress.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet.id]);

  function changeMode(next: "read" | "quiz") {
    if (mode === "quiz" && next === "read") void syncMastery();
    setMode(next);
  }

  async function toggleFavorite() {
    const next = !favorite;
    setFavorite(next);
    const supabase = createClient();
    const { error } = await supabase.from("study_sheets").update({ favorite: next }).eq("id", sheet.id);
    if (error) setFavorite(!next);
  }

  return (
    <div className="overflow-hidden rounded-[4px] border border-[#E4DED2]/12 bg-[#FFFFFF]/86 shadow-[0_28px_90px_rgba(40, 34, 24, .12)] backdrop-blur-2xl">
      <header className="relative overflow-hidden border-b border-[#E4DED2]/10 bg-gradient-to-br from-[#FBFAF8] via-[#FFFFFF] to-[#FBFAF9] p-6 sm:p-9 lg:p-11">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#F0EDE7]/20 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-[36%] h-60 w-60 rounded-full bg-[#219B7A]/18 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[-110px] right-[8%] h-56 w-56 rounded-full bg-[#EFECE5]/14 blur-3xl" />

        <div className="relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-4xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#1F6B56] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.17em] text-ink shadow-[0_8px_22px_rgba(49, 80, 194, .2)]">
                  <Sparkles className="h-3.5 w-3.5" /> Menta AI
                </span>
                <span className="rounded-full bg-[#FFFFFF]/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-[#676156] shadow-sm">{sheet.subject}</span>
                <span className="rounded-full bg-[#FFFFFF]/75 px-3 py-1.5 text-[10px] font-semibold text-[#5D584E]">{source}</span>
              </div>

              <h1 className="mt-5 display-serif text-4xl font-semibold leading-[1.06] text-[#33312B] sm:text-5xl lg:text-[3.55rem]">{sheet.title}</h1>
              {sheet.subtitle ? <p className="mt-5 max-w-3xl text-[15px] leading-7 text-[#565148]">{sheet.subtitle}</p> : null}

              <div className="mt-5 flex flex-wrap gap-2">
                {meta.folder ? <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1C8468]/18 bg-[#FBFAF9] px-3 py-1.5 text-xs font-semibold text-[#19765D]"><Folder className="h-3.5 w-3.5" /> {meta.folder}</span> : null}
                {meta.chapter ? <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9E7412]/28 bg-[#FBFAF8] px-3 py-1.5 text-xs font-semibold text-[#AB7D13]">Chapitre · {meta.chapter}</span> : null}
                {meta.sourceLabel ? <span className="max-w-full truncate rounded-full border border-[#E4DED2] bg-[#FFFFFF]/72 px-3 py-1.5 text-xs font-medium text-[#605B50]">Source · {meta.sourceLabel}</span> : null}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 lg:flex-col lg:items-stretch">
              <button
                type="button"
                onClick={() => void toggleFavorite()}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border px-4 text-sm font-semibold shadow-sm transition hover:-translate-y-0.5 ${favorite ? "border-[#B8512C]/30 bg-[#FBFAF8] text-[#CF5D34]" : "border-frost bg-[#FFFFFF]/80 text-[#59544A] hover:text-[#CF5D34]"}`}
              >
                <Heart className={`h-4 w-4 ${favorite ? "fill-current" : ""}`} /> {favorite ? "Favori" : "Ajouter aux favoris"}
              </button>
              <Link href="/focus" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] border border-frost bg-[#FFFFFF]/80 px-4 text-sm font-semibold text-[#676156] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#FFFFFF]">
                <Timer className="h-4 w-4" /> Ouvrir en Focus
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[4px] border border-frost/10 bg-[#FFFFFF]/65 p-4 shadow-sm backdrop-blur-xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-[#3353C9]"><Target className="h-4 w-4" /> Maîtrise</div>
              <div className="mt-3 flex items-end justify-between gap-3"><span className="text-3xl font-bold text-[#393630]">{mastery}%</span><span className="pb-1 text-xs font-semibold text-[#5F5A4F]">{masteryCopy}</span></div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#ECE8E0]"><div className="h-full rounded-full bg-gradient-to-r from-[#9FC9B9] via-[#4E9A82] to-[#1F6B56] transition-all duration-700" style={{ width: `${mastery}%` }} /></div>
            </div>
            <div className="rounded-[4px] border border-frost/10 bg-[#FFFFFF]/65 p-4 shadow-sm backdrop-blur-xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-[#19755C]"><ListTree className="h-4 w-4" /> Structure</div>
              <p className="mt-3 text-3xl font-bold text-[#393630]">{sectionCount}</p>
              <p className="mt-1 text-xs font-semibold text-[#5F5A4F]">partie{sectionCount > 1 ? "s" : ""} structurée{sectionCount > 1 ? "s" : ""}</p>
            </div>
            <div className="rounded-[4px] border border-frost/10 bg-[#FFFFFF]/65 p-4 shadow-sm backdrop-blur-xl">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-[#5D584E]"><Brain className="h-4 w-4" /> Rappel actif</div>
              <p className="mt-3 text-3xl font-bold text-[#393630]">{sheet.quiz?.length || 0}</p>
              <p className="mt-1 text-xs font-semibold text-[#5F5A4F]">question{(sheet.quiz?.length || 0) > 1 ? "s" : ""} avec correction IA</p>
            </div>
          </div>

          <div className="mt-7 grid max-w-2xl grid-cols-2 gap-2 rounded-[4px] bg-[#FFFFFF]/58 p-1.5 shadow-inner">
            <button type="button" onClick={() => changeMode("read")} className={`min-h-11 rounded-[4px] px-4 text-sm font-semibold transition ${mode === "read" ? "bg-[#FFFFFF] text-[#3D3A33] shadow-sm" : "text-[#5C574D] hover:text-[#48443C]"}`}>
              <span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4" /> Lire la fiche</span>
            </button>
            <button type="button" onClick={() => changeMode("quiz")} disabled={!sheet.quiz?.length} className={`min-h-11 rounded-[4px] px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${mode === "quiz" ? "bg-[#1F6B56] text-ink shadow-sm" : "text-[#676156] hover:bg-[#FFFFFF]/60"}`}>
              <span className="inline-flex items-center gap-2"><Brain className="h-4 w-4" /> Tester mes connaissances</span>
            </button>
          </div>
        </div>
      </header>

      {mode === "quiz" && sheet.quiz ? (
        <div className="min-h-[720px] bg-gradient-to-b from-[#F8F7F4] to-[#FFFFFF] p-5 sm:p-8 lg:p-10">
          <div className="mx-auto h-[690px] max-w-3xl rounded-[4px] border border-[#E4DED2]/10 bg-[#FFFFFF]/85 p-5 shadow-[0_18px_55px_rgba(40, 34, 24, .07)] sm:p-7">
            <ActiveRecallQuiz questions={sheet.quiz} title={sheet.title} />
          </div>
        </div>
      ) : (
        <div className="grid bg-[#F8F7F4] lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="hidden border-r border-[#E4DED2]/8 bg-[#F8F7F4]/70 p-6 lg:block">
            <div className="sticky top-28">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#676156]">Sommaire</p>
              <nav className="mt-4 space-y-1.5">
                {sheet.sections?.map((section, index) => (
                  <a key={section.title} href={`#sheet-section-${index}`} className="block rounded-[4px] px-3 py-2 text-xs font-medium leading-5 text-[#5D584E] transition hover:bg-[#FFFFFF] hover:text-[#3D3A33]">
                    <span className="mr-1.5 font-bold text-[#555047]">{String(index + 1).padStart(2, "0")}</span>{section.title.replace(/^[IVX]+\.\s*/, "")}
                  </a>
                ))}
              </nav>
              {sheet.quiz?.length ? (
                <button type="button" onClick={() => setMode("quiz")} className="mt-6 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[4px] bg-[#1F6B56] px-3 text-xs font-semibold text-ink shadow-sm">
                  <Brain className="h-4 w-4" /> Lancer le quiz
                </button>
              ) : null}
            </div>
          </aside>

          <article className="mx-auto w-full max-w-5xl p-5 text-[#3F3C35] sm:p-8 lg:p-11 xl:p-14">
            {sheet.thesis ? (
              <section className="mb-10 overflow-hidden rounded-[4px] border border-[#1C8468]/22 bg-gradient-to-br from-[#FBFAF9] via-[#F9F8F5] to-[#FFFFFF] p-5 shadow-[0_12px_38px_rgba(40, 34, 24, .07)] sm:p-7">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#19755C]"><CheckCircle2 className="h-4 w-4" /> À retenir</div>
                <p className="mt-4 display-serif text-xl font-medium leading-8 text-[#3D3A33] sm:text-2xl sm:leading-9">{sheet.thesis}</p>
              </section>
            ) : null}

            <div className="space-y-10">
              {sheet.sections?.map((section, index) => (
                <section id={`sheet-section-${index}`} key={section.title} className="scroll-mt-28 rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF] p-5 shadow-[0_14px_42px_rgba(40, 34, 24, .055)] sm:p-7 lg:p-8">
                  <div className="flex items-start gap-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[4px] bg-[#FAF8F6] text-xs font-bold text-[#3150C2]">{String(index + 1).padStart(2, "0")}</span>
                    <div className="min-w-0">
                      <h2 className="display-serif text-2xl font-semibold leading-snug text-[#37342E] sm:text-[1.75rem]">{section.title}</h2>
                      <div className="mt-5 space-y-4">{section.paragraphs.map((paragraph) => <p key={paragraph.slice(0, 80)} className="text-[15px] leading-7 text-[#46423A] sm:text-[15.5px] sm:leading-[1.9]">{paragraph}</p>)}</div>
                    </div>
                  </div>

                  {section.points?.length ? (
                    <div className="mt-6 rounded-[4px] border border-[#E4DED2]/8 bg-[#F9F8F5] p-4 sm:p-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#3150C2]">Points clés</p>
                      <ul className="mt-3 grid gap-2.5 text-sm leading-6 text-[#4B473F]">
                        {section.points.map((point) => <li key={point} className="flex gap-2.5"><span className="mt-1 text-[#3150C2]">◆</span><span>{point}</span></li>)}
                      </ul>
                    </div>
                  ) : null}
                  {section.reference ? <p className="mt-5 border-l-2 border-[#9E7412] pl-3 text-xs italic leading-5 text-[#655F54]">Références / repères : {section.reference}</p> : null}
                </section>
              ))}
            </div>

            {sheet.distinctions?.length ? (
              <section className="mt-10 rounded-[4px] border border-[#9E7412]/35 bg-gradient-to-br from-[#FBFAF8] to-[#F9F8F5] p-5 sm:p-7">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#AB7D13]"><Target className="h-4 w-4" /> Distinctions à maîtriser</div>
                <ul className="mt-5 grid gap-3 text-sm leading-6 text-[#444039] sm:grid-cols-2">
                  {sheet.distinctions.map((item) => <li key={item} className="rounded-[4px] bg-[#FFFFFF]/65 p-3.5 shadow-sm"><span className="mr-2 font-bold text-[#AB7E14]">—</span>{item}</li>)}
                </ul>
              </section>
            ) : null}

            {sheet.recall?.length ? (
              <section className="mt-10 rounded-[4px] border border-[#C2552E]/20 bg-[#FAF8F6] p-5 sm:p-7">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#CF5C33]"><Brain className="h-4 w-4" /> Avant le quiz</div>
                <h2 className="mt-2 display-serif text-2xl font-semibold text-[#413D36]">Peux-tu répondre sans regarder ?</h2>
                <ol className="mt-5 space-y-3 text-sm leading-6 text-[#46423B]">
                  {sheet.recall.map((question, index) => <li key={question} className="rounded-[4px] bg-[#FFFFFF]/55 p-3"><span className="mr-2 font-bold text-[#CF5C33]">{index + 1}.</span>{question}</li>)}
                </ol>
              </section>
            ) : null}

            {sheet.quiz?.length ? (
              <div className="mt-10 rounded-[4px] bg-gradient-to-r from-[#E2DCCF] to-[#E3DDD0] p-6 text-frost shadow-[0_20px_55px_rgba(49, 80, 194, .24)] sm:p-8">
                <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div><p className="text-xs font-bold uppercase tracking-[0.17em] text-frost/70">Passage à l'action</p><h2 className="mt-2 display-serif text-2xl font-semibold sm:text-3xl">Transforme la lecture en maîtrise.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-frost/75">Réponds de mémoire. L'IA distingue les réponses justes, presque justes et réellement à revoir.</p></div>
                  <button type="button" onClick={() => setMode("quiz")} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[4px] bg-[#FFFFFF] px-5 py-3 text-sm font-semibold text-[#676156] shadow-sm transition hover:scale-[1.02]"><Brain className="h-4 w-4" /> Tester ce que j'ai retenu</button>
                </div>
              </div>
            ) : null}
          </article>
        </div>
      )}
    </div>
  );
}
