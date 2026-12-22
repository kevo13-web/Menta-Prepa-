"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, WandSparkles } from "lucide-react";
import { accountKey, dropLegacyKeys } from "@/lib/accountStorage";
import { cn } from "@/lib/utils";
import {
  blockIsOverdue,
  isTodayDay,
  isWork,
  localDateKey,
  requestRebalance,
  type RebalanceChange,
  type RebalanceMode,
  type SavedPlanning,
} from "@/lib/planning/store";

const AUTO_KEY = "menta-planning-auto-rebalance-enabled";
const AUTO_LAST_KEY = "menta-planning-auto-rebalance-last";

type Result = { message: string; changes: RebalanceChange[] };

/* Quand la semaine déraille : séances ratées replacées (à la demande, ou une fois
   par jour si l'élève active le rattrapage automatique), journée libérée, charge adaptée à la fatigue,
   nouvelle contrainte intégrée. Aucun rechargement de page. */
export function AdaptPanel({ saved }: { saved: SavedPlanning }) {
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [fatigue, setFatigue] = useState(() => Math.min(5, Math.max(1, Number(saved.inputs?.fatigue) || 3)));
  const [constraint, setConstraint] = useState("");
  const [busy, setBusy] = useState<RebalanceMode | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const autoTriggered = useRef(false);

  useEffect(() => {
    try {
      dropLegacyKeys([AUTO_KEY, AUTO_LAST_KEY]);
      const auto = window.localStorage.getItem(accountKey(AUTO_KEY));
      if (auto !== null) setAutoEnabled(auto === "true");
    } catch { /* préférence facultative */ }
  }, []);

  const metrics = useMemo(() => {
    const done = new Set(saved.completedIds);
    const now = new Date();
    let overdue = 0;
    let today = 0;
    let total = 0;
    saved.plan.days.forEach((day) => day.blocks.forEach((block) => {
      if (!isWork(block) || done.has(block.id)) return;
      total += 1;
      if (isTodayDay(day, now)) today += 1;
      if (blockIsOverdue(day, block, done, now)) overdue += 1;
    }));
    return { overdue, today, total };
  }, [saved]);

  async function rebalance(mode: RebalanceMode, reason: string) {
    if (busy) return;
    setBusy(mode);
    setError("");
    try {
      const next = await requestRebalance(mode, reason, fatigue);
      setResult({ message: next.message, changes: next.changes });
      if (mode === "constraint") setConstraint("");
      if (mode === "missed") {
        try { window.localStorage.setItem(accountKey(AUTO_LAST_KEY), localDateKey()); } catch { /* facultatif */ }
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Rééquilibrage impossible.");
    } finally {
      setBusy(null);
    }
  }

  const missedReason = `${metrics.overdue} bloc(s) non réalisé(s) sont désormais en retard. Replace-les seulement s’ils restent utiles.`;

  /* rattrapage automatique des séances ratées, une fois par jour au plus,
     seulement si l'élève a activé l'option : l'IA ne réécrit jamais sa semaine sans accord */
  useEffect(() => {
    if (!autoEnabled || metrics.overdue === 0 || busy || autoTriggered.current) return;
    let last = "";
    try { last = window.localStorage.getItem(accountKey(AUTO_LAST_KEY)) || ""; } catch { /* noop */ }
    if (last === localDateKey()) return;
    autoTriggered.current = true;
    void rebalance("missed", missedReason);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoEnabled, metrics.overdue]);

  const toggleAuto = () => {
    const next = !autoEnabled;
    setAutoEnabled(next);
    try { window.localStorage.setItem(accountKey(AUTO_KEY), String(next)); } catch { /* noop */ }
  };

  const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

  return (
    <section className="adapt" aria-labelledby="adapter">
      <div className="today-section-head">
        <h2 id="adapter" className="today-h2">Adapter la semaine</h2>
        <button type="button" role="switch" aria-checked={autoEnabled} onClick={toggleAuto} className="adapt-switch">
          <span className={cn("adapt-switch-track", autoEnabled && "is-on")} aria-hidden="true"><span /></span>
          Rattrapage automatique
        </button>
      </div>
      <p className="adapt-summary">
        {metrics.overdue ? <strong className="text-warn">{plural(metrics.overdue, "séance")} en retard. </strong> : <strong className="text-fg">Semaine à jour. </strong>}
        {plural(metrics.today, "séance")} restante{metrics.today > 1 ? "s" : ""} aujourd’hui, {metrics.total} d’ici la fin de la semaine.
        {autoEnabled ? " Les séances ratées sont replacées automatiquement, une fois par jour." : " Rien ne bouge sans ton accord."}
      </p>

      <div className="adapt-actions">
        {metrics.overdue ? (
          <button type="button" className="btn btn-primary" disabled={!!busy} onClick={() => void rebalance("missed", missedReason)}>
            {busy === "missed" ? <Loader2 className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}Replacer {metrics.overdue > 1 ? "les séances" : "la séance"} en retard
          </button>
        ) : null}
        <button type="button" className={cn("btn", metrics.overdue ? "btn-ghost" : "btn-primary")} disabled={!!busy} onClick={() => void rebalance("manual", "Réoptimise la semaine restante avec les informations déjà connues.")}>
          {busy === "manual" ? <Loader2 className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}Rééquilibrer maintenant
        </button>
        <button type="button" className="btn btn-ghost" disabled={!!busy || metrics.today === 0} onClick={() => void rebalance("no_time_today", "Je ne peux plus travailler aujourd’hui. Replace intelligemment ce qui reste.")}>
          {busy === "no_time_today" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}Pas le temps aujourd’hui
        </button>
      </div>

      <div className="adapt-grid">
        <div>
          <p id="energie" className="adapt-label">Ton énergie en ce moment</p>
          <div className="adapt-seg" role="group" aria-labelledby="energie">
            {[1, 2, 3, 4, 5].map((value) => (
              <button key={value} type="button" aria-pressed={fatigue === value} aria-label={`Fatigue ${value} sur 5`} onClick={() => setFatigue(value)}>{value}</button>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-xs text-muted"><span>En forme</span><span>Épuisé</span></div>
          <button type="button" className="today-link mt-2" disabled={!!busy} onClick={() => void rebalance("fatigue", `Adapte la semaine au nouveau niveau de fatigue : ${fatigue}/5.`)}>
            {busy === "fatigue" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}Adapter la charge à {fatigue}/5
          </button>
        </div>
        <form onSubmit={(event) => { event.preventDefault(); if (constraint.trim()) void rebalance("constraint", constraint.trim()); }}>
          <label htmlFor="nouvelle-contrainte" className="adapt-label">Un imprévu, une nouvelle échéance ?</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input id="nouvelle-contrainte" name="contrainte" autoComplete="off" value={constraint} onChange={(event) => setConstraint(event.target.value)} placeholder="Khôlle déplacée à jeudi 14 h, DS ajouté vendredi…" className="today-input w-full sm:flex-1" />
            <button type="submit" className="btn btn-ghost" disabled={!!busy || !constraint.trim()}>
              {busy === "constraint" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}Replanifier
            </button>
          </div>
        </form>
      </div>

      <div role="status" aria-live="polite">
        {busy ? <p className="mt-4 text-sm text-muted">Menta vérifie les créneaux, les échéances et la charge avant de déplacer quoi que ce soit…</p> : null}
        {result && !busy ? (
          <div className="adapt-result">
            <p className="font-medium text-fg">{result.message}</p>
            {result.changes.length ? (
              <ul>
                {result.changes.slice(0, 6).map((change, index) => (
                  <li key={`${change.block_id}-${index}`}>
                    <strong>{change.action}</strong>
                    {change.from_day ? ` ${change.from_day}` : ""}{change.to_day ? ` vers ${change.to_day}${change.to_time ? ` ${change.to_time}` : ""}` : ""}
                    {change.reason ? <span className="text-muted"> : {change.reason}</span> : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>
      {error ? <p role="alert" className="today-error mt-4">{error}</p> : null}
    </section>
  );
}
