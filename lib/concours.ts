"use client";

import { createClient } from "@/lib/supabase/client";

/* Date des écrits choisie par l'élève, rangée dans user_progress (clé « concours-ecrits »). */
const KEY = "concours-ecrits";

export function daysUntil(isoDate: string, now = new Date()) {
  const target = new Date(`${isoDate}T00:00:00`);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export async function saveConcoursDate(date: string | null) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Connecte-toi pour enregistrer la date.");
  const { error } = await supabase.from("user_progress").upsert(
    { user_id: user.id, key: KEY, value: { date }, updated_at: new Date().toISOString() },
    { onConflict: "user_id,key" },
  );
  if (error) throw new Error("La date n’a pas pu être enregistrée.");
}

export const CONCOURS_KEY = KEY;
