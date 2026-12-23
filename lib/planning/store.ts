"use client";

import { createClient } from "@/lib/supabase/client";
import { accountKey } from "@/lib/accountStorage";

/* Planning de la semaine enregistré dans user_progress (clé « planning-ai-current »)
   et recopié en localStorage pour un affichage immédiat. Toute écriture émet
   l'événement « menta:planning » : les panneaux ouverts se mettent à jour
   sans recharger la page. */

export const PROGRESS_KEY = "planning-ai-current";
export const LOCAL_KEY = "menta-ai-planning-v3";
export const PLANNING_EVENT = "menta:planning";

export type BlockType = "cours" | "revision" | "fichage" | "dissertation" | "oral" | "repos";
export type Block = { id: string; label: string; time: string; duration: number; type: BlockType | string; subject?: string; reason?: string; sheet_id?: string };
export type Day = { day: string; date?: string; focus?: string; energy?: string; blocks: Block[] };
export type SavedPlanning = {
  plan: { priority?: string; summary?: string; strategy?: string; coaching?: string[]; days: Day[] } & Record<string, unknown>;
  completedIds: string[];
  inputs?: Record<string, unknown> & { deadlines?: string; goal?: string };
} & Record<string, unknown>;

const WEEKDAYS: Record<string, number> = { lundi: 0, mardi: 1, mercredi: 2, jeudi: 3, vendredi: 4, samedi: 5, dimanche: 6 };

export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function isWork(block: Block) {
  return block.type !== "cours" && block.type !== "repos";
}

export function timeMinutes(value: string) {
  const match = String(value || "").match(/(\d{1,2})\s*[:hH]\s*(\d{2})?/);
  if (!match) return 24 * 60;
  return Math.min(23, Number(match[1])) * 60 + Math.min(59, Number(match[2] || 0));
}

export function minutesLabel(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = Math.round(total % 60);
  /* espaces insécables : « 4 h 10 » ne se coupe jamais en fin de ligne */
  if (!hours) return `${minutes}\u00a0min`;
  return minutes ? `${hours}\u00a0h\u00a0${String(minutes).padStart(2, "0")}` : `${hours}\u00a0h`;
}

export function dayDate(day: Day) {
  const match = String(day.date || "").match(/(20\d{2})-(\d{2})-(\d{2})/);
  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

/** Vrai quand tous les jours du planning sont datés et déjà passés. */
export function isPlanOutdated(days: Day[], now = new Date()) {
  const today = localDateKey(now);
  return days.length > 0 && days.every((day) => {
    const date = dayDate(day);
    return date !== null && date < today;
  });
}

/** Jour du planning qui correspond à aujourd'hui : par date, ou par jour de la semaine pour un jour sans date. */
export function findToday(days: Day[], now = new Date()) {
  const key = localDateKey(now);
  const exact = days.find((day) => dayDate(day) === key);
  if (exact) return exact;
  const weekday = (now.getDay() + 6) % 7;
  return days.find((day) => !dayDate(day) && WEEKDAYS[String(day.day).trim().toLowerCase()] === weekday) ?? null;
}

/** Lecture défensive : un planning mal formé ne doit jamais faire tomber une page. */
export function sanitizePlanning(value: unknown): SavedPlanning | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Partial<SavedPlanning>;
  const days = Array.isArray(raw.plan?.days) ? raw.plan!.days : [];
  const cleanDays: Day[] = days
    .filter((day): day is Day => !!day && typeof day === "object")
    .map((day) => ({
      ...day,
      day: String(day.day ?? ""),
      blocks: (Array.isArray(day.blocks) ? day.blocks : [])
        .filter((block) => block && typeof block === "object" && block.id)
        .map((block) => ({ ...block, id: String(block.id), label: String(block.label ?? ""), time: String(block.time ?? ""), duration: Number(block.duration) || 0 })),
    }));
  if (!cleanDays.length) return null;
  return {
    ...raw,
    plan: { ...raw.plan, days: cleanDays, coaching: Array.isArray(raw.plan?.coaching) ? raw.plan!.coaching : [] },
    completedIds: Array.isArray(raw.completedIds) ? raw.completedIds.map(String) : [],
  } as SavedPlanning;
}

export function readLocalPlanning() {
  try {
    const raw = window.localStorage.getItem(accountKey(LOCAL_KEY));
    return raw ? sanitizePlanning(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

/** Enregistre localement et prévient les panneaux ouverts (après une réponse d'API par ex.). */
export function announcePlanning(next: SavedPlanning) {
  try { window.localStorage.setItem(accountKey(LOCAL_KEY), JSON.stringify(next)); } catch { /* stockage plein ou bloqué */ }
  window.dispatchEvent(new CustomEvent(PLANNING_EVENT, { detail: next }));
}

export async function loadPlanning(): Promise<{ signedIn: boolean; saved: SavedPlanning | null }> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { signedIn: false, saved: null };
  const { data } = await supabase.from("user_progress").select("value").eq("user_id", user.id).eq("key", PROGRESS_KEY).maybeSingle();
  return { signedIn: true, saved: sanitizePlanning(data?.value) };
}

export async function savePlanning(next: SavedPlanning) {
  announcePlanning(next);
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Connecte-toi pour enregistrer ta progression.");
  const { error } = await supabase.from("user_progress").upsert(
    { user_id: user.id, key: PROGRESS_KEY, value: next, updated_at: new Date().toISOString() },
    { onConflict: "user_id,key" },
  );
  if (error) throw new Error("La progression n’a pas pu être enregistrée. Vérifie ta connexion et réessaie.");
}

/** Coche ou décoche une séance. */
export function toggleCompleted(saved: SavedPlanning, blockId: string, done: boolean): SavedPlanning {
  const set = new Set(saved.completedIds);
  if (done) set.add(blockId);
  else set.delete(blockId);
  return { ...saved, completedIds: Array.from(set) };
}

export function isTodayDay(day: Day, now = new Date()) {
  const explicit = dayDate(day);
  if (explicit) return explicit === localDateKey(now);
  return WEEKDAYS[String(day.day).trim().toLowerCase()] === (now.getDay() + 6) % 7;
}

/** Séance de travail non faite dont le créneau est passé. */
export function blockIsOverdue(day: Day, block: Block, completed: Set<string>, now = new Date()) {
  if (!isWork(block) || completed.has(block.id)) return false;
  const current = localDateKey(now);
  const explicit = dayDate(day);
  if (explicit) {
    if (explicit < current) return true;
    if (explicit > current) return false;
  } else {
    const index = WEEKDAYS[String(day.day).trim().toLowerCase()];
    if (index === undefined) return false;
    const today = (now.getDay() + 6) % 7;
    if (index < today) return true;
    if (index > today) return false;
  }
  const start = timeMinutes(block.time);
  if (start >= 24 * 60) return false;
  return start + Math.max(10, block.duration || 0) < now.getHours() * 60 + now.getMinutes();
}

export type RebalanceChange = { block_id: string; action: string; from_day?: string; to_day?: string; to_time?: string; reason?: string };
export type RebalanceMode = "missed" | "no_time_today" | "fatigue" | "constraint" | "manual";

/** Appelle l'IA de rééquilibrage ; renvoie le planning enregistré par le serveur. */
export async function requestRebalance(mode: RebalanceMode, reason: string, fatigue?: number) {
  const now = new Date();
  const response = await fetch("/api/planning/rebalance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode, reason, fatigue, nowLocal: now.toISOString(), today: now.toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) throw new Error("Connecte-toi pour rééquilibrer ton planning.");
    if (data?.error === "NO_PLAN") throw new Error("Génère d’abord un planning avant de le rééquilibrer.");
    if (data?.error === "AI_PLANNER_NOT_CONFIGURED") throw new Error("Le rééquilibrage par l’IA n’est pas configuré sur ce déploiement.");
    if (response.status === 429) throw new Error("Tu as atteint la limite d’utilisation de l’IA pour aujourd’hui. Réessaie demain.");
    throw new Error("Menta n’a pas réussi à rééquilibrer la semaine. Réessaie dans quelques secondes.");
  }
  const saved = sanitizePlanning(data.saved);
  if (saved) announcePlanning(saved);
  return { saved, message: String(data.message || "Semaine rééquilibrée."), changes: (Array.isArray(data.changes) ? data.changes : []) as RebalanceChange[] };
}

/** Reporte une séance à un meilleur créneau (IA). */
export async function requestPostpone(blockId: string) {
  const now = new Date();
  const response = await fetch("/api/planning/postpone", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ blockId, nowLocal: now.toISOString(), today: now.toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) throw new Error("Connecte-toi pour reporter une séance.");
    if (data?.error === "AI_POSTPONE_CONFLICT") throw new Error("Menta n’a pas trouvé de créneau sans conflit. Réessaie une fois.");
    if (data?.error === "BLOCK_COMPLETED") throw new Error("Cette séance est déjà faite.");
    if (response.status === 429) throw new Error("Tu as atteint la limite d’utilisation de l’IA pour aujourd’hui. Réessaie demain.");
    throw new Error("Menta n’a pas réussi à reporter cette séance.");
  }
  const saved = sanitizePlanning(data.saved);
  if (saved) announcePlanning(saved);
  return { saved, message: typeof data.message === "string" ? data.message : "" };
}
