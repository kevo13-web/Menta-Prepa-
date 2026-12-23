"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Clipboard, Pencil } from "lucide-react";
import { usePomodoro } from "@/components/PomodoroProvider";
import { AccountPlanningGenerator } from "@/components/AccountPlanningGenerator";
import { CalendarWeek, type DaySchedule } from "@/components/CalendarWeek";
import { writeFocusTask } from "@/lib/focus/task";
import {
  PLANNING_EVENT,
  isPlanOutdated,
  isWork,
  loadPlanning,
  minutesLabel,
  readLocalPlanning,
  requestPostpone,
  sanitizePlanning,
  savePlanning,
  toggleCompleted,
  type Block,
  type SavedPlanning,
} from "@/lib/planning/store";
import { AdaptPanel } from "./AdaptPanel";
import { WeekBoard } from "./WeekBoard";

/* Page Planning : la semaine (lecture et cochage), l'adaptation quand elle
   déraille, et le formulaire pour la refaire. Un seul état partagé, synchronisé
   avec les autres pages par l'événement « menta:planning ». */
export function PlanningWorkspace() {
  const router = useRouter();
  const { start } = usePomodoro();
  const [saved, setSaved] = useState<SavedPlanning | null>(null);
  const [state, setState] = useState<"loading" | "anonymous" | "ready">("loading");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [editing, setEditing] = useState(false);
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const local = readLocalPlanning();
    if (local) setSaved(local);
    loadPlanning()
      .then(({ signedIn, saved: remote }) => {
        if (cancelled) return;
        setState(signedIn ? "ready" : "anonymous");
        if (signedIn) setSaved(remote);
        if (signedIn && !remote) setGeneratorOpen(true);
      })
      .catch(() => { if (!cancelled) setState("ready"); });
    const onPlanning = (event: Event) => {
      const next = sanitizePlanning((event as CustomEvent).detail);
      if (next) { setSaved(next); setGeneratorOpen(false); }
    };
    window.addEventListener(PLANNING_EVENT, onPlanning);
    /* ouvrir le formulaire quand on arrive par « Refaire ma semaine » (#generer) */
    const onHash = () => { if (window.location.hash === "#generer") setGeneratorOpen(true); };
    onHash();
    window.addEventListener("hashchange", onHash);
    return () => { cancelled = true; window.removeEventListener(PLANNING_EVENT, onPlanning); window.removeEventListener("hashchange", onHash); };
  }, []);

  const completed = useMemo(() => new Set(saved?.completedIds ?? []), [saved]);
  const stats = useMemo(() => {
    if (!saved) return null;
    const work = saved.plan.days.flatMap((d) => d.blocks.filter(isWork));
    const done = work.filter((b) => completed.has(b.id));
    return {
      count: work.length,
      done: done.length,
      minutes: work.reduce((s, b) => s + b.duration, 0),
      doneMinutes: done.reduce((s, b) => s + b.duration, 0),
    };
  }, [saved, completed]);

  const outdated = !!saved && isPlanOutdated(saved.plan.days);

  const toggle = useCallback(async (block: Block, done: boolean) => {
    if (!saved) return;
    const before = saved;
    const next = toggleCompleted(saved, block.id, done);
    setSaved(next);
    setNotice(null);
    try { await savePlanning(next); }
    catch (cause) { setSaved(before); setNotice({ kind: "error", text: cause instanceof Error ? cause.message : "Enregistrement impossible." }); }
  }, [saved]);

  const postpone = useCallback(async (block: Block) => {
    setBusyId(block.id);
    setNotice(null);
    try {
      const { message } = await requestPostpone(block.id);
      setNotice({ kind: "ok", text: message || `« ${block.label} » a été déplacée sur un meilleur créneau.` });
    } catch (cause) {
      setNotice({ kind: "error", text: cause instanceof Error ? cause.message : "Report impossible." });
    } finally {
      setBusyId(null);
    }
  }, []);

  const focusOn = (block: Block) => {
    writeFocusTask({ blockId: block.id, label: block.label, subject: block.subject, minutes: block.duration, startedAt: Date.now() });
    start();
    router.push("/focus");
  };

  const saveDays = async (days: DaySchedule[]) => {
    if (!saved) return;
    const next = sanitizePlanning({ ...saved, plan: { ...saved.plan, days } });
    if (!next) return;
    setSaved(next);
    try { await savePlanning(next); }
    catch (cause) { setNotice({ kind: "error", text: cause instanceof Error ? cause.message : "Enregistrement impossible." }); }
  };

  const copy = async () => {
    if (!saved) return;
    const text = saved.plan.days.map((d) => `${d.day}${d.focus ? ` (${d.focus})` : ""}\n${d.blocks.map((b) => `${b.time}  ${b.duration} min  ${b.label}`).join("\n")}`).join("\n\n");
    try { await navigator.clipboard.writeText(text); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { /* presse-papiers refusé */ }
  };

  if (state === "anonymous") {
    return (
      <section className="today-now">
        <p className="today-now-kicker">Planning</p>
        <h2 className="today-now-title">Connecte-toi pour construire ta semaine.</h2>
        <p className="today-now-text">Menta place tes séances de travail autour de ton emploi du temps et de tes échéances, puis les replace quand la semaine déraille.</p>
        <div className="today-now-actions"><Link href="/auth" className="btn btn-primary">Se connecter</Link></div>
      </section>
    );
  }

  if (state === "loading" && !saved) {
    return <div className="grid gap-3" aria-busy="true"><span className="sk h-6 w-1/2" /><span className="sk h-48 w-full" /></div>;
  }

  return (
    <div className="grid gap-12">
      {saved && stats ? (
        <>
          <section aria-labelledby="semaine" className="grid gap-5">
            {outdated ? (
              <div className="today-now">
                <p className="today-now-kicker">Semaine passée</p>
                <h2 className="today-now-title">Ce planning est terminé.</h2>
                <p className="today-now-text">Tu peux encore cocher ce que tu as fait. Pour la suite, prépare une nouvelle semaine.</p>
                <div className="today-now-actions">
                  <button type="button" className="btn btn-primary" onClick={() => { setGeneratorOpen(true); document.getElementById("generer")?.scrollIntoView(); }}>Préparer ma semaine</button>
                </div>
              </div>
            ) : null}
            <div className="plan-summary">
              <div className="min-w-0">
                <h2 id="semaine" className="sr-only">Ta semaine</h2>
                {saved.plan.priority ? <p className="plan-priority"><span>Priorité de la semaine</span>{saved.plan.priority}</p> : null}
                <p className="text-sm text-muted">
                  <strong className="font-semibold text-fg" data-num>{stats.done} séances sur {stats.count}</strong> faites, {minutesLabel(stats.doneMinutes)} sur {minutesLabel(stats.minutes)} de travail prévu.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-ghost" onClick={() => setEditing((v) => !v)} aria-pressed={editing}><Pencil className="h-4 w-4" />{editing ? "Terminer" : "Modifier les séances"}</button>
                <button type="button" className="btn btn-ghost" onClick={() => void copy()}><Clipboard className="h-4 w-4" />{copied ? "Copiée" : "Copier"}</button>
              </div>
            </div>

            <div role="status" aria-live="polite">
              {notice ? <p className={notice.kind === "error" ? "today-error" : "plan-notice"}>{notice.text}</p> : null}
            </div>

            {editing ? (
              <CalendarWeek days={saved.plan.days as DaySchedule[]} completedIds={saved.completedIds} onToggle={(id) => { const block = saved.plan.days.flatMap((d) => d.blocks).find((b) => b.id === id); if (block) void toggle(block, !completed.has(id)); }} editable onDaysChange={(days) => void saveDays(days)} />
            ) : (
              <WeekBoard days={saved.plan.days} completed={completed} busyId={busyId} onToggle={(b, d) => void toggle(b, d)} onFocus={focusOn} onPostpone={outdated ? undefined : (b) => void postpone(b)} />
            )}

            {saved.plan.coaching?.length ? (
              <div className="plan-tips">
                <h3 className="today-h3">Conseils pour cette semaine</h3>
                <ul>{saved.plan.coaching.map((tip) => <li key={tip}>{tip}</li>)}</ul>
              </div>
            ) : null}
          </section>

          {outdated ? null : <AdaptPanel saved={saved} />}
        </>
      ) : (
        <section className="today-now">
          <p className="today-now-kicker">Pour commencer</p>
          <h2 className="today-now-title">Pas encore de planning cette semaine.</h2>
          <p className="today-now-text">Remplis le formulaire ci-dessous : ton emploi du temps (une photo suffit), tes créneaux libres, tes échéances et ton objectif. Menta construit la semaine en une trentaine de secondes.</p>
        </section>
      )}

      <section id="generer" aria-labelledby="generer-titre" className="scroll-mt-24">
        <div className="today-section-head">
          <h2 id="generer-titre" className="today-h2">{saved ? "Refaire ma semaine" : "Construire ma semaine"}</h2>
          {saved ? (
            <button type="button" className="today-link" aria-expanded={generatorOpen} aria-controls="generer-form" onClick={() => setGeneratorOpen((v) => !v)}>
              {generatorOpen ? "Masquer le formulaire" : "Afficher le formulaire"}
            </button>
          ) : null}
        </div>
        {saved && !generatorOpen ? (
          <p className="text-sm text-muted">Nouvelle semaine, nouvel emploi du temps ou nouvelles échéances : régénère tout le planning. Tes séances déjà cochées repartent à zéro.</p>
        ) : null}
        <div id="generer-form" hidden={!generatorOpen} className="plan-form">
          {generatorOpen ? <AccountPlanningGenerator formOnly /> : null}
        </div>
      </section>
    </div>
  );
}
