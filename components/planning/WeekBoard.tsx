"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Loader2, Play, Redo2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { blockIsOverdue, dayDate, isTodayDay, isWork, minutesLabel, timeMinutes, type Block, type Day } from "@/lib/planning/store";

type Props = {
  days: Day[];
  completed: Set<string>;
  busyId: string | null;
  onToggle: (block: Block, done: boolean) => void;
  onFocus: (block: Block) => void;
  /** Absent quand la semaine est passée : il n'y a plus de créneau où reporter. */
  onPostpone?: (block: Block) => void;
};

const TYPE_LABEL: Record<string, string> = { cours: "Cours", revision: "Révision", fichage: "Fiche", dissertation: "Dissertation", oral: "Oral", repos: "Repos" };

function timeLabel(value: string) {
  const m = timeMinutes(value);
  return m >= 24 * 60 ? value : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}

function dayNumber(day: Day) {
  const iso = dayDate(day);
  return iso ? String(Number(iso.slice(8, 10))) : "";
}

/* Semaine en colonnes (grand écran) ou jour par jour avec onglets (téléphone, tablette). */
export function WeekBoard({ days, completed, busyId, onToggle, onFocus, onPostpone }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  const todayIndex = useMemo(() => (now ? days.findIndex((d) => isTodayDay(d, now)) : -1), [days, now]);
  const [selected, setSelected] = useState(0);

  useEffect(() => { setNow(new Date()); }, []);
  useEffect(() => { if (todayIndex >= 0) setSelected(todayIndex); }, [todayIndex]);

  const sorted = useMemo(() => days.map((day) => ({ ...day, blocks: [...day.blocks].sort((a, b) => timeMinutes(a.time) - timeMinutes(b.time)) })), [days]);

  const renderBlock = (day: Day, block: Block, compact: boolean) => {
    const work = isWork(block);
    const done = completed.has(block.id);
    const late = now ? blockIsOverdue(day, block, completed, now) : false;
    const busy = busyId === block.id;
    return (
      <li key={block.id} className={cn("wb-block", `is-${work ? "work" : block.type}`, done && "is-done", late && "is-late", compact && "is-compact")}>
        <div className="wb-block-top">
          <span className="wb-time">{timeLabel(block.time)}</span>
          <span className="wb-type">{late ? "En retard" : TYPE_LABEL[block.type] && TYPE_LABEL[block.type] !== block.label ? TYPE_LABEL[block.type] : ""}</span>
          {work ? (
            <button
              type="button"
              role="checkbox"
              aria-checked={done}
              aria-label={done ? `Marquer « ${block.label} » comme à faire` : `Marquer « ${block.label} » comme faite`}
              className="wb-check"
              onClick={() => onToggle(block, !done)}
            >
              {done ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
            </button>
          ) : null}
        </div>
        <p className="wb-label">{block.label}</p>
        <p className="wb-meta">{[block.subject && block.type !== "repos" ? block.subject : "", minutesLabel(block.duration)].filter(Boolean).join(", ")}</p>
        {work && !done ? (
          <div className="wb-actions">
            <button type="button" onClick={() => onFocus(block)} className="wb-action"><Play className="h-3.5 w-3.5" />Focus</button>
            {onPostpone ? <button type="button" onClick={() => onPostpone(block)} disabled={!!busyId} className="wb-action" aria-busy={busy}>
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Redo2 className="h-3.5 w-3.5" />}Reporter
            </button> : null}
          </div>
        ) : null}
      </li>
    );
  };

  const current = sorted[selected] ?? sorted[0];

  return (
    <div className="wb">
      {/* grand écran : la semaine entière */}
      <div className="wb-grid" role="list" aria-label="Semaine">
        {sorted.map((day, i) => (
          <section key={`${day.day}-${i}`} role="listitem" className={cn("wb-day", i === todayIndex && "is-today")} aria-label={`${day.day}${dayNumber(day) ? ` ${dayNumber(day)}` : ""}`}>
            <header className="wb-day-head">
              <span className="wb-day-name">{day.day.slice(0, 3)}</span>
              <span className="wb-day-num" data-num>{dayNumber(day)}</span>
            </header>
            {day.focus ? <p className="wb-day-focus">{day.focus}</p> : null}
            <ul className="wb-list">{day.blocks.map((block) => renderBlock(day, block, true))}</ul>
          </section>
        ))}
      </div>

      {/* téléphone et tablette : un jour à la fois */}
      <div className="wb-tabs-view">
        <div className="wb-tabs" role="tablist" aria-label="Jours de la semaine">
          {sorted.map((day, i) => {
            const work = day.blocks.filter(isWork);
            const left = work.filter((b) => !completed.has(b.id)).length;
            return (
              <button
                key={`${day.day}-${i}`}
                type="button"
                role="tab"
                aria-selected={i === selected}
                aria-controls="wb-panel"
                id={`wb-tab-${i}`}
                onClick={() => setSelected(i)}
                className={cn("wb-tab", i === todayIndex && "is-today")}
              >
                <span>{day.day.slice(0, 3)}</span>
                <strong data-num>{dayNumber(day) || i + 1}</strong>
                <span className={cn("wb-tab-dot", work.length > 0 && left === 0 && "is-done")} aria-hidden="true" />
              </button>
            );
          })}
        </div>
        {current ? (
          <div id="wb-panel" role="tabpanel" aria-labelledby={`wb-tab-${selected}`} className="wb-panel">
            <p className="wb-panel-head">
              <strong>{current.day}</strong>
              {current.focus ? <span className="text-muted">, {current.focus}</span> : null}
            </p>
            <ul className="wb-list">{current.blocks.map((block) => renderBlock(current, block, false))}</ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
