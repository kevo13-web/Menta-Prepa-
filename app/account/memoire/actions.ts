"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { todayInParis } from "@/lib/coaching/memory";

const validUuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const text = (formData: FormData, key: string, max: number) => String(formData.get(key) ?? "").replace(/\s+/g, " ").trim().slice(0, max);

async function userClient() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  return { supabase, user };
}

export async function forgetMemoryItem(formData: FormData) {
  const { supabase, user } = await userClient();
  const id = formData.get("id");
  if (validUuid(id)) await supabase.from("learner_memory").delete().eq("id", id).eq("user_id", user.id);
  revalidatePath("/account/memoire");
}

export async function archiveReviewCard(formData: FormData) {
  const { supabase, user } = await userClient();
  const id = formData.get("id");
  if (validUuid(id)) await supabase.from("review_cards").update({ status: "archivee", updated_at: new Date().toISOString() }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/account/memoire");
}

export async function addDeadline(formData: FormData) {
  const { supabase, user } = await userClient();
  const content = text(formData, "content", 200);
  const subject = text(formData, "subject", 80);
  const due = text(formData, "due_on", 10);
  if (content.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(due) || due < todayInParis()) {
    redirect(`/account/memoire?error=${encodeURIComponent("Indique un intitulé et une date à venir.")}`);
  }
  await supabase.from("learner_memory").insert({ user_id: user.id, kind: "echeance", subject, content, due_on: due });
  redirect("/account/memoire?added=1");
}

export async function forgetEverything() {
  const { supabase, user } = await userClient();
  await Promise.all([
    supabase.from("learner_memory").delete().eq("user_id", user.id),
    supabase.from("review_cards").delete().eq("user_id", user.id),
  ]);
  redirect("/account/memoire?cleared=1");
}
