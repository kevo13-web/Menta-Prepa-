"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BookOpen, CalendarDays, CheckCircle2, Circle, Target, TimerReset, TrendingUp } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { PremiumButton } from "@/components/PremiumButton";
import { ReviewSession } from "@/components/ReviewSession";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

// Tableau de bord calculé à partir des vraies données de l'élève :
// planning enregistré (user_progress « planning-ai-current ») et fiches (study_sheets).
const PROGRESS_KEY = "planning-ai-current";

type Block = {
  id: string;
  label: string;
  time: string;
  duration: number;
  type: string;
  subject?: string;
};

type Day = { day: string; date?: string; focus?: string; blocks: Block[] };

type Persisted = {
  plan?: { priority?: string; days?: Day[] };
  completedIds?: string[];
  inputs?: { deadlines?: string; goal?: string };
};

type Sheet = { id: string; title: string; subject: string; mastery: number };

type State =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "ready"; saved: Persisted | null; sheets: Sheet[]; remembered: Remembered[] };

// Échéances retenues par le coach (table learner_memory, kind « echeance »).
type Remembered = { id: string; subject: string; content: string; due_on: string };

const weekdayIndex: Record<string, number> = { lundi: 0, mardi: 1, mercredi: 2, jeudi: 3, vendredi: 4, samedi: 5, dimanche: 6 };

function isWork(block: Block) {
  return block.type !== "cours" && block.type !== "repos";
}

function minutesLabel(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = Math.round(total % 60);
  if (!hours) return `${minutes} min`;
  return minutes ? `${hours} h ${String(minutes).padStart(2, "0")}` : `${hours} h`;
}

function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function findToday(days: Day[]) {
  const now = new Date();
  const exact = days.find((day) => String(day.date || "").includes(localDateKey(now)));
  if (exact) return exact;
  const current = (now.getDay() + 6) % 7;
  return days.find((day) => weekdayIndex[day.day.toLowerCase()] === current) || null;
}

function shortDay(day: string) {
  const label = day.trim();
  return label.slice(0, 3).replace(/^./, (letter) => letter.toUpperCase());
}

export function StudentDashboard() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (!cancelled) setState({ status: "anonymous" });
        return;
      }
      const [progress, sheets, remembered] = await Promise.all([
        supabase.from("user_progress").select("value").eq("user_id", user.id).eq("key", PROGRESS_KEY).maybeSingle(),
        supabase.from("study_sheets").select("id, title, subject, mastery").eq("user_id", user.id).order("mastery", { ascending: true }).limit(200),
        supabase.from("learner_memory").select("id, subject, content, due_on").eq("user_id", user.id).eq("status", "active").eq("kind", "echeance").gte("due_on", localDateKey()).order("due_on").limit(6),
      ]);
      if (!cancelled) {
        setState({ status: "ready", saved: (progress.data?.value as Persisted | null) ?? null, sheets: (sheets.data as Sheet[] | null) ?? [], remembered: (remembered.data as Remembered[] | null) ?? [] });
      }
    };
    void load();
    return () => { cancelled = true; };
  }, []);

  const stats = useMemo(() => {
    if (state.status !== "ready") return null;
    const days = state.saved?.plan?.days ?? [];
    const done = new Set(state.saved?.completedIds ?? []);
    const workBlocks = days.flatMap((day) => day.blocks.filter(isWork));
    const doneBlocks = workBlocks.filter((block) => done.has(block.id));
    const plannedMinutes = workBlocks.reduce((sum, block) => sum + (Number(block.duration) || 0), 0);
    const doneMinutes = doneBlocks.reduce((sum, block) => sum + (Number(block.duration) || 0), 0);

    const bars = days.map((day) => {
      const work = day.blocks.filter(isWork);
      const planned = work.reduce((sum, block) => sum + (Number(block.duration) || 0), 0);
      const achieved = work.filter((block) => done.has(block.id)).reduce((sum, block) => sum + (Number(block.duration) || 0), 0);
      return { day: shortDay(day.day), planned, achieved };
    });

    const remainingBySubject = new Map<string, number>();
    workBlocks.filter((block) => !done.has(block.id)).forEach((block) => {
      const subject = block.subject?.trim() || "Autre";
      remainingBySubject.set(subject, (remainingBySubject.get(subject) || 0) + (Number(block.duration) || 0));
    });
    const priorities = [...remainingBySubject.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3);

    const deadlines = String(state.saved?.inputs?.deadlines || "")
      .split(/[\n;,]+/)
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 5);
    const remembered = state.remembered.map((item) => ({
      id: item.id,
      label: item.content,
      when: new Date(`${item.due_on}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }),
    }));

    const today = findToday(days);
    const todayBlocks = today ? today.blocks.filter(isWork) : [];

    const sheets = state.sheets;
    const averageMastery = sheets.length ? Math.round(sheets.reduce((sum, sheet) => sum + sheet.mastery, 0) / sheets.length) : 0;
    const mastered = sheets.filter((sheet) => sheet.mastery >= 80).length;
    const toReview = sheets.filter((sheet) => sheet.mastery < 80).slice(0, 3);

    return {
      hasPlan: workBlocks.length > 0,
      progress: workBlocks.length ? Math.round((doneBlocks.length / workBlocks.length) * 100) : 0,
      doneCount: doneBlocks.length,
      workCount: workBlocks.length,
      plannedMinutes,
      doneMinutes,
      bars,
      priorities,
      deadlines,
      remembered,
      todayBlocks,
      done,
      sheetCount: sheets.length,
      averageMastery,
      mastered,
      toReview,
    };
  }, [state]);

  if (state.status === "loading") {
    return <GlassCard className="text-sm text-muted">Chargement de ta semaine…</GlassCard>;
  }

  if (state.status === "anonymous" || !stats) {
    return (
      <GlassCard className="mx-auto max-w-2xl p-8 text-center sm:p-10">
        <TrendingUp className="mx-auto h-7 w-7 text-mint" />
        <h2 className="mt-4 font-serif text-2xl font-semibold text-frost">Ton tableau de bord se remplit avec ton travail.</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
          Connecte-toi pour retrouver l’avancement de ton planning, le temps de travail fait et tes fiches à revoir.
        </p>
        <PremiumButton href="/auth" className="mt-6">Se connecter</PremiumButton>
      </GlassCard>
    );
  }

  const maxMinutes = Math.max(60, ...stats.bars.map((bar) => bar.planned));

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
      <div className="grid content-start gap-5">
        <ReviewSession />

        {!stats.hasPlan ? (
          <GlassCard className="p-6">
            <h2 className="font-serif text-xl font-semibold text-frost">Tu n’as pas encore de planning cette semaine.</h2>
            <p className="mt-2 text-sm leading-6 text-muted">Génère ton planning : ta progression, ton temps de travail et tes priorités s’afficheront ici.</p>
            <PremiumButton href="/planning" className="mt-5">Créer mon planning</PremiumButton>
          </GlassCard>
        ) : null}

        <div className="grid gap-4 md:grid-cols-3">
          <GlassCard>
            <TrendingUp className="mb-5 h-6 w-6 text-mint" />
            <p className="text-sm text-muted">Progression de la semaine</p>
            <p className="mt-2 font-serif text-4xl font-semibold text-frost">{stats.progress}%</p>
            <div className="mt-5 h-2 rounded-full bg-[#FEFEFD]">
              <div className="h-full rounded-full bg-gradient-to-r from-[#1F6B56] to-[#F3F0EB]" style={{ width: `${stats.progress}%` }} />
            </div>
            <p className="mt-3 text-sm text-muted">{stats.doneCount} séance{stats.doneCount > 1 ? "s" : ""} sur {stats.workCount}</p>
          </GlassCard>
          <GlassCard>
            <TimerReset className="mb-5 h-6 w-6 text-mint" />
            <p className="text-sm text-muted">Temps de travail fait</p>
            <p className="mt-2 font-serif text-4xl font-semibold text-frost">{minutesLabel(stats.doneMinutes)}</p>
            <p className="mt-5 text-sm text-muted">sur {minutesLabel(stats.plannedMinutes)} prévues</p>
          </GlassCard>
          <GlassCard>
            <BookOpen className="mb-5 h-6 w-6 text-sage" />
            <p className="text-sm text-muted">Maîtrise des fiches</p>
            <p className="mt-2 font-serif text-4xl font-semibold text-frost">{stats.sheetCount ? `${stats.averageMastery}%` : "—"}</p>
            <p className="mt-5 text-sm text-muted">
              {stats.sheetCount ? `${stats.mastered} fiche${stats.mastered > 1 ? "s" : ""} maîtrisée${stats.mastered > 1 ? "s" : ""} sur ${stats.sheetCount}` : "Aucune fiche pour l’instant"}
            </p>
          </GlassCard>
        </div>

        {stats.hasPlan ? (
          <GlassCard>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-mint">Ta semaine</p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-frost">Prévu et fait, jour par jour</h2>
              </div>
              <p className="flex items-center gap-4 text-xs text-muted">
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#E4DED2]" />Prévu</span>
                <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#1F6B56]" />Fait</span>
              </p>
            </div>
            <div className="mt-8 flex h-64 items-end gap-3 rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF]/55 p-4">
              {stats.bars.map((bar, index) => (
                <div key={`${bar.day}-${index}`} className="flex h-full flex-1 flex-col justify-end gap-3" title={`${minutesLabel(bar.achieved)} faites sur ${minutesLabel(bar.planned)}`}>
                  <div className="relative w-full rounded-t-[4px] bg-[#E4DED2]" style={{ height: `${(bar.planned / maxMinutes) * 100}%` }}>
                    <div className="absolute inset-x-0 bottom-0 rounded-t-[4px] bg-[#1F6B56]" style={{ height: bar.planned ? `${(bar.achieved / bar.planned) * 100}%` : 0 }} />
                  </div>
                  <div className="text-center text-xs text-muted">{bar.day}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        ) : null}

        {stats.priorities.length ? (
          <GlassCard>
            <div className="mb-5 flex items-center gap-3">
              <Target className="h-5 w-5 text-mint" />
              <h2 className="font-serif text-xl font-semibold text-frost">Ce qu’il te reste cette semaine</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {stats.priorities.map(([subject, minutes]) => (
                <div key={subject} className="rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6]/90 p-4">
                  <p className="font-medium text-frost">{subject}</p>
                  <p className="mt-1 text-xs text-muted">{minutesLabel(minutes)} restantes</p>
                </div>
              ))}
            </div>
          </GlassCard>
        ) : null}
      </div>

      <aside className="grid content-start gap-5">
        <GlassCard>
          <div className="mb-5 flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 text-mint" />
            <h2 className="font-serif text-xl font-semibold text-frost">Aujourd’hui</h2>
          </div>
          {stats.todayBlocks.length ? (
            <div className="grid gap-3">
              {stats.todayBlocks.map((block) => {
                const isDone = stats.done.has(block.id);
                return (
                  <div key={block.id} className="flex items-start gap-3 rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF]/60 p-3 text-sm text-frost">
                    {isDone ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted" />}
                    <span className={cn(isDone && "text-muted line-through")}>
                      {block.label}
                      <span className="block text-xs text-muted">{block.time} · {minutesLabel(Number(block.duration) || 0)}</span>
                    </span>
                  </div>
                );
              })}
              <Link href="/planning" className="mt-1 text-sm font-semibold text-mint hover:underline">Cocher mes séances dans le planning →</Link>
            </div>
          ) : (
            <p className="text-sm leading-6 text-muted">Aucune séance de travail prévue aujourd’hui.</p>
          )}
        </GlassCard>

        <GlassCard>
          <div className="mb-5 flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-mint" />
            <h2 className="font-serif text-xl font-semibold text-frost">Tes échéances</h2>
          </div>
          {stats.deadlines.length || stats.remembered.length ? (
            <div className="grid gap-3">
              {stats.remembered.map((item) => (
                <div key={item.id} className="rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF]/60 p-3 text-sm text-frost" title="Retenue par le coach">
                  {item.label}
                  <span className="block text-xs text-muted">{item.when} · retenue par le coach</span>
                </div>
              ))}
              {stats.deadlines.map((deadline) => (
                <div key={deadline} className="rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF]/60 p-3 text-sm text-frost">{deadline}</div>
              ))}
            </div>
          ) : (
            <p className="text-sm leading-6 text-muted">Ajoute tes khôlles, DS et devoirs dans le planning pour les voir ici.</p>
          )}
        </GlassCard>

        <GlassCard>
          <div className="mb-5 flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-mint" />
            <h2 className="font-serif text-xl font-semibold text-frost">Fiches à revoir</h2>
          </div>
          {stats.toReview.length ? (
            <div className="grid gap-3">
              {stats.toReview.map((sheet) => (
                <Link key={sheet.id} href={`/fiches/${sheet.id}`} className="rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF]/60 p-3 text-sm text-frost transition hover:bg-[#FFFFFF]/85">
                  {sheet.title}
                  <span className="block text-xs text-muted">{sheet.subject} · maîtrise {sheet.mastery}%</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm leading-6 text-muted">
              {stats.sheetCount ? "Toutes tes fiches sont maîtrisées. Bravo !" : <>Crée une fiche depuis ton cours pour la retrouver ici. <Link href="/fiches/creer" className="font-semibold text-mint hover:underline">Créer une fiche →</Link></>}
            </p>
          )}
        </GlassCard>
      </aside>
    </div>
  );
}
