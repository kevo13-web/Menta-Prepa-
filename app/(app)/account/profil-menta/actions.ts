"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BLOCKS, missingRequired, sanitizeAnswers, scoreLearner, type LearnerAnswers } from "@/lib/coaching/learner";

export async function saveLearnerProfile(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  if (formData.get("consent") !== "on") {
    redirect(`/account/profil-menta?edit=1&error=${encodeURIComponent("Coche la case d'accord pour que Menta puisse utiliser tes réponses.")}`);
  }

  const raw: LearnerAnswers = {};
  for (const block of BLOCKS) for (const q of block.questions) {
    raw[q.id] = q.kind === "multi" ? formData.getAll(q.id).map(String) : String(formData.get(q.id) ?? "");
  }
  const answers = sanitizeAnswers(raw);
  const missing = missingRequired(answers);
  if (missing.length) {
    redirect(`/account/profil-menta?edit=1&error=${encodeURIComponent(`Il manque une réponse à : « ${missing[0]} »`)}`);
  }

  const result = scoreLearner(answers);
  const now = new Date().toISOString();
  const { error } = await supabase.from("learner_profiles").upsert({
    user_id: user.id,
    version: result.version,
    answers,
    levers: result.levers,
    priorities: result.priorities,
    preferences: result.preferences,
    goal: result.goal,
    consent_at: now,
    updated_at: now,
  });
  if (error) {
    redirect(`/account/profil-menta?edit=1&error=${encodeURIComponent("Impossible d'enregistrer ton profil pour le moment.")}`);
  }
  redirect("/account/profil-menta?saved=1");
}

export async function deleteLearnerProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  await supabase.from("learner_profiles").delete().eq("user_id", user.id);
  redirect("/account/profil-menta?deleted=1");
}
