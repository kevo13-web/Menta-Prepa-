"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Brain,
  Expand,
  LibraryBig,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipForward,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  formatPomodoroTime,
  minutesForPomodoroPhase,
  type PomodoroPhase,
  type PomodoroSettings,
  usePomodoro,
} from "@/components/PomodoroProvider";
import { ActiveRecallQuiz } from "@/components/ActiveRecallQuiz";
import { FocusTaskBanner } from "@/components/FocusTaskBanner";
import { FocusStats } from "@/components/focus/FocusStats";
import { evilDemoSheet, type FocusSheet } from "@/data/evilStudy";

const phaseCopy: Record<PomodoroPhase, { label: string; eyebrow: string; hint: string }> = {
  work: {
    label: "Concentration",
    eyebrow: "Mode profond",
    hint: "Une seule tâche. Tout le reste peut attendre.",
  },
  shortBreak: {
    label: "Pause courte",
    eyebrow: "Respire",
    hint: "Lève-toi, regarde au loin et laisse ton cerveau souffler.",
  },
  longBreak: {
    label: "Grande pause",
    eyebrow: "Recharge complète",
    hint: "Tu as terminé un cycle complet. Coupe vraiment quelques minutes.",
  },
};

const focusSheets: FocusSheet[] = [
  evilDemoSheet,
];

export default function FocusPage() {
  const {
    settings,
    phase,
    secondsLeft,
    running,
    completed,
    ready,
    start,
    pause,
    reset,
    skip,
    updateSetting,
  } = usePomodoro();

  const [immersive, setImmersive] = useState(false);
  const [sheetsOpen, setSheetsOpen] = useState(false);
  const [sheetQuery, setSheetQuery] = useState("");
  const [selectedSheet, setSelectedSheet] = useState<FocusSheet | null>(null);

  useEffect(() => {
    document.title = running ? `${formatPomodoroTime(secondsLeft)} · Menta Focus` : "Focus · Menta Prépa";
    return () => {
      document.title = "Mode Focus | Menta Prépa";
    };
  }, [running, secondsLeft]);

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setImmersive(false);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const totalSeconds = minutesForPomodoroPhase(phase, settings) * 60;
  const progress = useMemo(
    () => Math.max(0, Math.min(1, 1 - secondsLeft / totalSeconds)),
    [secondsLeft, totalSeconds],
  );
  const circumference = 2 * Math.PI * 132;
  const dashOffset = circumference * (1 - progress);

  const visibleSheets = useMemo(() => {
    const normalized = sheetQuery.trim().toLowerCase();
    if (!normalized) return focusSheets;
    return focusSheets.filter((resource) =>
      `${resource.title} ${resource.subject} ${resource.type}`.toLowerCase().includes(normalized),
    );
  }, [sheetQuery]);

  function toggleSheets() {
    if (!sheetsOpen && !selectedSheet) setSelectedSheet(evilDemoSheet);
    setSheetsOpen((value) => !value);
  }

  async function activateFocus() {
    setImmersive(true);
    if (!running) start();

    const shell = document.getElementById("menta-focus-shell");
    try {
      if (shell && !document.fullscreenElement) await shell.requestFullscreen();
    } catch {
      // Le mode immersif CSS reste disponible si le navigateur refuse le plein écran natif.
    }
  }

  async function leaveFocus() {
    setImmersive(false);
    setSheetsOpen(false);
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      // Le timer continue dans le provider global, même si la sortie native échoue.
    }
  }

  const phaseAccent =
    phase === "work" ? "rgb(var(--c-accent))" : phase === "shortBreak" ? "rgb(var(--c-success))" : "rgb(var(--c-warn))";

  if (!ready) {
    return <section className="app-page min-h-screen" />;
  }

  return (
    <section
      id="menta-focus-shell"
      data-phase={phase}
      className={`focus-shell relative overflow-hidden transition-colors duration-700 ${
        immersive
          ? "fixed inset-0 z-[100] min-h-screen bg-paper p-0"
          : "app-page pb-14"
      }`}
    >
      {!immersive ? <div className="relative"><FocusTaskBanner /></div> : null}
      <motion.div
        layout
        className={`relative w-full ${
          immersive
            ? `grid min-h-screen max-w-none items-stretch ${sheetsOpen ? "lg:grid-cols-[minmax(0,1fr)_minmax(430px,600px)]" : "grid-cols-1"}`
            : "grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,.8fr)] lg:items-start"
        }`}
        transition={{ layout: { duration: 0.68, ease: [0.22, 1, 0.36, 1] } }}
      >
        <motion.div
          layout
          className={`focus-card ${
            immersive
              ? "relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-surface/16 px-5 py-8 backdrop-blur-[2px] sm:px-10"
              : "focus-panel"
          }`}
          transition={{ layout: { duration: 0.68, ease: [0.22, 1, 0.36, 1] } }}
        >
          <motion.div
            layout
            className={`flex flex-wrap items-center gap-3 ${
              immersive
                ? "absolute left-5 right-5 top-5 z-20 justify-between sm:left-8 sm:right-8 sm:top-7"
                : "mb-8 justify-between"
            }`}
          >
            <AnimatePresence mode="wait">
              {!immersive ? (
                <motion.div
                  key="focus-title"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <h1 className="app-page-title">Focus</h1>
                  <p className="app-page-desc">{phaseCopy[phase].eyebrow}. {phaseCopy[phase].hint}</p>
                </motion.div>
              ) : (
                <motion.div
                  key="focus-status"
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-full border border-fg/10 bg-surface/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-muted shadow-sm backdrop-blur-xl sm:text-sm"
                >
                  {phaseCopy[phase].eyebrow}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-2">
              {immersive ? (
                <div className="rounded-full border border-fg/10 bg-surface/70 px-4 py-2 text-sm font-semibold text-fg2 backdrop-blur-xl">
                  {completed} pomodoro{completed > 1 ? "s" : ""} terminé{completed > 1 ? "s" : ""}
                </div>
              ) : null}

              {immersive ? (
                <>
                  <button
                    type="button"
                    onClick={toggleSheets}
                    className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 ${
                      sheetsOpen
                        ? "border-success/45 bg-surface text-success"
                        : "border-fg/10 bg-surface/70 text-fg2"
                    }`}
                  >
                    <LibraryBig className="h-4 w-4" /> Fiches & quiz
                  </button>
                  <button
                    type="button"
                    onClick={leaveFocus}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-fg/10 bg-surface/70 px-3.5 text-sm font-semibold text-fg2 shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-surface"
                  >
                    <Minimize2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Quitter le plein écran</span>
                  </button>
                </>
              ) : null}
            </div>
          </motion.div>

          <motion.div
            layout
            className={`mx-auto flex flex-col items-center text-center ${immersive ? "w-full" : "max-w-xl"}`}
            transition={{ layout: { duration: 0.68, ease: [0.22, 1, 0.36, 1] } }}
          >
            <motion.div
              layout
              className="relative grid place-items-center"
              animate={
                immersive
                  ? sheetsOpen
                    ? { width: "min(50vmin, 560px)", height: "min(50vmin, 560px)", scale: 1 }
                    : { width: "min(72vmin, 720px)", height: "min(72vmin, 720px)", scale: 1 }
                  : { width: "min(82vw, 350px)", height: "min(82vw, 350px)", scale: 1 }
              }
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.div
                aria-hidden="true"
                className="absolute inset-[4%] rounded-full"
                animate={{
                  boxShadow: immersive
                    ? `0 0 0 1px ${phaseAccent}25, 0 0 90px ${phaseAccent}30, inset 0 0 80px ${phaseAccent}12`
                    : `0 0 0 0px ${phaseAccent}00`,
                  backgroundColor: immersive ? "rgba(var(--c-surface),.55)" : "rgba(var(--c-fg),0)",
                }}
                transition={{ duration: 0.8 }}
              />

              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 300 300" aria-hidden="true">
                <circle cx="150" cy="150" r="132" fill="none" stroke="rgb(var(--c-line))" strokeWidth="6" />
                <circle
                  cx="150"
                  cy="150"
                  r="132"
                  fill="none"
                  stroke={phaseAccent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  className="transition-[stroke-dashoffset,stroke] duration-700 ease-out"
                />
              </svg>

              <motion.div
                layout
                className="relative z-10"
                animate={immersive ? { scale: sheetsOpen ? 1.02 : 1.18 } : { scale: 1 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <div
                  className={`mb-2 font-semibold ${immersive ? "text-base sm:text-lg" : "text-[15px]"}`}
                  style={{ color: phaseAccent }}
                >
                  {phaseCopy[phase].label}
                </div>
                <div
                  className={`focus-time tabular-nums leading-none text-fg ${
                    immersive
                      ? sheetsOpen
                        ? "text-[clamp(4rem,10vmin,7.5rem)]"
                        : "text-[clamp(5.5rem,17vmin,11.5rem)]"
                      : "text-[4.5rem] sm:text-[5.25rem]"
                  }`}
                >
                  {formatPomodoroTime(secondsLeft)}
                </div>
                {immersive ? (
                  <p className="mx-auto mt-5 max-w-[360px] leading-6 text-muted">
                    {phaseCopy[phase].hint}
                  </p>
                ) : null}
              </motion.div>
            </motion.div>

            <motion.div
              layout
              className={`flex flex-wrap justify-center gap-2 ${immersive ? "mt-2 sm:mt-4" : "mt-7"}`}
            >
              {!running ? (
                immersive ? (
                  <button type="button" onClick={start} className="btn btn-primary focus-btn">
                    <Play className="h-4 w-4" aria-hidden /> Reprendre
                  </button>
                ) : (
                  <>
                    <button type="button" onClick={start} className="btn btn-primary focus-btn">
                      <Play className="h-4 w-4" aria-hidden /> Démarrer
                    </button>
                    <button type="button" onClick={activateFocus} className="btn btn-ghost focus-btn">
                      <Expand className="h-4 w-4" aria-hidden /> Plein écran
                    </button>
                  </>
                )
              ) : (
                <button type="button" onClick={pause} className="btn btn-primary focus-btn">
                  <Pause className="h-4 w-4" aria-hidden /> Pause
                </button>
              )}

              <button type="button" onClick={reset} className="btn btn-ghost focus-btn">
                <RotateCcw className="h-4 w-4" aria-hidden /> Recommencer
              </button>
              <button type="button" onClick={skip} className="btn btn-ghost focus-btn">
                <SkipForward className="h-4 w-4" aria-hidden /> Suivant
              </button>
            </motion.div>

            {!immersive ? (
              <p className="focus-count mt-4">
                {completed ? `${completed} pomodoro${completed > 1 ? "s" : ""} terminé${completed > 1 ? "s" : ""} dans ce cycle. ` : ""}Le chrono continue si tu changes de page.
              </p>
            ) : null}
            {immersive ? (
              <p className="mt-4 text-xs font-medium text-muted">
                Tu peux quitter ce mode et naviguer ailleurs : le chrono continuera en arrière-plan.
              </p>
            ) : null}
          </motion.div>
        </motion.div>

        <AnimatePresence>
          {immersive && sheetsOpen ? (
            <motion.aside
              initial={{ opacity: 0, x: 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 80 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-30 flex min-h-screen max-h-screen flex-col border-l border-line/10 bg-surface/84 p-5 shadow-[-20px_0_60px_rgba(var(--c-shade),.10)] backdrop-blur-2xl sm:p-7"
            >
              <div className="flex shrink-0 items-start justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-line px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-muted">
                    <BookOpen className="h-3.5 w-3.5" /> Réviser sans quitter Focus
                  </div>
                  <h2 className="display-serif text-3xl font-semibold text-fg2">
                    {selectedSheet ? "Étudier" : "Mes fiches"}
                  </h2>
                </div>
                <button type="button" onClick={() => setSheetsOpen(false)} aria-label="Fermer les fiches" className="grid h-10 w-10 place-items-center rounded-full bg-line text-muted transition hover:bg-surface">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {selectedSheet ? (
                <SheetReader sheet={selectedSheet} onBack={() => setSelectedSheet(null)} />
              ) : (
                <>
                  <label className="mt-5 flex min-h-11 shrink-0 items-center gap-2 rounded-[4px] border border-line/12 bg-paper px-3 text-sm text-muted focus-within:border-line/35 focus-within:ring-2 focus-within:ring-line/10">
                    <Search className="h-4 w-4 text-info" />
                    <input
                      value={sheetQuery}
                      onChange={(event) => setSheetQuery(event.target.value)}
                      placeholder="Chercher une fiche"
                      className="w-full bg-transparent text-fg2 outline-none placeholder:text-muted"
                    />
                  </label>

                  <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
                    {visibleSheets.map((resource, index) => {
                      const tones = [
                        "border-line/16 bg-paper",
                        "border-success/18 bg-surface",
                        "border-warn/18 bg-surface",
                        "border-sun/26 bg-surface",
                      ];

                      return (
                        <button
                          type="button"
                          key={resource.id}
                          onClick={() => setSelectedSheet(resource)}
                          className={`w-full rounded-[4px] border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${tones[index % tones.length]} ${resource.demo ? "ring-2 ring-line/20" : ""}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">{resource.subject} · {resource.type}</p>
                                {resource.demo ? <span className="rounded-full bg-accent px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-on-accent">Exemple</span> : null}
                              </div>
                              <h3 className="mt-1 text-sm font-semibold leading-5 text-fg2">{resource.title}</h3>
                              {resource.quiz ? <p className="mt-2 text-[11px] font-semibold text-success">Quiz actif disponible · {resource.quiz.length} questions</p> : null}
                            </div>
                            <span className="shrink-0 rounded-full bg-line px-2.5 py-1 text-[10px] font-semibold text-muted">{resource.level}</span>
                          </div>
                        </button>
                      );
                    })}

                    {visibleSheets.length === 0 ? (
                      <div className="rounded-[4px] border border-dashed border-line/20 bg-surface/55 p-5 text-center text-sm text-muted">
                        Aucune fiche ne correspond à ta recherche.
                      </div>
                    ) : null}
                  </div>
                </>
              )}
            </motion.aside>
          ) : null}
        </AnimatePresence>

        <AnimatePresence>
          {!immersive ? (
            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60, scale: 0.96 }}
              transition={{ duration: 0.35 }}
              className="space-y-5 lg:pt-[92px]"
            >
              <div className="focus-rhythm">
                <h2 className="today-h2">Ton rythme</h2>
                <p className="focus-rhythm-desc">
                  Après chaque phase de travail, une pause courte se lance ; tous les {settings.longBreakEvery} pomodoros, une grande pause.
                  {running ? " Mets en pause pour modifier." : ""}
                </p>
                <div className="focus-settings">
                  <Setting label="Travail" value={settings.work} suffix="min" min={5} max={120} onChange={(value) => updateSetting("work", value)} disabled={running} />
                  <Setting label="Pause courte" value={settings.shortBreak} suffix="min" min={1} max={30} onChange={(value) => updateSetting("shortBreak", value)} disabled={running} />
                  <Setting label="Grande pause" value={settings.longBreak} suffix="min" min={5} max={60} onChange={(value) => updateSetting("longBreak", value)} disabled={running} />
                  <Setting label="Grande pause tous les" value={settings.longBreakEvery} suffix="cycles" min={2} max={8} onChange={(value) => updateSetting("longBreakEvery", value)} disabled={running} />
                </div>
              </div>
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </motion.div>
      {!immersive ? <FocusStats /> : null}
    </section>
  );
}

function SheetReader({ sheet, onBack }: { sheet: FocusSheet; onBack: () => void }) {
  const [mode, setMode] = useState<"read" | "quiz">("read");

  useEffect(() => {
    setMode("read");
  }, [sheet.id]);

  return (
    <div className="mt-5 flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-line/10 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex min-h-9 items-center gap-2 rounded-full bg-line px-3 text-xs font-semibold text-muted transition hover:bg-surface"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Toutes les fiches
        </button>
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-info">
          <span>{sheet.subject}</span><span>·</span><span>{sheet.type}</span><span>·</span><span>{sheet.level}</span>
          {sheet.demo ? <span className="rounded-full bg-accent px-2 py-0.5 text-[9px] text-on-accent">Exemple</span> : null}
        </div>
        <h3 className="mt-2 display-serif text-2xl font-semibold leading-tight text-fg2 sm:text-3xl">{sheet.title}</h3>
        {sheet.subtitle ? <p className="mt-2 text-sm leading-6 text-muted">{sheet.subtitle}</p> : null}

        {sheet.quiz ? (
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-[4px] bg-paper p-1.5">
            <button
              type="button"
              onClick={() => setMode("read")}
              className={`min-h-10 rounded-[4px] px-3 text-sm font-semibold transition ${mode === "read" ? "bg-surface text-fg2 shadow-sm" : "text-muted"}`}
            >
              Lire la fiche
            </button>
            <button
              type="button"
              onClick={() => setMode("quiz")}
              className={`min-h-10 rounded-[4px] px-3 text-sm font-semibold transition ${mode === "quiz" ? "bg-accent text-on-accent shadow-sm" : "text-muted"}`}
            >
              Tester mes connaissances
            </button>
          </div>
        ) : null}
      </div>

      {mode === "quiz" && sheet.quiz ? (
        <div className="mt-4 min-h-0 flex-1">
          <ActiveRecallQuiz key={sheet.id} sheetId={sheet.id} questions={sheet.quiz} title={sheet.title} />
        </div>
      ) : (
        <article className="mt-4 flex-1 overflow-y-auto pr-2 text-fg2">
          {sheet.thesis ? (
            <div className="mb-6 rounded-[4px] border border-success/22 bg-surface p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-success">
                <Brain className="h-4 w-4" /> Thèse directrice
              </div>
              <p className="text-sm leading-6">{sheet.thesis}</p>
            </div>
          ) : null}

          {sheet.sections?.map((section) => (
            <section key={section.title} className="mb-7">
              <h4 className="display-serif text-xl font-semibold leading-snug text-fg2">{section.title}</h4>
              <div className="mt-3 space-y-3">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 80)} className="text-[13.5px] leading-6 text-fg2">{paragraph}</p>
                ))}
              </div>
              {section.points ? (
                <ul className="mt-4 space-y-2 rounded-[4px] bg-paper p-4 text-[13px] leading-5 text-fg2">
                  {section.points.map((point) => <li key={point} className="flex gap-2"><span className="mt-1 text-info">◆</span><span>{point}</span></li>)}
                </ul>
              ) : null}
              {section.reference ? <p className="mt-3 text-[11px] font-medium italic leading-5 text-muted">Références : {section.reference}</p> : null}
            </section>
          ))}

          {sheet.distinctions ? (
            <section className="mb-7 rounded-[4px] border border-sun/35 bg-surface p-4">
              <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-sun">Distinctions à maîtriser</h4>
              <ul className="mt-3 space-y-2 text-[13px] leading-5 text-fg2">
                {sheet.distinctions.map((item) => <li key={item} className="flex gap-2"><span className="text-sun">—</span><span>{item}</span></li>)}
              </ul>
            </section>
          ) : null}

          {sheet.recall ? (
            <section className="mb-7 rounded-[4px] border border-warn/20 bg-paper p-4">
              <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-warn">Rappel actif</h4>
              <p className="mt-1 text-xs leading-5 text-muted">Ferme la fiche et réponds sans regarder.</p>
              <ol className="mt-3 space-y-3 text-[13px] leading-5 text-fg2">
                {sheet.recall.map((question, index) => <li key={question}><span className="mr-2 font-bold text-warn">{index + 1}.</span>{question}</li>)}
              </ol>
              {sheet.quiz ? (
                <button
                  type="button"
                  onClick={() => setMode("quiz")}
                  className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[4px] bg-accent px-4 py-2 text-sm font-semibold text-on-accent shadow-sm"
                >
                  <Brain className="h-4 w-4" /> Lancer le test actif
                </button>
              ) : null}
            </section>
          ) : null}

          {!sheet.sections ? (
            <div className="rounded-[4px] border border-dashed border-line/18 bg-paper p-5">
              <p className="text-sm leading-6 text-muted">Cette fiche n’a pas encore de contenu lisible dans le mode Focus. Retrouve-la dans ta bibliothèque.</p>
              <Link href="/fiches" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-[4px] bg-accent px-4 py-2 text-sm font-semibold text-on-accent">
                <BookOpen className="h-4 w-4" /> Ouvrir la bibliothèque complète
              </Link>
            </div>
          ) : null}
        </article>
      )}
    </div>
  );
}

function Setting({
  label,
  value,
  suffix,
  min,
  max,
  disabled,
  onChange,
}: {
  label: string;
  value: number;
  suffix: string;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) {
  return (
    <label className={`focus-setting ${disabled ? "is-disabled" : ""}`}>
      <span>{label}</span>
      <span className="focus-setting-input">
        <input type="number" inputMode="numeric" min={min} max={max} value={value} disabled={disabled} onChange={(event) => onChange(Number(event.target.value))} />
        <span>{suffix}</span>
      </span>
    </label>
  );
}
