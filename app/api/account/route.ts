import { NextResponse } from "next/server";
import { createClient as createAdminClient, type SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKETS = ["study-sources", "site-perso"] as const;

/** Tous les fichiers rangés sous <userId>/ (deux niveaux : site-perso/<id>/x, study-sources/<id>/<uuid>/x). */
async function filesOf(admin: SupabaseClient, bucket: string, userId: string): Promise<string[]> {
  const paths: string[] = [];
  const folders = [userId];
  for (let depth = 0; depth < 3 && folders.length; depth += 1) {
    const current = folders.splice(0, folders.length);
    for (const folder of current) {
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await admin.storage.from(bucket).list(folder, { limit: 1000, offset });
        if (error) throw new Error("STORAGE_LIST_FAILED");
        for (const entry of data || []) {
          const path = `${folder}/${entry.name}`;
          if (entry.id) paths.push(path); else folders.push(path);
        }
        if (!data || data.length < 1000) break;
      }
    }
  }
  return paths;
}

/**
 * Suppression définitive du compte (droit à l'effacement) : fichiers importés et images,
 * puis l'utilisateur Supabase ; toutes les tables suivent par « on delete cascade ».
 */
export async function DELETE(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (body?.confirm !== "SUPPRIMER") return NextResponse.json({ error: "CONFIRMATION_REQUIRED" }, { status: 400 });

  if (!process.env.SUPABASE_SECRET_KEY) return NextResponse.json({ error: "NOT_CONFIGURED" }, { status: 503 });

  const { data: profile } = await supabase.from("profiles").select("stripe_subscription_id, subscription_status").eq("id", user.id).maybeSingle();
  if (profile?.stripe_subscription_id && ["active", "trialing", "past_due"].includes(profile.subscription_status || "")) {
    return NextResponse.json({ error: "SUBSCRIPTION_ACTIVE", message: "Résilie d'abord ton abonnement depuis « Gérer mon abonnement », puis supprime ton compte." }, { status: 409 });
  }

  const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  try {
    for (const bucket of BUCKETS) {
      const paths = await filesOf(admin, bucket, user.id);
      for (let i = 0; i < paths.length; i += 100) {
        const { error } = await admin.storage.from(bucket).remove(paths.slice(i, i + 100));
        if (error) throw new Error("STORAGE_REMOVE_FAILED");
      }
    }
    const { error } = await admin.auth.admin.deleteUser(user.id);
    if (error) throw new Error("USER_DELETE_FAILED");
  } catch (error) {
    console.error("Menta account deletion failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "DELETE_FAILED" }, { status: 500 });
  }

  await supabase.auth.signOut().catch(() => undefined);
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
