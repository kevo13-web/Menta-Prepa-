"use client";

import { useEffect, useMemo, useState } from "react";
import { FOCUS_LOG_EVENT, computeFocusStats, readFocusLog, syncFocusLog, type FocusEntry } from "@/lib/focus/log";
import { minutesLabel } from "@/lib/planning/store";

/* Statistiques de concentration : ce qui a été fait aujourd'hui, la semaine
   jour par jour, la régularité et les matières travaillées. Des repères pour
   s'organiser, pas un score. */
export function FocusStats() {
  const [log, setLog] = useState<FocusEntry[] | null>(null);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    setLog(readFocusLog());
    void syncFocusLog().then(setLog);
    const onLog = (event: Event) => setLog((event as CustomEvent<FocusEntry[]>).detail);
    window.addEventListener(FOCUS_LOG_EVENT, onLog);
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => { window.removeEventListener(FOCUS_LOG_EVENT, onLog); window.clearInterval(timer); };
  }, []);

  const stats = useMemo(() => (log ? computeFocusStats(log, now) : null), [log, now]);

  if (!stats) {
    return (
      <section className="fstats" aria-busy="true" aria-labelledby="fstats-title">
        <h2 id="fstats-title" className="today-h2">Ta concentration</h2>
        <div className="sk mt-4 h-28 w-full" />
      </section>
    );
  }

  const empty = !log?.length;
  const max = Math.max(60, ...stats.week.map((day) => day.minutes));
  const diff = stats.weekMinutes - stats.lastWeekMinutes;

  return (
    <section className="fstats" aria-labelledby="fstats-title">
      <h2 id="fstats-title" className="today-h2">Ta concentration</h2>
      {empty ? (
        <p className="fstats-empty">Lance une première séance : chaque phase de travail terminée s’ajoute ici, avec la séance du planning sur laquelle tu travaillais.</p>
      ) : (
        <>
          <p className="fstats-lead">
            {stats.todayMinutes
              ? <>Aujourd’hui, <strong>{minutesLabel(stats.todayMinutes)}</strong> de concentration en {stats.todaySessions} séance{stats.todaySessions > 1 ? "s" : ""}.</>
              : <>Pas encore de séance aujourd’hui.</>}
            {" "}Cette semaine, <strong>{minutesLabel(stats.weekMinutes)}</strong>
            {stats.lastWeekMinutes > 0
              ? diff === 0 ? ", autant que la semaine dernière à la même heure." : <>, {diff > 0 ? `${minutesLabel(diff)} de plus` : `${minutesLabel(-diff)} de moins`} que la semaine dernière à la même heure.</>
              : "."}
          </p>

          <div className="fstats-grid">
            <ol className="fstats-week" aria-label="Minutes de concentration par jour cette semaine">
              {stats.week.map((day) => (
                <li key={day.key} className={day.isToday ? "is-today" : day.isFuture ? "is-future" : undefined} aria-label={`${day.label} : ${day.minutes ? minutesLabel(day.minutes) : "aucune séance"}`}>
                  <span className="fstats-value" aria-hidden>{day.minutes ? minutesLabel(day.minutes) : ""}</span>
                  <span className="fstats-bar" aria-hidden><span style={{ height: `${Math.round((day.minutes / max) * 100)}%` }} /></span>
                  <span className="fstats-day" aria-hidden>{day.label}</span>
                </li>
              ))}
            </ol>

            <dl className="fstats-facts">
              <div><dt>Régularité</dt><dd>{stats.activeDays14} jour{stats.activeDays14 > 1 ? "s" : ""} travaillé{stats.activeDays14 > 1 ? "s" : ""} sur les 14 derniers</dd></div>
              <div><dt>Jours d’affilée</dt><dd>{stats.streak ? `${stats.streak} jour${stats.streak > 1 ? "s" : ""}` : "Reprends aujourd’hui"}</dd></div>
              {stats.subjects.length ? (
                <div><dt>Matières cette semaine</dt><dd><ul className="fstats-subjects">{stats.subjects.slice(0, 4).map((item) => <li key={item.subject}><span>{item.subject}</span><span>{minutesLabel(item.minutes)}</span></li>)}</ul></dd></div>
              ) : null}
            </dl>
          </div>

          <div className="fstats-recent">
            <h3 className="fstats-h3">Dernières séances</h3>
            <ul>
              {stats.recent.map((entry) => (
                <li key={entry.at}>
                  <span className="fstats-when">{when(entry.at, now)}</span>
                  <span className="fstats-what">{entry.label || "Séance libre"}{entry.subject ? <span className="fstats-subject">, {entry.subject}</span> : null}</span>
                  <span className="fstats-dur">{minutesLabel(entry.minutes)}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}

function when(at: number, now: Date) {
  const date = new Date(at);
  const time = date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const days = Math.round((new Date(now.toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 864e5);
  if (days === 0) return `Aujourd’hui, ${time}`;
  if (days === 1) return `Hier, ${time}`;
  return `${date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}, ${time}`;
}
