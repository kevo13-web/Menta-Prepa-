"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, CalendarPlus, Play, Send, WandSparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { usePomodoro } from "@/components/PomodoroProvider";
import { ReviewSession } from "@/components/ReviewSession";
import { writeFocusTask } from "@/lib/focus/task";
import { CONCOURS_KEY, daysUntil, saveConcoursDate } from "@/lib/concours";
import {
  PLANNING_EVENT,
  PROGRESS_KEY,
  findToday,
  isPlanOutdated,
  isWork,
  localDateKey,
  minutesLabel,
  readLocalPlanning,
  sanitizePlanning,
  savePlanning,
  timeMinutes,
  toggleCompleted,
  type Block,
  type SavedPlanning,
} from "@/lib/planning/store";

type Sheet = { id: string; title: string; subject: string; mastery: number };
type Deadline = { id: string; label: string; date: string | null; source: "coach" | "planning" };

type Data =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "ready"; name: string; sheets: Sheet[]; deadlines: Deadline[]; concours: string | null };

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function isoWeek(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function greeting(now: Date) {
  const h = now.getHours();
  if (h < 5) return "Il est tard";
  if (h < 12) return "Bonjour";
  if (h < 18) return "Bon après-midi";
  return "Bonsoir";
}

function shortDate(iso: string) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
}

function timeLabel(value: string) {
  const m = timeMinutes(value);
  if (m >= 24 * 60) return value;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
}

export function TodayView() {
  const router = useRouter();
  const { start } = usePomodoro();
  const [data, setData] = useState<Data>({ status: "loading" });
  const [planning, setPlanning] = useState<SavedPlanning | null>(null);
  const [planLoaded, setPlanLoaded] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  /* chargement : copie locale d'abord (affichage immédiat), puis le compte */
  useEffect(() => {
    let cancelled = false;
    const local = readLocalPlanning();
    if (local) setPlanning(local);
    const load = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (!cancelled) { setData({ status: "anonymous" }); setPlanLoaded(true); }
        return;
      }
      const today = localDateKey();
      const [progress, sheets, remembered] = await Promise.all([
        supabase.from("user_progress").select("key, value").eq("user_id", user.id).in("key", [PROGRESS_KEY, CONCOURS_KEY]),
        supabase.from("study_sheets").select("id, title, subject, mastery").eq("user_id", user.id).order("mastery", { ascending: true }).limit(200),
        supabase.from("learner_memory").select("id, content, due_on").eq("user_id", user.id).eq("status", "active").eq("kind", "echeance").gte("due_on", today).order("due_on").limit(8),
      ]);
      if (cancelled) return;
      const rows = (progress.data ?? []) as { key: string; value: unknown }[];
      const saved = sanitizePlanning(rows.find((row) => row.key === PROGRESS_KEY)?.value);
      const concoursValue = rows.find((row) => row.key === CONCOURS_KEY)?.value as { date?: string | null } | undefined;
      setPlanning(saved);
      setPlanLoaded(true);

      const fromCoach: Deadline[] = ((remembered.data ?? []) as { id: string; content: string; due_on: string }[]).map((item) => ({ id: item.id, label: item.content, date: item.due_on, source: "coach" }));
      const fromPlanning: Deadline[] = String(saved?.inputs?.deadlines ?? "")
        .split(/[\n;]+/)
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 5)
        .map((label, i) => ({ id: `p${i}`, label, date: null, source: "planning" }));
      const meta = user.user_metadata as Record<string, unknown> | undefined;
      const full = typeof meta?.full_name === "string" ? meta.full_name.trim() : "";
      setData({
        status: "ready",
        name: full.split(" ")[0] || "",
        sheets: (sheets.data as Sheet[] | null) ?? [],
        deadlines: [...fromCoach, ...fromPlanning],
        concours: typeof concoursValue?.date === "string" ? concoursValue.date : null,
      });
    };
    void load().catch(() => { if (!cancelled) { setData({ status: "anonymous" }); setPlanLoaded(true); } });
    const onPlanning = (event: Event) => setPlanning(sanitizePlanning((event as CustomEvent).detail));
    window.addEventListener(PLANNING_EVENT, onPlanning);
    return () => { cancelled = true; window.removeEventListener(PLANNING_EVENT, onPlanning); };
  }, []);

  const day = useMemo(() => {
    if (!planning || !now) return null;
    const days = planning.plan.days;
    const today = findToday(days, now);
    const done = new Set(planning.completedIds);
    const tasks = (today?.blocks ?? []).filter(isWork).sort((a, b) => timeMinutes(a.time) - timeMinutes(b.time));
    const remaining = tasks.filter((block) => !done.has(block.id));
    const week = days.map((d) => {
      const work = d.blocks.filter(isWork);
      const planned = work.reduce((s, b) => s + b.duration, 0);
      const achieved = work.filter((b) => done.has(b.id)).reduce((s, b) => s + b.duration, 0);
      return { key: `${d.day}-${d.date ?? ""}`, label: d.day.slice(0, 3), planned, achieved, isToday: d === today, count: work.length, doneCount: work.filter((b) => done.has(b.id)).length };
    });
    const allWork = days.flatMap((d) => d.blocks.filter(isWork));
    return {
      outdated: isPlanOutdated(days, now),
      tasks,
      done,
      next: remaining[0] ?? null,
      doneToday: tasks.length - remaining.length,
      remainingMinutes: remaining.reduce((s, b) => s + b.duration, 0),
      week,
      weekDone: allWork.filter((b) => done.has(b.id)).length,
      weekCount: allWork.length,
      weekMinutesDone: allWork.filter((b) => done.has(b.id)).reduce((s, b) => s + b.duration, 0),
      weekMinutes: allWork.reduce((s, b) => s + b.duration, 0),
    };
  }, [planning, now]);

  const setDone = useCallback(async (block: Block, value: boolean) => {
    if (!planning) return;
    const before = planning;
    const next = toggleCompleted(planning, block.id, value);
    setPlanning(next);
    setError("");
    try {
      await savePlanning(next);
    } catch (cause) {
      setPlanning(before);
      setError(cause instanceof Error ? cause.message : "Enregistrement impossible.");
    }
  }, [planning]);

  const focusOn = (block: Block) => {
    writeFocusTask({ blockId: block.id, label: block.label, subject: block.subject, minutes: block.duration, startedAt: Date.now() });
    start();
    router.push("/focus");
  };

  if (!now) return <TodaySkeleton />;

  const dateTitle = capitalize(now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));

  return (
    <div className="today">
      <header className="today-head">
        <div>
          <h1 className="today-date">{dateTitle}</h1>
          <p className="today-sub">
            {data.status === "ready" && data.name ? `${greeting(now)} ${data.name}. ` : `${greeting(now)}. `}
            <span className="text-muted">Semaine {isoWeek(now)}</span>
            {day && day.tasks.length ? <span className="text-muted">, {day.doneToday} séance{day.doneToday > 1 ? "s" : ""} faite{day.doneToday > 1 ? "s" : ""} sur {day.tasks.length} aujourd’hui</span> : null}
          </p>
        </div>
        {data.status === "ready" ? <ConcoursCountdown date={data.concours} onChange={(date) => setData({ ...data, concours: date })} /> : null}
      </header>

      {error ? <p role="alert" className="today-error">{error}</p> : null}

      {data.status === "anonymous" ? (
        <AnonymousToday />
      ) : (
        <div className="today-grid">
          <div className="today-main">
            <NowPanel loading={!planLoaded} hasPlan={!!planning} day={day} onFocus={focusOn} onDone={(b) => void setDone(b, true)} />

            {day && day.tasks.length ? (
              <section aria-labelledby="seances" className="today-section">
                <div className="today-section-head">
                  <h2 id="seances" className="today-h2">Séances du jour</h2>
                  <span className="text-sm text-muted">{day.remainingMinutes ? `${minutesLabel(day.remainingMinutes)} restantes` : "Tout est fait"}</span>
                </div>
                <ul className="today-list">
                  {day.tasks.map((block) => {
                    const isDone = day.done.has(block.id);
                    return (
                      <li key={block.id} className={cn("today-row", isDone && "is-done")}>
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={isDone}
                          aria-label={isDone ? `Marquer « ${block.label} » comme à faire` : `Marquer « ${block.label} » comme faite`}
                          className="today-check"
                          onClick={() => void setDone(block, !isDone)}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
                        </button>
                        <span className="today-time" data-num>{timeLabel(block.time)}</span>
                        <span className="today-label">{block.label}</span>
                        <span className="today-meta">{block.subject ? `${block.subject}, ` : ""}{minutesLabel(block.duration)}</span>
                        {!isDone ? (
                          <button type="button" className="today-row-action" onClick={() => focusOn(block)} aria-label={`Lancer un Focus sur « ${block.label} »`}>
                            <Play className="h-3.5 w-3.5" />
                          </button>
                        ) : <span className="today-row-action" aria-hidden="true" />}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ) : null}

            <ReviewSession />

            {day && day.weekCount && !day.outdated ? (
              <section aria-labelledby="semaine" className="today-section">
                <div className="today-section-head">
                  <h2 id="semaine" className="today-h2">Ta semaine</h2>
                  <Link href="/planning" className="today-link">Ouvrir le planning<ArrowUpRight className="h-3.5 w-3.5" /></Link>
                </div>
                <p className="mb-4 text-sm text-muted">
                  <span className="font-semibold text-fg" data-num>{day.weekDone} séances sur {day.weekCount}</span>, soit {minutesLabel(day.weekMinutesDone)} de travail sur {minutesLabel(day.weekMinutes)} prévues.
                </p>
                <ol className="today-week" aria-label="Avancement jour par jour">
                  {day.week.map((d) => (
                    <li key={d.key} className={cn("today-week-day", d.isToday && "is-today")} title={`${minutesLabel(d.achieved)} faites sur ${minutesLabel(d.planned)}`}>
                      <span className="today-week-label">{capitalize(d.label)}</span>
                      <span className="today-week-bar" aria-hidden="true">
                        <span style={{ width: d.planned ? `${Math.round((d.achieved / d.planned) * 100)}%` : "0%" }} />
                      </span>
                      <span className="sr-only">{d.doneCount} séances faites sur {d.count}</span>
                      <span className="today-week-count" aria-hidden="true" data-num>{d.count ? `${d.doneCount}/${d.count}` : "repos"}</span>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
          </div>

          <aside className="today-side" aria-label="À garder en vue">
            <Deadlines data={data} now={now} />
            <SheetsToReview data={data} />
            <AskCoach />
          </aside>
        </div>
      )}
    </div>
  );
}

function NowPanel({ loading, hasPlan, day, onFocus, onDone }: {
  loading: boolean;
  hasPlan: boolean;
  day: { outdated: boolean; tasks: Block[]; next: Block | null } | null;
  onFocus: (block: Block) => void;
  onDone: (block: Block) => void;
}) {
  if (loading && !hasPlan) return <div className="today-now is-loading" aria-busy="true"><span className="sk w-40" /><span className="sk h-7 w-3/4" /><span className="sk w-1/2" /></div>;

  if (!hasPlan) {
    return (
      <section className="today-now" aria-labelledby="maintenant">
        <p className="today-now-kicker">Pour commencer</p>
        <h2 id="maintenant" className="today-now-title">Construis ta semaine en deux minutes.</h2>
        <p className="today-now-text">Donne ton emploi du temps (une photo suffit) et tes échéances : Menta place tes séances de travail autour de tes cours et les réajuste quand la semaine déraille.</p>
        <div className="today-now-actions">
          <Link href="/planning#generer" className="btn btn-primary"><WandSparkles className="h-4 w-4" />Créer mon planning</Link>
        </div>
      </section>
    );
  }

  if (day?.outdated) {
    return (
      <section className="today-now" aria-labelledby="maintenant">
        <p className="today-now-kicker">Nouvelle semaine</p>
        <h2 id="maintenant" className="today-now-title">Ton dernier planning est terminé.</h2>
        <p className="today-now-text">Prépare la semaine qui commence : Menta reprend ton cursus, il te reste à vérifier ton emploi du temps et tes échéances.</p>
        <div className="today-now-actions">
          <Link href="/planning#generer" className="btn btn-primary"><WandSparkles className="h-4 w-4" />Préparer ma semaine</Link>
          <Link href="/planning" className="today-link ml-1">Revoir la semaine passée</Link>
        </div>
      </section>
    );
  }

  if (!day?.tasks.length) {
    return (
      <section className="today-now" aria-labelledby="maintenant">
        <p className="today-now-kicker">Aujourd’hui</p>
        <h2 id="maintenant" className="today-now-title">Pas de séance de travail prévue.</h2>
        <p className="today-now-text">Profite-en pour récupérer, ou fais tes cartes de révision du jour ci-dessous : dix minutes suffisent.</p>
      </section>
    );
  }

  if (!day.next) {
    return (
      <section className="today-now is-done" aria-labelledby="maintenant">
        <p className="today-now-kicker">Journée terminée</p>
        <h2 id="maintenant" className="today-now-title">Tout ce qui était prévu est fait.</h2>
        <p className="today-now-text">Tu peux couper sans culpabiliser. Le sommeil fait aussi partie du travail : c’est pendant la nuit que la mémoire consolide ce que tu as revu.</p>
      </section>
    );
  }

  const next = day.next;
  return (
    <section className="today-now" aria-labelledby="maintenant">
      <p className="today-now-kicker">Prochaine séance, {timeLabel(next.time)}</p>
      <h2 id="maintenant" className="today-now-title">{next.label}</h2>
      <p className="today-now-text">
        {[next.subject, minutesLabel(next.duration)].filter(Boolean).join(", ")}
        {next.reason ? <><br />{next.reason}</> : null}
      </p>
      <div className="today-now-actions">
        <button type="button" className="btn btn-primary" onClick={() => onFocus(next)}><Play className="h-4 w-4" />Lancer en Focus</button>
        <button type="button" className="btn btn-ghost" onClick={() => onDone(next)}><Check className="h-4 w-4" />C’est fait</button>
        <Link href="/planning" className="today-link ml-1">Reporter ou réorganiser</Link>
      </div>
    </section>
  );
}

function ConcoursCountdown({ date, onChange }: { date: string | null; onChange: (date: string | null) => void }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(date ?? "");
  const [status, setStatus] = useState("");
  const days = date ? daysUntil(date) : null;

  const save = async (next: string | null) => {
    setStatus("");
    try {
      await saveConcoursDate(next);
      onChange(next);
      setEditing(false);
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : "Enregistrement impossible.");
    }
  };

  if (editing) {
    return (
      <form className="today-countdown is-editing" onSubmit={(event) => { event.preventDefault(); if (value) void save(value); }}>
        <label htmlFor="concours-date" className="text-sm font-medium text-fg2">Premier jour des écrits</label>
        <div className="flex gap-2">
          <input id="concours-date" type="date" value={value} min={localDateKey()} onChange={(event) => setValue(event.target.value)} className="today-input" required />
          <button type="submit" className="btn btn-primary">Enregistrer</button>
        </div>
        <div className="flex gap-3 text-sm">
          <button type="button" className="today-link" onClick={() => setEditing(false)}>Annuler</button>
          {date ? <button type="button" className="today-link" onClick={() => void save(null)}>Retirer la date</button> : null}
        </div>
        {status ? <p role="alert" className="text-sm text-warn">{status}</p> : null}
      </form>
    );
  }

  if (days === null || days < 0) {
    return (
      <button type="button" className="today-countdown-add" onClick={() => setEditing(true)}>
        <CalendarPlus className="h-4 w-4" />Ajouter la date des écrits
      </button>
    );
  }

  return (
    <button type="button" className="today-countdown" onClick={() => { setValue(date ?? ""); setEditing(true); }} aria-label={`${days} jours avant les écrits, le ${shortDate(date!)}. Modifier la date`}>
      <span className="today-countdown-num" data-num>J-{days}</span>
      <span className="today-countdown-label">avant les écrits</span>
    </button>
  );
}

function Deadlines({ data, now }: { data: Data; now: Date }) {
  if (data.status !== "ready") return <div className="today-side-block"><span className="sk w-24" /><span className="sk w-full" /><span className="sk w-2/3" /></div>;
  return (
    <section className="today-side-block" aria-labelledby="echeances">
      <h2 id="echeances" className="today-h3">Échéances</h2>
      {data.deadlines.length ? (
        <ul className="today-deadlines">
          {data.deadlines.map((item) => {
            const diff = item.date ? daysUntil(item.date, now) : null;
            return (
              <li key={item.id}>
                <span className={cn("today-deadline-when", diff !== null && diff <= 3 && "is-close")}>
                  {diff === null ? "à venir" : diff === 0 ? "aujourd’hui" : diff === 1 ? "demain" : shortDate(item.date!)}
                </span>
                <span className="today-deadline-label">{item.label}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted">Aucune échéance notée. Ajoute tes khôlles et DS au planning, ou dis-les au coach : il les retient.</p>
      )}
    </section>
  );
}

function SheetsToReview({ data }: { data: Data }) {
  if (data.status !== "ready") return null;
  const toReview = data.sheets.filter((sheet) => sheet.mastery < 80).slice(0, 4);
  return (
    <section className="today-side-block" aria-labelledby="fiches-fragiles">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="fiches-fragiles" className="today-h3">Fiches fragiles</h2>
        <Link href="/fiches" className="today-link">Toutes</Link>
      </div>
      {toReview.length ? (
        <ul className="today-sheets">
          {toReview.map((sheet) => (
            <li key={sheet.id}>
              <Link href={`/fiches/${sheet.id}`} className="today-sheet">
                <span className="today-sheet-title">{sheet.title}</span>
                <span className="today-sheet-meta">
                  <span>{sheet.subject}</span>
                  <span className="today-meter" role="img" aria-label={`Maîtrise ${sheet.mastery} %`}><span style={{ width: `${sheet.mastery}%` }} /></span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">
          {data.sheets.length ? "Toutes tes fiches sont maîtrisées." : <>Pas encore de fiche. <Link href="/fiches/creer" className="today-link">Crée la première depuis ton cours</Link></>}
        </p>
      )}
    </section>
  );
}

function AskCoach() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  return (
    <section className="today-side-block" aria-labelledby="demander">
      <h2 id="demander" className="today-h3">Bloqué sur quelque chose ?</h2>
      <form
        className="today-ask"
        onSubmit={(event) => {
          event.preventDefault();
          const q = question.trim();
          router.push(q ? `/coaching?q=${encodeURIComponent(q)}` : "/coaching");
        }}
      >
        <label htmlFor="ask-coach" className="sr-only">Ta question au coach</label>
        <input id="ask-coach" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Pose ta question au coach" className="bg-transparent" />
        <button type="submit" aria-label="Envoyer au coach"><Send className="h-4 w-4" /></button>
      </form>
    </section>
  );
}

function AnonymousToday() {
  return (
    <section className="today-now" aria-labelledby="maintenant">
      <p className="today-now-kicker">Ton cockpit de prépa</p>
      <h2 id="maintenant" className="today-now-title">Connecte-toi pour retrouver ta journée.</h2>
      <p className="today-now-text">Ta prochaine séance, tes cartes de révision du jour, tes échéances et le compte à rebours jusqu’aux écrits, sur un seul écran.</p>
      <div className="today-now-actions">
        <Link href="/auth" className="btn btn-primary">Se connecter</Link>
        <Link href="/auth" className="btn btn-ghost">Créer un compte gratuit</Link>
      </div>
    </section>
  );
}

function TodaySkeleton() {
  return (
    <div className="today" aria-busy="true">
      <div className="today-head"><span className="sk h-10 w-72" /></div>
      <div className="today-now is-loading"><span className="sk w-40" /><span className="sk h-7 w-3/4" /><span className="sk w-1/2" /></div>
    </div>
  );
}
