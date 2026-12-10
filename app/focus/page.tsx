"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Brain,
  Coffee,
  Expand,
  LibraryBig,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipForward,
  Sparkles,
  TimerReset,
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
    phase === "work" ? "#3150C2" : phase === "shortBreak" ? "#1C8468" : "#C3562E";

  if (!ready) {
    return <section className="min-h-screen px-4 pb-14 pt-28" />;
  }

  return (
    <section
      id="menta-focus-shell"
      data-phase={phase}
      className={`focus-shell relative overflow-hidden transition-colors duration-700 ${
        immersive
          ? "fixed inset-0 z-[100] min-h-screen bg-[#F8F7F4] p-0"
          : "min-h-screen px-4 pb-14 pt-28 sm:px-6 lg:px-8"
      }`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full bg-[#F0EDE7]/30 blur-3xl"
        animate={
          immersive
            ? { width: "52vw", height: "52vw", left: "-12vw", top: "-18vw", opacity: 0.7 }
            : { width: 288, height: 288, left: -96, top: 80, opacity: 1 }
        }
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full bg-[#EBE7DE]/22 blur-3xl"
        animate={
          immersive
            ? { width: "46vw", height: "46vw", right: "-12vw", top: "14vh", opacity: 0.72 }
            : { width: 320, height: 320, right: -64, top: "33%", opacity: 1 }
        }
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute rounded-full bg-[#219B7A]/25 blur-3xl"
        animate={
          immersive
            ? { width: "42vw", height: "42vw", left: "28vw", bottom: "-22vw", opacity: 0.75 }
            : { width: 256, height: 256, left: "33%", bottom: 0, opacity: 1 }
        }
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      />

      <motion.div
        layout
        className={`relative mx-auto w-full ${
          immersive
            ? `grid min-h-screen max-w-none items-stretch ${sheetsOpen ? "lg:grid-cols-[minmax(0,1fr)_minmax(430px,600px)]" : "grid-cols-1"}`
            : "grid max-w-6xl gap-8 lg:grid-cols-[1.15fr_.85fr] lg:items-center"
        }`}
        transition={{ layout: { duration: 0.68, ease: [0.22, 1, 0.36, 1] } }}
      >
        <motion.div
          layout
          className={`focus-card ${
            immersive
              ? "relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#FFFFFF]/16 px-5 py-8 backdrop-blur-[2px] sm:px-10"
              : "glass rounded-[4px] p-5 sm:p-8 lg:p-10"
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
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28 }}
                >
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-[#575248]">
                    <Sparkles className="h-4 w-4 text-[#3150C2]" /> {phaseCopy[phase].eyebrow}
                  </div>
                  <h1 className="display-serif text-4xl font-semibold text-[#33312B] sm:text-5xl">
                    Menta Focus
                  </h1>
                </motion.div>
              ) : (
                <motion.div
                  key="focus-status"
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-full border border-frost/10 bg-[#FFFFFF]/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#544F46] shadow-sm backdrop-blur-xl sm:text-sm"
                >
                  {phaseCopy[phase].eyebrow}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-2">
              <div className="rounded-full border border-frost/10 bg-[#FFFFFF]/70 px-4 py-2 text-sm font-semibold text-[#4A463E] shadow-sm backdrop-blur-xl">
                {completed} pomodoro{completed > 1 ? "s" : ""} terminé{completed > 1 ? "s" : ""}
              </div>

              {immersive ? (
                <>
                  <button
                    type="button"
                    onClick={toggleSheets}
                    className={`inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-sm font-semibold shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 ${
                      sheetsOpen
                        ? "border-[#1C8468]/45 bg-[#FCFBF9] text-[#19765D]"
                        : "border-frost/10 bg-[#FFFFFF]/70 text-[#434038]"
                    }`}
                  >
                    <LibraryBig className="h-4 w-4" /> Fiches & quiz
                  </button>
                  <button
                    type="button"
                    onClick={leaveFocus}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-frost/10 bg-[#FFFFFF]/70 px-3.5 text-sm font-semibold text-[#434038] shadow-sm backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-[#FFFFFF]"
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
                  backgroundColor: immersive ? "rgba(255, 255, 254, .55)" : "rgba(17, 16, 14, 0)",
                }}
                transition={{ duration: 0.8 }}
              />

              <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 300 300" aria-hidden="true">
                <circle cx="150" cy="150" r="132" fill="none" stroke="rgba(154, 170, 229, .08)" strokeWidth="10" />
                <circle
                  cx="150"
                  cy="150"
                  r="132"
                  fill="none"
                  stroke={phaseAccent}
                  strokeWidth="10"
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
                  className={`mb-2 font-bold uppercase tracking-[0.28em] ${immersive ? "text-base sm:text-lg" : "text-sm"}`}
                  style={{ color: phaseAccent }}
                >
                  {phaseCopy[phase].label}
                </div>
                <div
                  className={`tabular-nums font-semibold leading-none tracking-[-0.07em] text-[#33312B] ${
                    immersive
                      ? sheetsOpen
                        ? "text-[clamp(4rem,10vmin,7.5rem)]"
                        : "text-[clamp(5.5rem,17vmin,11.5rem)]"
                      : "text-[4.7rem] sm:text-[5.7rem]"
                  }`}
                >
                  {formatPomodoroTime(secondsLeft)}
                </div>
                <p className="mx-auto mt-5 max-w-[360px] leading-6 text-[#585349]">
                  {phaseCopy[phase].hint}
                </p>
              </motion.div>
            </motion.div>

            <motion.div
              layout
              className={`flex flex-wrap justify-center gap-3 ${immersive ? "mt-2 sm:mt-4" : "mt-7"}`}
            >
              {!running ? (
                immersive ? (
                  <button type="button" onClick={start} className="focus-primary inline-flex min-h-12 items-center gap-2 rounded-[4px] px-6 py-3 font-semibold shadow-lg">
                    <Play className="h-5 w-5" /> Reprendre
                  </button>
                ) : (
                  <button type="button" onClick={activateFocus} className="focus-primary inline-flex min-h-12 items-center gap-2 rounded-[4px] px-6 py-3 font-semibold shadow-lg">
                    <Expand className="h-5 w-5" /> Activer le mode focus
                  </button>
                )
              ) : (
                <button type="button" onClick={pause} className="inline-flex min-h-12 items-center gap-2 rounded-[4px] bg-[#FCFBF9] px-6 py-3 font-semibold text-frost shadow-lg transition hover:scale-[1.03]">
                  <Pause className="h-5 w-5" /> Pause
                </button>
              )}

              <button type="button" onClick={reset} className="inline-flex min-h-12 items-center gap-2 rounded-[4px] border border-[#E4DED2]/15 bg-[#FFFFFF]/75 px-4 py-3 font-semibold text-[#434038] shadow-sm backdrop-blur-xl transition hover:scale-[1.03] hover:bg-[#FFFFFF]">
                <RotateCcw className="h-4 w-4" /> Recommencer
              </button>
              <button type="button" onClick={skip} className="inline-flex min-h-12 items-center gap-2 rounded-[4px] border border-[#E4DED2]/15 bg-[#FFFFFF]/75 px-4 py-3 font-semibold text-[#434038] shadow-sm backdrop-blur-xl transition hover:scale-[1.03] hover:bg-[#FFFFFF]">
                <SkipForward className="h-4 w-4" /> Suivant
              </button>
            </motion.div>

            {immersive ? (
              <p className="mt-4 text-xs font-medium text-[#5F5A4F]">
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
              className="relative z-30 flex min-h-screen max-h-screen flex-col border-l border-[#E4DED2]/10 bg-[#FFFFFF]/84 p-5 shadow-[-20px_0_60px_rgba(40, 34, 24, .10)] backdrop-blur-2xl sm:p-7"
            >
              <div className="flex shrink-0 items-start justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#FBFAF8] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#676156]">
                    <BookOpen className="h-3.5 w-3.5" /> Réviser sans quitter Focus
                  </div>
                  <h2 className="display-serif text-3xl font-semibold text-[#33312B]">
                    {selectedSheet ? "Étudier" : "Mes fiches"}
                  </h2>
                </div>
                <button type="button" onClick={() => setSheetsOpen(false)} aria-label="Fermer les fiches" className="grid h-10 w-10 place-items-center rounded-full bg-[#F9F8F5] text-[#4D4941] transition hover:bg-[#FAF9F7]">
                  <X className="h-4 w-4" />
                </button>
              </div>

              {selectedSheet ? (
                <SheetReader sheet={selectedSheet} onBack={() => setSelectedSheet(null)} />
              ) : (
                <>
                  <label className="mt-5 flex min-h-11 shrink-0 items-center gap-2 rounded-[4px] border border-[#E4DED2]/12 bg-[#F8F7F4] px-3 text-sm text-[#565148] focus-within:border-[#E4DED2]/35 focus-within:ring-2 focus-within:ring-[#E4DED2]/10">
                    <Search className="h-4 w-4 text-[#3150C2]" />
                    <input
                      value={sheetQuery}
                      onChange={(event) => setSheetQuery(event.target.value)}
                      placeholder="Chercher une fiche"
                      className="w-full bg-transparent text-[#3B3731] outline-none placeholder:text-[#5A554B]"
                    />
                  </label>

                  <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
                    {visibleSheets.map((resource, index) => {
                      const tones = [
                        "border-[#E4DED2]/16 bg-[#FAF8F6]",
                        "border-[#1C8468]/18 bg-[#FBFAF9]",
                        "border-[#C2552E]/18 bg-[#FBFAF8]",
                        "border-[#9E7412]/26 bg-[#FBFAF9]",
                      ];

                      return (
                        <button
                          type="button"
                          key={resource.id}
                          onClick={() => setSelectedSheet(resource)}
                          className={`w-full rounded-[4px] border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md ${tones[index % tones.length]} ${resource.demo ? "ring-2 ring-[#E4DED2]/20" : ""}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#585349]">{resource.subject} · {resource.type}</p>
                                {resource.demo ? <span className="rounded-full bg-[#1F6B56] px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-ink">Exemple</span> : null}
                              </div>
                              <h3 className="mt-1 text-sm font-semibold leading-5 text-[#39362F]">{resource.title}</h3>
                              {resource.quiz ? <p className="mt-2 text-[11px] font-semibold text-[#19755C]">Quiz actif disponible · {resource.quiz.length} questions</p> : null}
                            </div>
                            <span className="shrink-0 rounded-full bg-[#FFFFFF]/75 px-2.5 py-1 text-[10px] font-semibold text-[#5A554B]">{resource.level}</span>
                          </div>
                        </button>
                      );
                    })}

                    {visibleSheets.length === 0 ? (
                      <div className="rounded-[4px] border border-dashed border-[#E4DED2]/20 bg-[#FFFFFF]/55 p-5 text-center text-sm text-[#5B564C]">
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
              className="space-y-5"
            >
              <div className="glass rounded-[4px] p-6 sm:p-7">
                <div className="mb-6 flex items-center gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-[4px] bg-[#FAF9F7] text-[#3150C2]">
                    <TimerReset className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-[#33312B]">Ton rythme</h2>
                    <p className="text-sm text-[#5A554B]">Personnalise le Pomodoro selon ta séance.</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  <Setting label="Travail" value={settings.work} suffix="min" min={5} max={120} onChange={(value) => updateSetting("work", value)} disabled={running} tone="blue" />
                  <Setting label="Pause courte" value={settings.shortBreak} suffix="min" min={1} max={30} onChange={(value) => updateSetting("shortBreak", value)} disabled={running} tone="mint" />
                  <Setting label="Grande pause" value={settings.longBreak} suffix="min" min={5} max={60} onChange={(value) => updateSetting("longBreak", value)} disabled={running} tone="coral" />
                  <Setting label="Grande pause après" value={settings.longBreakEvery} suffix="cycles" min={2} max={8} onChange={(value) => updateSetting("longBreakEvery", value)} disabled={running} tone="sun" />
                </div>
              </div>

              <div className="rounded-[4px] border border-[#1C8468]/20 bg-gradient-to-br from-[#FBFAF8] via-[#FFFFFF]/85 to-[#FAF8F6] p-6 shadow-[0_18px_55px_rgba(40, 34, 24, .09)]">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[4px] bg-[#FFFFFF] text-[#585349] shadow-sm">
                    <Coffee className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#3B3832]">Le cycle se gère tout seul</h3>
                    <p className="mt-1 text-sm leading-6 text-[#58544A]">
                      Après chaque session de travail, Menta lance une pause courte. Tous les {settings.longBreakEvery} pomodoros, la grande pause prend automatiquement le relais.
                    </p>
                  </div>
                </div>
              </div>
            </motion.aside>
          ) : null}
        </AnimatePresence>
      </motion.div>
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
      <div className="shrink-0 border-b border-[#E4DED2]/10 pb-4">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex min-h-9 items-center gap-2 rounded-full bg-[#F9F8F5] px-3 text-xs font-semibold text-[#676156] transition hover:bg-[#FAF9F7]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Toutes les fiches
        </button>
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#3150C2]">
          <span>{sheet.subject}</span><span>·</span><span>{sheet.type}</span><span>·</span><span>{sheet.level}</span>
          {sheet.demo ? <span className="rounded-full bg-[#1F6B56] px-2 py-0.5 text-[9px] text-ink">Exemple</span> : null}
        </div>
        <h3 className="mt-2 display-serif text-2xl font-semibold leading-tight text-[#33312B] sm:text-3xl">{sheet.title}</h3>
        {sheet.subtitle ? <p className="mt-2 text-sm leading-6 text-[#585349]">{sheet.subtitle}</p> : null}

        {sheet.quiz ? (
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-[4px] bg-[#FAF8F6] p-1.5">
            <button
              type="button"
              onClick={() => setMode("read")}
              className={`min-h-10 rounded-[4px] px-3 text-sm font-semibold transition ${mode === "read" ? "bg-[#FFFFFF] text-[#3D3A33] shadow-sm" : "text-[#5D584E]"}`}
            >
              Lire la fiche
            </button>
            <button
              type="button"
              onClick={() => setMode("quiz")}
              className={`min-h-10 rounded-[4px] px-3 text-sm font-semibold transition ${mode === "quiz" ? "bg-[#1F6B56] text-ink shadow-sm" : "text-[#676156]"}`}
            >
              Tester mes connaissances
            </button>
          </div>
        ) : null}
      </div>

      {mode === "quiz" && sheet.quiz ? (
        <div className="mt-4 min-h-0 flex-1">
          <ActiveRecallQuiz questions={sheet.quiz} title={sheet.title} />
        </div>
      ) : (
        <article className="mt-4 flex-1 overflow-y-auto pr-2 text-[#3F3C35]">
          {sheet.thesis ? (
            <div className="mb-6 rounded-[4px] border border-[#1C8468]/22 bg-[#FBFAF9] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#19755C]">
                <Brain className="h-4 w-4" /> Thèse directrice
              </div>
              <p className="text-sm leading-6">{sheet.thesis}</p>
            </div>
          ) : null}

          {sheet.sections?.map((section) => (
            <section key={section.title} className="mb-7">
              <h4 className="display-serif text-xl font-semibold leading-snug text-[#37342E]">{section.title}</h4>
              <div className="mt-3 space-y-3">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph.slice(0, 80)} className="text-[13.5px] leading-6 text-[#46423A]">{paragraph}</p>
                ))}
              </div>
              {section.points ? (
                <ul className="mt-4 space-y-2 rounded-[4px] bg-[#F9F8F5] p-4 text-[13px] leading-5 text-[#4B473F]">
                  {section.points.map((point) => <li key={point} className="flex gap-2"><span className="mt-1 text-[#3150C2]">◆</span><span>{point}</span></li>)}
                </ul>
              ) : null}
              {section.reference ? <p className="mt-3 text-[11px] font-medium italic leading-5 text-[#655F54]">Références : {section.reference}</p> : null}
            </section>
          ))}

          {sheet.distinctions ? (
            <section className="mb-7 rounded-[4px] border border-[#9E7412]/35 bg-[#FBFAF9] p-4">
              <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-[#AB7D13]">Distinctions à maîtriser</h4>
              <ul className="mt-3 space-y-2 text-[13px] leading-5 text-[#444039]">
                {sheet.distinctions.map((item) => <li key={item} className="flex gap-2"><span className="text-[#AB7E14]">—</span><span>{item}</span></li>)}
              </ul>
            </section>
          ) : null}

          {sheet.recall ? (
            <section className="mb-7 rounded-[4px] border border-[#C2552E]/20 bg-[#FAF8F6] p-4">
              <h4 className="text-sm font-bold uppercase tracking-[0.16em] text-[#CF5C33]">Rappel actif</h4>
              <p className="mt-1 text-xs leading-5 text-[#514D44]">Ferme la fiche et réponds sans regarder.</p>
              <ol className="mt-3 space-y-3 text-[13px] leading-5 text-[#454139]">
                {sheet.recall.map((question, index) => <li key={question}><span className="mr-2 font-bold text-[#CF5C33]">{index + 1}.</span>{question}</li>)}
              </ol>
              {sheet.quiz ? (
                <button
                  type="button"
                  onClick={() => setMode("quiz")}
                  className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[4px] bg-[#D8D6D1] px-4 py-2 text-sm font-semibold text-frost shadow-sm"
                >
                  <Brain className="h-4 w-4" /> Lancer le test actif
                </button>
              ) : null}
            </section>
          ) : null}

          {!sheet.sections ? (
            <div className="rounded-[4px] border border-dashed border-[#E4DED2]/18 bg-[#F8F7F4] p-5">
              <p className="text-sm leading-6 text-[#565148]">Cette fiche n’a pas encore de contenu lisible dans le mode Focus. Retrouve-la dans ta bibliothèque.</p>
              <Link href="/fiches" className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-[4px] bg-[#1F6B56] px-4 py-2 text-sm font-semibold text-ink">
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
  tone,
  onChange,
}: {
  label: string;
  value: number;
  suffix: string;
  min: number;
  max: number;
  disabled: boolean;
  tone: "blue" | "mint" | "coral" | "sun";
  onChange: (value: number) => void;
}) {
  const tones = {
    blue: "from-[#FBFAF8] to-[#F8F7F4] border-[#E4DED2]",
    mint: "from-[#FBFAF8] to-[#F8F7F4] border-[#E4DED2]",
    coral: "from-[#FAF9F7] to-[#F9F7F4] border-[#E4DED2]",
    sun: "from-[#FCFBF9] to-[#F9F8F5] border-[#E4DED2]",
  };

  return (
    <label className={`rounded-[4px] border bg-gradient-to-br p-4 ${tones[tone]} ${disabled ? "opacity-60" : ""}`}>
      <span className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-[#575248]">{label}</span>
      <div className="flex items-end gap-2">
        <input
          type="number"
          min={min}
          max={max}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
          className="w-full min-w-0 bg-transparent text-3xl font-semibold text-[#35322C] outline-none disabled:cursor-not-allowed"
        />
        <span className="pb-1 text-sm font-semibold text-[#5F5A4F]">{suffix}</span>
      </div>
    </label>
  );
}