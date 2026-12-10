import { NextResponse } from "next/server";
import type { createClient } from "@/lib/supabase/server";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

export type AiKind = "planning" | "sheets" | "quiz" | "timetable";

/**
 * Réserve un appel IA dans le quota quotidien de l'élève (fonction SQL public.ai_take).
 * Renvoie null si l'appel est autorisé, sinon la réponse HTTP à renvoyer.
 * Si la fonction SQL n'existe pas encore (script pas encore collé), on laisse passer
 * en le signalant dans les logs, pour ne pas casser le site.
 */
export async function takeAiQuota(supabase: SupabaseClient, kind: AiKind): Promise<NextResponse | null> {
  const { data, error } = await supabase.rpc("ai_take", { p_kind: kind });
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") {
      console.error("Menta AI quota function missing: run supabase/migrations/20261210_securite.sql");
      return null;
    }
    console.error("Menta AI quota error", error.message);
    return NextResponse.json({ error: "QUOTA_UNAVAILABLE" }, { status: 503 });
  }
  if (!data?.allowed) {
    return NextResponse.json(
      { error: "AI_DAILY_QUOTA_REACHED", message: "Tu as atteint la limite du jour pour cette fonction. Elle revient demain.", limit: data?.limit },
      { status: 429 },
    );
  }
  return null;
}
