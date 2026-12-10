"use client";

import { ActiveRecallQuiz } from "@/components/ActiveRecallQuiz";
import { evilDemoSheet } from "@/data/evilStudy";
import { BookOpen, Brain, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function EvilStudyPage() {
  const [mode, setMode] = useState<"read" | "quiz">("read");

  return (
    <section className="min-h-screen px-4 pb-20 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Link href="/fiches" className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#FFFFFF]/70 px-4 text-sm font-semibold text-[#676156] shadow-sm backdrop-blur-xl">
          <ChevronLeft className="h-4 w-4" /> Retour aux fiches
        </Link>

        <div className="mt-5 overflow-hidden rounded-[4px] border border-[#E4DED2]/12 bg-[#FFFFFF]/82 shadow-[0_24px_70px_rgba(40, 34, 24, .10)] backdrop-blur-2xl">
          <div className="border-b border-[#E4DED2]/10 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-[#3150C2]">
              <span>Philosophie</span><span>·</span><span>Fiche conceptuelle</span><span>·</span><span>Doctorat</span>
              <span className="rounded-full bg-[#1F6B56] px-2 py-0.5 text-ink">Fiche d’exemple</span>
            </div>
            <h1 className="mt-3 display-serif max-w-4xl text-4xl font-semibold leading-tight text-[#33312B] sm:text-5xl">{evilDemoSheet.title}</h1>
            <p className="mt-4 max-w-3xl text-sm leading-6 text-[#575248]">{evilDemoSheet.subtitle}</p>

            <div className="mt-6 grid max-w-xl grid-cols-2 gap-2 rounded-[4px] bg-[#FAF8F6] p-1.5">
              <button type="button" onClick={() => setMode("read")} className={`min-h-11 rounded-[4px] px-4 text-sm font-semibold transition ${mode === "read" ? "bg-[#FFFFFF] text-[#3D3A33] shadow-sm" : "text-[#5C574D]"}`}>
                <span className="inline-flex items-center gap-2"><BookOpen className="h-4 w-4" /> Lire la fiche</span>
              </button>
              <button type="button" onClick={() => setMode("quiz")} className={`min-h-11 rounded-[4px] px-4 text-sm font-semibold transition ${mode === "quiz" ? "bg-[#1F6B56] text-ink shadow-sm" : "text-[#676156]"}`}>
                <span className="inline-flex items-center gap-2"><Brain className="h-4 w-4" /> Tester mes connaissances</span>
              </button>
            </div>
          </div>

          {mode === "quiz" && evilDemoSheet.quiz ? (
            <div className="min-h-[650px] p-6 sm:p-8">
              <div className="mx-auto h-[640px] max-w-3xl">
                <ActiveRecallQuiz questions={evilDemoSheet.quiz} title={evilDemoSheet.title} />
              </div>
            </div>
          ) : (
            <article className="mx-auto max-w-4xl p-6 text-[#3F3C35] sm:p-8">
              <div className="mb-8 rounded-[4px] border border-[#1C8468]/22 bg-[#FBFAF9] p-5">
                <div className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#19755C]">Thèse directrice</div>
                <p className="text-sm leading-7">{evilDemoSheet.thesis}</p>
              </div>

              {evilDemoSheet.sections?.map((section) => (
                <section key={section.title} className="mb-9">
                  <h2 className="display-serif text-2xl font-semibold leading-snug text-[#37342E]">{section.title}</h2>
                  <div className="mt-4 space-y-4">
                    {section.paragraphs.map((paragraph) => <p key={paragraph.slice(0, 80)} className="text-[15px] leading-7 text-[#46423A]">{paragraph}</p>)}
                  </div>
                  {section.points ? (
                    <ul className="mt-5 space-y-2 rounded-[4px] bg-[#F9F8F5] p-5 text-sm leading-6 text-[#4B473F]">
                      {section.points.map((point) => <li key={point} className="flex gap-2"><span className="mt-1 text-[#3150C2]">◆</span><span>{point}</span></li>)}
                    </ul>
                  ) : null}
                  {section.reference ? <p className="mt-3 text-xs italic leading-5 text-[#655F54]">Références : {section.reference}</p> : null}
                </section>
              ))}

              {evilDemoSheet.distinctions ? (
                <section className="mb-8 rounded-[4px] border border-[#9E7412]/35 bg-[#FBFAF9] p-5">
                  <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-[#AB7D13]">Distinctions à maîtriser</h2>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-[#444039]">
                    {evilDemoSheet.distinctions.map((item) => <li key={item} className="flex gap-2"><span className="text-[#AB7E14]">—</span><span>{item}</span></li>)}
                  </ul>
                </section>
              ) : null}

              <button type="button" onClick={() => setMode("quiz")} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-[4px] bg-[#1F6B56] px-5 py-3 text-sm font-semibold text-[#F8F7F4] shadow-sm transition hover:bg-[#1A5B49]">
                <Brain className="h-4 w-4" /> Fermer la fiche et lancer le test actif
              </button>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}