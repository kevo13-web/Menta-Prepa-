"use client";

import { ProgressBar } from "@/components/ProgressBar";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Check, ChevronRight, Circle, Clock, Play, Plus, Sparkles, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ScheduleBlock = {
  id: string;
  label: string;
  time: string;
  duration: number;
  type: "cours" | "revision" | "fichage" | "dissertation" | "oral" | "repos";
  subject?: string;
  reason?: string;
};

export type DaySchedule = {
  day: string;
  date?: string;
  focus: string;
  energy?: "léger" | "modéré" | "intense";
  blocks: ScheduleBlock[];
};

type CalendarWeekProps = {
  days: DaySchedule[];
  completedIds?: string[];
  onToggle?: (id: string) => void;
  today?: string;
  editable?: boolean;
  onDaysChange?: (days: DaySchedule[]) => void;
};

const blockStyles: Record<ScheduleBlock["type"], string> = {
  cours: "border-line bg-surface/80 text-fg2",
  revision: "border-line/20 bg-paper text-fg2",
  fichage: "border-success/28 bg-surface text-fg2",
  dissertation: "border-warn/28 bg-surface text-fg2",
  oral: "border-sun/42 bg-surface text-fg2",
  repos: "border-line bg-surface text-muted",
};

const energyStyles = {
  léger: "bg-surface text-success",
  modéré: "bg-paper text-muted",
  intense: "bg-surface text-warn",
};

const editField = "rounded-[4px] border border-line bg-surface/85 px-3 py-2 text-xs text-fg2 outline-none focus:border-line focus:ring-3 focus:ring-line/8";

export function CalendarWeek({ days, completedIds = [], onToggle, today, editable = false, onDaysChange }: CalendarWeekProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [lastDeleted, setLastDeleted] = useState<{ dayIndex: number; blockIndex: number; block: ScheduleBlock } | null>(null);

  function changeDay(index: number, patch: Partial<DaySchedule>) {
    if (!onDaysChange) return;
    onDaysChange(days.map((day, dayIndex) => dayIndex === index ? { ...day, ...patch } : day));
  }

  function changeBlock(dayIndex: number, blockIndex: number, patch: Partial<ScheduleBlock>) {
    if (!onDaysChange) return;
    onDaysChange(days.map((day, index) => index !== dayIndex ? day : {
      ...day,
      blocks: day.blocks.map((block, indexBlock) => indexBlock === blockIndex ? { ...block, ...patch } : block),
    }));
  }

  function deleteBlock(dayIndex: number, blockIndex: number) {
    if (!onDaysChange) return;
    const removed = days[dayIndex]?.blocks[blockIndex];
    if (removed) setLastDeleted({ dayIndex, blockIndex, block: removed });
    onDaysChange(days.map((day, index) => index !== dayIndex ? day : {
      ...day,
      blocks: day.blocks.filter((_, indexBlock) => indexBlock !== blockIndex),
    }));
  }

  /* annulation de la dernière suppression (aucune action destructive sans retour possible) */
  function undoDelete() {
    if (!onDaysChange || !lastDeleted) return;
    const { dayIndex, blockIndex, block } = lastDeleted;
    onDaysChange(days.map((day, index) => {
      if (index !== dayIndex) return day;
      const blocks = [...day.blocks];
      blocks.splice(Math.min(blockIndex, blocks.length), 0, block);
      return { ...day, blocks };
    }));
    setLastDeleted(null);
  }

  function addBlock(dayIndex: number) {
    if (!onDaysChange) return;
    const newBlock: ScheduleBlock = {
      id: `custom-${Date.now()}-${dayIndex}`,
      time: "18:00",
      duration: 45,
      label: "Nouveau bloc de travail",
      type: "revision",
      subject: "",
      reason: "Ajouté manuellement",
    };
    onDaysChange(days.map((day, index) => index === dayIndex ? { ...day, blocks: [...day.blocks, newBlock] } : day));
  }

  if (selectedIndex !== null && days[selectedIndex]) {
    const day = days[selectedIndex];
    const isToday = today?.toLowerCase() === day.day.toLowerCase();
    const done = day.blocks.filter((block) => block.type !== "repos" && completedIds.includes(block.id)).length;
    const workBlocks = day.blocks.filter((block) => block.type !== "repos").length;
    const dayProgress = workBlocks ? Math.round((done / workBlocks) * 100) : 0;

    return (
      <section className="overflow-hidden rounded-[4px] border border-line/18 bg-gradient-to-br from-paper via-surface to-surface p-5 shadow-[0_20px_58px_rgba(var(--c-shade),.09)] sm:p-7">
        <div className="flex flex-col gap-5 border-b border-line/10 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <button type="button" onClick={() => setSelectedIndex(null)} className="inline-flex items-center gap-2 rounded-full bg-line px-3 py-1.5 text-xs font-bold text-muted shadow-sm transition motion-safe:hover:-translate-y-0.5"><ArrowLeft className="h-3.5 w-3.5" /> Toute la semaine</button>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <h3 className="display-serif text-4xl font-semibold text-fg2">{day.day}</h3>
              {day.date ? <span className="rounded-full bg-line px-3 py-1 text-xs font-semibold text-muted">{day.date}</span> : null}
              {isToday ? <span className="rounded-full bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-[0.13em] text-on-accent">Aujourd’hui</span> : null}
              {day.energy ? <span className={cn("rounded-full px-3 py-1 text-[10px] font-bold", energyStyles[day.energy])}>{day.energy}</span> : null}
            </div>
            {editable ? (
              <input value={day.focus} onChange={(event) => changeDay(selectedIndex, { focus: event.target.value })} className={`${editField} mt-4 w-full min-w-[280px] sm:min-w-[480px]`} aria-label="Objectif de la journée" />
            ) : <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{day.focus}</p>}
          </div>
          <div className="min-w-40 rounded-[4px] bg-surface/75 p-4 shadow-sm">
            <div className="flex items-center justify-between text-xs font-semibold text-muted"><span>Journée réalisée</span><span>{dayProgress}%</span></div>
            <ProgressBar value={dayProgress} label="Journée réalisée" className="mt-2" />
            <p className="mt-2 text-[10px] text-muted">{done}/{workBlocks} blocs terminés</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-2">
          {day.blocks.map((block, blockIndex) => {
            const completed = completedIds.includes(block.id);
            const canFocus = block.type !== "repos" && block.type !== "cours";
            return (
              <div key={block.id} className={cn("rounded-[4px] border p-4 shadow-[0_8px_24px_rgba(var(--c-shade),.04)]", blockStyles[block.type], completed && "opacity-60")}>
                {editable ? (
                  <div className="grid gap-3">
                    <div className="grid grid-cols-[1fr_90px_auto] gap-2">
                      <input type={/^\d{2}:\d{2}$/.test(block.time) ? "time" : "text"} value={block.time} onChange={(event) => changeBlock(selectedIndex, blockIndex, { time: event.target.value })} className={editField} aria-label="Heure de début" />
                      <input type="number" min={10} max={180} value={block.duration} onChange={(event) => changeBlock(selectedIndex, blockIndex, { duration: Math.max(10, Number(event.target.value) || 10) })} className={editField} aria-label="Durée en minutes" inputMode="numeric" />
                      <button type="button" onClick={() => deleteBlock(selectedIndex, blockIndex)} className="grid h-9 w-9 place-items-center rounded-[4px] border border-warn/25 bg-surface/80 text-warn transition hover:bg-surface" aria-label={`Supprimer le bloc « ${block.label || "sans nom"} »`}><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <input value={block.label} onChange={(event) => changeBlock(selectedIndex, blockIndex, { label: event.target.value })} className={editField} aria-label="Nom du bloc" />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input value={block.subject || ""} onChange={(event) => changeBlock(selectedIndex, blockIndex, { subject: event.target.value })} className={editField} placeholder="Matière" aria-label="Matière" />
                      <select value={block.type} onChange={(event) => changeBlock(selectedIndex, blockIndex, { type: event.target.value as ScheduleBlock["type"] })} className={editField} aria-label="Type de bloc">
                        <option value="cours">Cours</option><option value="revision">Révision</option><option value="fichage">Fichage</option><option value="dissertation">Dissertation / devoir</option><option value="oral">Oral</option><option value="repos">Repos</option>
                      </select>
                    </div>
                    <input value={block.reason || ""} onChange={(event) => changeBlock(selectedIndex, blockIndex, { reason: event.target.value })} className={editField} placeholder="Pourquoi ce bloc ?" aria-label="Raison" />
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    {block.type !== "repos" && onToggle ? (
                      <button type="button" onClick={() => onToggle(block.id)} role="checkbox" aria-checked={completed} aria-label={`${block.label} réalisé`} className="mt-1 shrink-0 transition motion-safe:hover:scale-110">{completed ? <Check className="h-5 w-5 rounded-full bg-success p-0.5 text-fg" /> : <Circle className="h-5 w-5 text-muted" />}</button>
                    ) : <Sparkles className="mt-1 h-5 w-5 shrink-0 opacity-45" />}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted"><span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{block.time}</span><span>· {block.duration} min</span>{block.subject ? <span className="rounded-full bg-line px-2 py-0.5">{block.subject}</span> : null}</div>
                      <h4 className={cn("mt-2 text-base font-bold leading-6", completed && "line-through")}>{block.label}</h4>
                      {block.reason ? <p className="mt-2 text-xs leading-5 opacity-70">{block.reason}</p> : null}
                      {canFocus && !completed ? <Link href="/focus" className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-line px-3 py-1.5 text-xs font-bold shadow-sm transition motion-safe:hover:-translate-y-0.5"><Play className="h-3.5 w-3.5" /> Lancer en Focus</Link> : null}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {lastDeleted && lastDeleted.dayIndex === selectedIndex ? (
          <p role="status" className="mt-5 flex flex-wrap items-center gap-3 rounded-[4px] border border-line bg-surface px-4 py-3 text-sm text-fg2">
            Bloc « {lastDeleted.block.label || "sans nom"} » supprimé.
            <button type="button" onClick={undoDelete} className="font-semibold text-accent underline-offset-2 hover:underline">Annuler</button>
          </p>
        ) : null}
        {editable ? <button type="button" onClick={() => addBlock(selectedIndex)} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-[4px] border border-dashed border-line/35 bg-surface/65 px-4 py-2.5 text-sm font-bold text-muted transition hover:bg-surface"><Plus className="h-4 w-4" /> Ajouter un bloc</button> : null}
      </section>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {days.map((day, index) => {
        const isToday = today?.toLowerCase() === day.day.toLowerCase();
        const done = day.blocks.filter((block) => block.type !== "repos" && completedIds.includes(block.id)).length;
        const workBlocks = day.blocks.filter((block) => block.type !== "repos").length;
        const dayProgress = workBlocks ? Math.round((done / workBlocks) * 100) : 0;

        return (
          <section key={`${day.day}-${day.date || index}`} className={cn("relative overflow-hidden rounded-[4px] border bg-surface/72 p-4 shadow-[0_14px_38px_rgba(var(--c-shade),.06)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(var(--c-shade),.10)]", isToday ? "border-line/32 ring-4 ring-line/6" : "border-line")}>
            {isToday ? <div className="absolute right-[-35px] top-[-35px] h-28 w-28 rounded-full bg-line/10 blur-2xl" /> : null}
            <div className="relative">
              <button type="button" onClick={() => setSelectedIndex(index)} className="mb-4 flex w-full items-start justify-between gap-3 border-b border-line pb-4 text-left transition hover:opacity-80">
                <div>
                  <div className="flex items-center gap-2"><h3 className="display-serif text-xl font-semibold text-fg2">{day.day}</h3>{isToday ? <span className="rounded-full bg-accent px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.13em] text-on-accent">Aujourd’hui</span> : null}</div>
                  {day.date ? <p className="mt-0.5 text-[11px] font-medium text-muted">{day.date}</p> : null}
                  <p className="mt-2 text-xs leading-5 text-muted">{day.focus}</p>
                </div>
                <div className="flex flex-col items-end gap-2"><ChevronRight className="h-4 w-4 text-info" />{day.energy ? <span className={cn("rounded-full px-2 py-1 text-[10px] font-bold", energyStyles[day.energy])}>{day.energy}</span> : null}</div>
              </button>

              {workBlocks > 0 ? <div className="mb-4"><div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold text-muted"><span>{done}/{workBlocks} blocs réalisés</span><span>{dayProgress}%</span></div><ProgressBar value={dayProgress} label={`${day.day} : blocs réalisés`} className="h-1.5" /></div> : null}

              <div className="space-y-2.5">
                {day.blocks.slice(0, 4).map((block) => {
                  const completed = completedIds.includes(block.id);
                  return <div key={block.id} className={cn("rounded-[4px] border p-3 text-xs shadow-[0_4px_14px_rgba(var(--c-shade),.025)]", blockStyles[block.type], completed && "opacity-60")}><div className="flex items-center justify-between gap-2"><span className="inline-flex items-center gap-1 text-[10px] font-semibold opacity-70"><Clock className="h-3 w-3" />{block.time} · {block.duration} min</span>{completed ? <Check className="h-4 w-4 rounded-full bg-success p-0.5 text-fg" /> : null}</div><p className={cn("mt-1.5 font-semibold leading-5", completed && "line-through")}>{block.label}</p></div>;
                })}
                {day.blocks.length > 4 ? <button type="button" onClick={() => setSelectedIndex(index)} className="w-full rounded-[4px] bg-paper px-3 py-2 text-[10px] font-bold text-muted">+ {day.blocks.length - 4} bloc{day.blocks.length - 4 > 1 ? "s" : ""} · ouvrir la journée</button> : null}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
