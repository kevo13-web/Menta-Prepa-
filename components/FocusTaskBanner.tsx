"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { FOCUS_TASK_EVENT, readFocusTask, writeFocusTask, type FocusTask } from "@/lib/focus/task";
import { loadPlanning, savePlanning, toggleCompleted } from "@/lib/planning/store";
import { minutesLabel } from "@/lib/planning/store";

/* Rappelle sur quoi porte la séance de Focus lancée depuis Aujourd'hui,
   et permet de la cocher dans le planning une fois terminée. */
export function FocusTaskBanner() {
  const [task, setTask] = useState<FocusTask | null>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    setTask(readFocusTask());
    const onTask = (event: Event) => setTask((event as CustomEvent<FocusTask | null>).detail);
    window.addEventListener(FOCUS_TASK_EVENT, onTask);
    return () => window.removeEventListener(FOCUS_TASK_EVENT, onTask);
  }, []);

  if (!task) return null;

  const finish = async () => {
    setStatus("");
    try {
      if (task.blockId) {
        const { saved } = await loadPlanning();
        if (saved) await savePlanning(toggleCompleted(saved, task.blockId, true));
      }
      writeFocusTask(null);
    } catch (cause) {
      setStatus(cause instanceof Error ? cause.message : "Enregistrement impossible.");
    }
  };

  return (
    <div className="focus-task" role="region" aria-label="Séance en cours">
      <p className="focus-task-label m-0">
        <small>Tu travailles sur{task.subject ? ` (${task.subject}${task.minutes ? `, ${minutesLabel(task.minutes)}` : ""})` : ""}</small>
        <strong>{task.label}</strong>
      </p>
      <div className="flex flex-wrap gap-2">
        {task.blockId ? <button type="button" className="btn btn-primary" onClick={() => void finish()}><Check className="h-4 w-4" />Séance terminée</button> : null}
        <button type="button" className="btn btn-ghost" onClick={() => writeFocusTask(null)} aria-label="Ne plus associer de séance au Focus"><X className="h-4 w-4" />Retirer</button>
      </div>
      {status ? <p role="alert" className="w-full text-sm text-warn">{status}</p> : null}
    </div>
  );
}
