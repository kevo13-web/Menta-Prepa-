"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarClock, Check, Lightbulb, RefreshCw, Repeat2, Sparkles, X } from "lucide-react";
import { GlassCard } from "@/components/GlassCard";
import { cn } from "@/lib/utils";

// Révisions espacées du jour : cartes créées par le coach à partir des notions
// fragiles de l'élève. Séance courte (8 cartes max), indice avant la vérification,
// et un trou de mémoire est présenté comme normal : c'est ce qu'on consolide.

type Card = { id: string; subject: string; notion: string; question: string; hint: string; check_hint: string; box: number; lapses: number };
type Data = { today: string; cards: Card[]; dueCount: number; upcoming: { day: string; count: number }[]; upcomingCount: number; masteredCount: number; deadlines: { id: string; subject: string; content: string; due_on: string }[] };
type Result = "retrouve" | "avec_indice" | "pas_encore";

const btn = "inline-flex min-h-10 items-center justify-center gap-2 rounded-[4px] px-4 py-2 text-sm font-semibold transition disabled:opacity-50";

function dayLabel(day: string, today: string) {
  const diff = Math.round((new Date(`${day}T12:00:00Z`).getTime() - new Date(`${today}T12:00:00Z`).getTime()) / 86400000);
  if (diff <= 0) return "aujourd’hui";
  if (diff === 1) return "demain";
  if (diff < 7) return new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "long", timeZone: "UTC" });
  return `le ${new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" })}`;
}

export function ReviewSession() {
  const [data, setData] = useState<Data | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [index, setIndex] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tally, setTally] = useState<Record<Result, number>>({ retrouve: 0, avec_indice: 0, pas_encore: 0 });
  const [feedback, setFeedback] = useState<string | null>(null);

  const pendingArchive = useRef<{ cardId: string; index: number; timer: number } | null>(null);
  const [undoable, setUndoable] = useState(false);
  const questionRef = useRef<HTMLParagraphElement>(null);
  const checkRef = useRef<HTMLDivElement>(null);

  const flushArchive = useCallback(() => {
    const pending = pendingArchive.current;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    pendingArchive.current = null;
    setUndoable(false);
    void fetch("/api/reviews", { method: "DELETE", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cardId: pending.cardId }) });
  }, []);

  /* si l'élève quitte la page pendant le délai, le retrait est quand même envoyé */
  useEffect(() => () => flushArchive(), [flushArchive]);

  const load = useCallback(async () => {
    const response = await fetch("/api/reviews", { cache: "no-store" });
    if (!response.ok) { setUnavailable(true); return; }
    setData(await response.json());
    setIndex(0); setHintShown(false); setChecking(false); setFeedback(null);
    setTally({ retrouve: 0, avec_indice: 0, pas_encore: 0 });
  }, []);

  useEffect(() => { void load(); }, [load]);

  if (unavailable) return null;
  if (!data) return <GlassCard className="text-sm text-muted">Chargement de tes révisions…</GlassCard>;

  const card = data.cards[index];
  const done = index >= data.cards.length;
  const reviewed = tally.retrouve + tally.avec_indice + tally.pas_encore;

  const grade = async (result: Result) => {
    if (!card || saving) return;
    setSaving(true);
    const response = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cardId: card.id, result }) });
    setSaving(false);
    if (!response.ok) { setFeedback("Impossible d’enregistrer pour le moment. Réessaie dans un instant."); return; }
    const { next } = await response.json();
    setTally((t) => ({ ...t, [result]: t[result] + 1 }));
    setFeedback(
      next?.status === "maitrisee" ? "Notion maîtrisée : elle sort de tes révisions. Bravo."
        : result === "retrouve" ? `Retrouvé. Prochain passage ${dayLabel(next.due_on, data.today)}, un peu plus tard qu’avant.`
        : result === "avec_indice" ? `Bien, avec l’indice. On la revoit ${dayLabel(next.due_on, data.today)}.`
        : `Normal : c’est exactement ce qu’on consolide. Relis la vérification, on la revoit ${dayLabel(next.due_on, data.today)}.`,
    );
    setIndex((i) => i + 1); setHintShown(false); setChecking(false);
  };

  /* retrait différé de quelques secondes : l'élève peut annuler */
  const archive = () => {
    if (!card || saving) return;
    flushArchive();
    const timer = window.setTimeout(flushArchive, 6000);
    pendingArchive.current = { cardId: card.id, index, timer };
    setUndoable(true);
    setFeedback("Carte retirée de tes révisions.");
    setIndex((i) => i + 1); setHintShown(false); setChecking(false);
  };

  const undoArchive = () => {
    const pending = pendingArchive.current;
    if (!pending) return;
    window.clearTimeout(pending.timer);
    pendingArchive.current = null;
    setUndoable(false);
    setFeedback("Carte remise dans tes révisions.");
    setIndex(pending.index);
    requestAnimationFrame(() => questionRef.current?.focus());
  };

  return (
    <GlassCard className="p-6 hover:translate-y-0">
      <div id="revisions" className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-mint">Révisions espacées</p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-frost">
            {data.dueCount ? `${data.dueCount} notion${data.dueCount > 1 ? "s" : ""} à revoir aujourd’hui` : "Rien à revoir aujourd’hui"}
          </h2>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted"><Repeat2 className="h-3.5 w-3.5" />{data.masteredCount} maîtrisée{data.masteredCount > 1 ? "s" : ""} · {data.upcomingCount} programmée{data.upcomingCount > 1 ? "s" : ""}</p>
      </div>

      <div role="status" aria-live="polite">
        {feedback ? (
          <p className="mt-4 flex flex-wrap items-center gap-3 rounded-[4px] bg-surface px-3 py-2 text-sm text-fg2">
            {feedback}
            {undoable ? <button type="button" onClick={undoArchive} className="font-semibold text-mint underline-offset-2 hover:underline">Annuler</button> : null}
          </p>
        ) : null}
      </div>

      {card ? (
        <div className="mt-5 rounded-[4px] border border-line bg-paper/90 p-5">
          <div className="flex items-center justify-between gap-3 text-xs text-muted">
            <span>{card.subject ? `${card.subject} · ` : ""}{card.notion}</span>
            <span>{index + 1} / {data.cards.length} · environ 1 min</span>
          </div>
          <p ref={questionRef} tabIndex={-1} className="mt-3 text-lg leading-7 text-frost focus:outline-none">{card.question}</p>
          {!checking ? <p className="mt-2 text-xs text-muted">Réponds de tête ou sur une feuille avant de vérifier. Un trou, ça arrive : c’est utile.</p> : null}
          {hintShown && card.hint ? <p className="mt-4 flex gap-2 rounded-[4px] bg-surface p-3 text-sm text-sun"><Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />{card.hint}</p> : null}
          {checking ? (
            <div ref={checkRef} tabIndex={-1} className="focus:outline-none">
              {card.check_hint ? <p className="mt-4 rounded-[4px] bg-surface p-3 text-sm leading-6 text-fg2"><span className="font-semibold text-frost">Pour vérifier : </span>{card.check_hint}</p> : null}
              <p className="mt-4 text-sm text-muted">Alors, comment ça s’est passé ?</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {!hintShown ? <button type="button" disabled={saving} onClick={() => grade("retrouve")} className={cn(btn, "bg-accent text-paper hover:bg-accent-strong")}><Check className="h-4 w-4" />Retrouvé</button> : null}
                <button type="button" disabled={saving} onClick={() => grade("avec_indice")} className={cn(btn, "border border-line bg-surface text-frost hover:bg-surface2")}>{hintShown ? "Retrouvé avec l’indice" : "En partie"}</button>
                <button type="button" disabled={saving} onClick={() => grade("pas_encore")} className={cn(btn, "border border-line bg-surface text-frost hover:bg-surface2")}>Pas encore</button>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex flex-wrap gap-2">
              {card.hint && !hintShown ? <button type="button" onClick={() => { setHintShown(true); requestAnimationFrame(() => questionRef.current?.focus()); }} className={cn(btn, "border border-line bg-surface text-frost hover:bg-surface2")}><Lightbulb className="h-4 w-4" />Un indice</button> : null}
              <button type="button" onClick={() => { setChecking(true); requestAnimationFrame(() => checkRef.current?.focus()); }} className={cn(btn, "bg-accent text-paper hover:bg-accent-strong")}>J’ai ma réponse, je vérifie</button>
            </div>
          )}
          <button type="button" disabled={saving} onClick={archive} className="mt-4 inline-flex items-center gap-1 text-xs text-muted hover:underline"><X className="h-3 w-3" />Retirer cette carte</button>
        </div>
      ) : (
        <div className="mt-5 rounded-[4px] border border-line bg-paper/90 p-5 text-sm leading-6 text-muted">
          {reviewed ? (
            <p className="flex items-start gap-2 text-frost"><Sparkles className="mt-1 h-4 w-4 shrink-0 text-mint" />Séance terminée : {tally.retrouve + tally.avec_indice} notion{tally.retrouve + tally.avec_indice > 1 ? "s" : ""} retrouvée{tally.retrouve + tally.avec_indice > 1 ? "s" : ""}{tally.pas_encore ? `, ${tally.pas_encore} à consolider demain` : ""}. Chaque passage compte.</p>
          ) : data.upcomingCount || data.masteredCount ? (
            <p>Tu es à jour. Les prochaines cartes reviendront au bon moment, à intervalles de plus en plus longs.</p>
          ) : (
            <p>Quand tu bloques sur une notion avec le <Link href="/coaching" className="font-semibold text-mint hover:underline">coach</Link>, il en fait une petite carte de révision, que tu revois ici le lendemain, puis à quelques jours, puis à quelques semaines.</p>
          )}
          {done && data.dueCount > data.cards.length ? <button type="button" onClick={() => void load()} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-mint hover:underline"><RefreshCw className="h-3.5 w-3.5" />Encore quelques cartes</button> : null}
        </div>
      )}

      {data.upcoming.length ? (
        <div className="mt-5">
          <p className="flex items-center gap-2 text-xs font-semibold text-muted"><CalendarClock className="h-3.5 w-3.5" />Prochaines révisions</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {data.upcoming.map((u) => <span key={u.day} className="rounded-full border border-line bg-surface/80 px-3 py-1 text-xs text-fg2">{dayLabel(u.day, data.today)} · {u.count}</span>)}
          </div>
        </div>
      ) : null}
    </GlassCard>
  );
}
