import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { DAILY_REVIEW_LIMIT, REVIEW_RESULTS, scheduleCard, todayInParis, type ReviewResult } from "@/lib/coaching/memory";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const validUuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const noStore = { headers: { "Cache-Control": "no-store" } };

async function identity() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return { supabase, user };
}

// Cartes dues aujourd'hui (au plus DAILY_REVIEW_LIMIT), échéances à venir et totaux.
export async function GET() {
  const { supabase, user } = await identity();
  if (!user) return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  const today = todayInParis();
  const [due, upcoming, mastered, deadlines] = await Promise.all([
    supabase.from("review_cards").select("id,subject,notion,question,hint,check_hint,box,due_on,reviews,lapses,last_result", { count: "exact" }).eq("user_id", user.id).eq("status", "active").lte("due_on", today).order("due_on").order("box").limit(DAILY_REVIEW_LIMIT),
    supabase.from("review_cards").select("due_on").eq("user_id", user.id).eq("status", "active").gt("due_on", today).order("due_on").limit(200),
    supabase.from("review_cards").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "maitrisee"),
    supabase.from("learner_memory").select("id,subject,content,due_on").eq("user_id", user.id).eq("status", "active").eq("kind", "echeance").gte("due_on", today).order("due_on").limit(6),
  ]);
  if (due.error) return NextResponse.json({ error: "REVIEWS_UNAVAILABLE" }, { status: 503 });
  const nextDays = new Map<string, number>();
  for (const card of upcoming.data || []) if (nextDays.size < 7 || nextDays.has(card.due_on)) nextDays.set(card.due_on, (nextDays.get(card.due_on) || 0) + 1);
  return NextResponse.json({
    today,
    cards: due.data || [],
    dueCount: due.count ?? due.data?.length ?? 0,
    upcoming: [...nextDays.entries()].slice(0, 7).map(([day, count]) => ({ day, count })),
    upcomingCount: upcoming.data?.length || 0,
    masteredCount: mastered.count || 0,
    deadlines: deadlines.data || [],
    dailyLimit: DAILY_REVIEW_LIMIT,
  }, noStore);
}

// Enregistre le résultat d'une carte et la reprogramme.
export async function POST(request: Request) {
  const { supabase, user } = await identity();
  if (!user) return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 }); }
  if (!validUuid(body?.cardId) || !REVIEW_RESULTS.includes(body?.result)) return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  const result = body.result as ReviewResult;
  const today = todayInParis();
  const { data: card } = await supabase.from("review_cards").select("id,subject,box,reviews,lapses,status").eq("id", body.cardId).eq("user_id", user.id).maybeSingle();
  if (!card || card.status !== "active") return NextResponse.json({ error: "CARD_NOT_FOUND" }, { status: 404 });
  const { data: deadlines } = await supabase.from("learner_memory").select("subject,due_on").eq("user_id", user.id).eq("status", "active").eq("kind", "echeance").gte("due_on", today).limit(20);
  const next = scheduleCard(card, result, today, deadlines || []);
  const { error } = await supabase.from("review_cards").update({
    box: next.box,
    due_on: next.due_on,
    status: next.status,
    reviews: card.reviews + 1,
    lapses: card.lapses + (result === "pas_encore" ? 1 : 0),
    last_result: result,
    last_reviewed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }).eq("id", card.id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "SAVE_FAILED" }, { status: 500 });
  return NextResponse.json({ ok: true, next }, noStore);
}

// Archive une carte (l'élève la juge inutile ou mal formulée).
export async function DELETE(request: Request) {
  const { supabase, user } = await identity();
  if (!user) return NextResponse.json({ error: "AUTH_REQUIRED" }, { status: 401 });
  let body: any;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 }); }
  if (!validUuid(body?.cardId)) return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });
  const { error } = await supabase.from("review_cards").update({ status: "archivee", updated_at: new Date().toISOString() }).eq("id", body.cardId).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "SAVE_FAILED" }, { status: 500 });
  return NextResponse.json({ ok: true }, noStore);
}
