import { NextResponse } from "next/server";
import type { createClient } from "@/lib/supabase/server";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export type AiKind = "planning" | "sheets" | "quiz" | "timetable";

/**
 * Réserve un appel IA dans le quota quotidien de l'élève (fonction SQL public.ai_take).
 * Renvoie null si l'appel est autorisé, sinon la réponse HTTP à renvoyer.
 * Si la fonction SQL est absente ou en erreur, l'appel est refusé (503) : un quota
 * qui laisse tout passer en cas de panne coûterait le crédit OpenAI de tout le site.
 */
export async function takeAiQuota(supabase: SupabaseClient, kind: AiKind): Promise<NextResponse | null> {
  const { data, error } = await supabase.rpc("ai_take", { p_kind: kind });
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") {
      console.error("Menta AI quota function missing: run supabase/migrations/20261210_securite.sql");
      return NextResponse.json({ error: "QUOTA_UNAVAILABLE" }, { status: 503 });
    }
    console.error("Menta AI quota error", error.message);
    return NextResponse.json({ error: "QUOTA_UNAVAILABLE" }, { status: 503 });
  }
  if (!data?.allowed && data?.reason === "global") {
    return NextResponse.json(
      { error: "AI_GLOBAL_QUOTA_REACHED", message: "Les fonctions IA gratuites sont très demandées aujourd'hui. Elles reviennent demain." },
      { status: 429 },
    );
  }
  if (!data?.allowed) {
    return NextResponse.json(
      { error: "AI_DAILY_QUOTA_REACHED", message: "Tu as atteint la limite du jour pour cette fonction. Elle revient demain.", limit: data?.limit },
      { status: 429 },
    );
  }
  return null;
}
