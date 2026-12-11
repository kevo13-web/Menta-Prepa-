"use client";

import { accountKey } from "@/lib/accountStorage";

/* Séance sur laquelle l'élève lance un Focus (depuis Aujourd'hui ou le planning).
   Rangée par compte, comme toute donnée personnelle locale. */
export type FocusTask = { blockId?: string; label: string; subject?: string; minutes?: number; startedAt: number };

const KEY = "menta-focus-task-v1";
export const FOCUS_TASK_EVENT = "menta:focus-task";

export function readFocusTask(): FocusTask | null {
  try {
    const raw = window.localStorage.getItem(accountKey(KEY));
    const task = raw ? (JSON.parse(raw) as FocusTask) : null;
    /* une tâche de la veille n'a plus de sens */
    if (!task || typeof task.label !== "string" || Date.now() - task.startedAt > 16 * 3600 * 1000) return null;
    return task;
  } catch {
    return null;
  }
}

export function writeFocusTask(task: FocusTask | null) {
  try {
    if (task) window.localStorage.setItem(accountKey(KEY), JSON.stringify(task));
    else window.localStorage.removeItem(accountKey(KEY));
  } catch { /* stockage indisponible */ }
  window.dispatchEvent(new CustomEvent(FOCUS_TASK_EVENT, { detail: task }));
}
