"use client";

import { accountKey, readSignedInUserId } from "@/lib/accountStorage";
import { createClient } from "@/lib/supabase/client";
import { readFocusTask } from "@/lib/focus/task";

/* Historique des séances de concentration.
   - Une entrée par phase de travail menée à son terme (ou interrompue après
     au moins 5 minutes avec « Suivant »).
   - Rangé par compte dans le navigateur, et recopié dans user_progress
     (clé « focus-log ») pour suivre l'élève d'un appareil à l'autre.
     Aucune nouvelle table : user_progress est déjà protégé par la RLS. */

export type FocusEntry = { at: number; minutes: number; label?: string; subject?: string };

const LOCAL_KEY = "menta-focus-log-v1";
export const FOCUS_LOG_KEY = "focus-log";
export const FOCUS_LOG_EVENT = "menta:focus-log";
const KEEP_DAYS = 120;
const MAX_ENTRIES = 800;

function sanitize(value: unknown): FocusEntry[] {
  if (!Array.isArray(value)) return [];
  const limit = Date.now() - KEEP_DAYS * 864e5;
  const seen = new Set<number>();
  const out: FocusEntry[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const at = Number((item as FocusEntry).at);
    const minutes = Math.round(Number((item as FocusEntry).minutes));
    if (!Number.isFinite(at) || at < limit || at > Date.now() + 864e5 || seen.has(at)) continue;
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 180) continue;
    seen.add(at);
    const label = typeof (item as FocusEntry).label === "string" ? (item as FocusEntry).label!.slice(0, 160) : undefined;
    const subject = typeof (item as FocusEntry).subject === "string" ? (item as FocusEntry).subject!.slice(0, 60) : undefined;
    out.push({ at, minutes, ...(label ? { label } : {}), ...(subject ? { subject } : {}) });
  }
  return out.sort((a, b) => a.at - b.at).slice(-MAX_ENTRIES);
}

export function readFocusLog(): FocusEntry[] {
  try {
    return sanitize(JSON.parse(window.localStorage.getItem(accountKey(LOCAL_KEY)) || "[]"));
  } catch {
    return [];
  }
}

function writeLocal(log: FocusEntry[]) {
  try { window.localStorage.setItem(accountKey(LOCAL_KEY), JSON.stringify(log)); } catch { /* stockage indisponible */ }
  window.dispatchEvent(new CustomEvent(FOCUS_LOG_EVENT, { detail: log }));
}

const merge = (a: FocusEntry[], b: FocusEntry[]) => sanitize([...a, ...b]);

async function fetchRemote(): Promise<FocusEntry[] | null> {
  if (!readSignedInUserId()) return null;
  try {
    const supabase = createClient();
    const { data, error } = await supabase.from("user_progress").select("value").eq("key", FOCUS_LOG_KEY).maybeSingle();
    if (error) return null;
    return sanitize((data?.value as { entries?: unknown } | null)?.entries);
  } catch {
    return null;
  }
}

let syncTimer: number | undefined;
function scheduleSync() {
  if (!readSignedInUserId()) return;
  window.clearTimeout(syncTimer);
  syncTimer = window.setTimeout(() => { void syncFocusLog(); }, 1500);
}

/** Fusionne l'historique local et celui du compte, puis enregistre les deux. */
export async function syncFocusLog(): Promise<FocusEntry[]> {
  const local = readFocusLog();
  const remote = await fetchRemote();
  if (!remote) return local;
  const merged = merge(local, remote);
  if (merged.length !== local.length) writeLocal(merged);
  if (merged.length !== remote.length) {
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("user_progress").upsert(
          { user_id: user.id, key: FOCUS_LOG_KEY, value: { entries: merged }, updated_at: new Date().toISOString() },
          { onConflict: "user_id,key" },
        );
      }
    } catch { /* on réessaiera à la prochaine séance */ }
  }
  return merged;
}

/** Note une séance terminée, avec la tâche Focus en cours si elle existe. */
export function recordFocus(at: number, minutes: number) {
  if (typeof window === "undefined" || minutes < 1) return;
  const task = readFocusTask();
  const entry: FocusEntry = { at, minutes: Math.round(minutes), ...(task?.label ? { label: task.label } : {}), ...(task?.subject ? { subject: task.subject } : {}) };
  writeLocal(merge(readFocusLog(), [entry]));
  scheduleSync();
}

/* ── Statistiques ─────────────────────────────────────────────────────── */

export function dayKey(time: number | Date) {
  const d = new Date(time);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function startOfWeek(now: Date) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export type FocusStats = {
  todayMinutes: number;
  todaySessions: number;
  week: { key: string; label: string; minutes: number; isToday: boolean; isFuture: boolean }[];
  weekMinutes: number;
  lastWeekMinutes: number;
  activeDays14: number;
  streak: number;
  subjects: { subject: string; minutes: number }[];
  recent: FocusEntry[];
};

export function computeFocusStats(log: FocusEntry[], now = new Date()): FocusStats {
  const byDay = new Map<string, number>();
  const sessionsByDay = new Map<string, number>();
  for (const entry of log) {
    const key = dayKey(entry.at);
    byDay.set(key, (byDay.get(key) || 0) + entry.minutes);
    sessionsByDay.set(key, (sessionsByDay.get(key) || 0) + 1);
  }
  const todayKey = dayKey(now);
  const monday = startOfWeek(now);
  const labels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const week = labels.map((label, index) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + index);
    const key = dayKey(d);
    return { key, label, minutes: byDay.get(key) || 0, isToday: key === todayKey, isFuture: key > todayKey };
  });
  const weekStart = monday.getTime();
  const lastWeekStart = weekStart - 7 * 864e5;
  const sumBetween = (from: number, to: number) => log.filter((e) => e.at >= from && e.at < to).reduce((s, e) => s + e.minutes, 0);
  const lastWeekSameSpan = Math.min(now.getTime() - weekStart, 7 * 864e5);

  let activeDays14 = 0;
  for (let i = 0; i < 14; i++) {
    const d = new Date(now); d.setDate(now.getDate() - i);
    if (byDay.get(dayKey(d))) activeDays14++;
  }
  let streak = 0;
  for (let i = byDay.get(todayKey) ? 0 : 1; i < 120; i++) {
    const d = new Date(now); d.setDate(now.getDate() - i);
    if (!byDay.get(dayKey(d))) break;
    streak++;
  }
  const subjectMap = new Map<string, number>();
  for (const entry of log) {
    if (entry.at < weekStart || !entry.subject) continue;
    subjectMap.set(entry.subject, (subjectMap.get(entry.subject) || 0) + entry.minutes);
  }

  return {
    todayMinutes: byDay.get(todayKey) || 0,
    todaySessions: sessionsByDay.get(todayKey) || 0,
    week,
    weekMinutes: sumBetween(weekStart, weekStart + 7 * 864e5),
    /* même durée écoulée la semaine dernière, pour comparer à armes égales */
    lastWeekMinutes: sumBetween(lastWeekStart, lastWeekStart + lastWeekSameSpan),
    activeDays14,
    streak,
    subjects: Array.from(subjectMap, ([subject, minutes]) => ({ subject, minutes })).sort((a, b) => b.minutes - a.minutes),
    recent: log.slice(-5).reverse(),
  };
}
