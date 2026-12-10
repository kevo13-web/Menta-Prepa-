// Mémoire de l'élève et révisions espacées.
// Le coach lit cette mémoire avant de répondre et propose, après chaque réponse,
// ce qu'il faut retenir (erreurs, points faibles, objectifs, échéances) et des
// cartes de révision courtes, reprogrammées par répétition espacée.
// Doctrine : une carte = une notion, une question courte, un indice avant le
// rappel libre, et un moyen de vérifier tout de suite (règle 1 bis du prompt).

import type { SupabaseClient } from "@supabase/supabase-js";

export const MEMORY_KINDS = ["erreur", "point_faible", "objectif", "echeance", "point_fort"] as const;
export type MemoryKind = (typeof MEMORY_KINDS)[number];

export const MEMORY_KIND_LABELS: Record<MemoryKind, string> = {
  erreur: "Erreur à ne plus refaire",
  point_faible: "Point à consolider",
  objectif: "Objectif",
  echeance: "Échéance",
  point_fort: "Point fort",
};

export const REVIEW_RESULTS = ["retrouve", "avec_indice", "pas_encore"] as const;
export type ReviewResult = (typeof REVIEW_RESULTS)[number];

export type MemoryItem = { id: string; kind: MemoryKind; subject: string; content: string; due_on: string | null; status: "active" | "resolu"; updated_at: string };
export type ReviewCard = { id: string; subject: string; notion: string; question: string; hint: string; check_hint: string; box: number; due_on: string; reviews: number; lapses: number; last_result: ReviewResult | null; last_reviewed_at: string | null; status: "active" | "maitrisee" | "archivee" };

// Intervalles croissants (en jours) par palier : lendemain, 3 j, 1 sem., ~2 sem., ~1 mois, ~2 mois.
// Au-delà du dernier palier réussi sans indice, la carte est considérée maîtrisée.
export const BOX_INTERVALS = [1, 3, 7, 16, 35, 75] as const;
export const DAILY_REVIEW_LIMIT = 8; // ~10 minutes : une séance courte et terminable.
const MAX_ACTIVE_MEMORY = 80;
const MAX_ACTIVE_CARDS = 300;

const clean = (value: unknown, max: number) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "");
const norm = (value: string) => value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const validUuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

/** Date du jour à Paris, au format AAAA-MM-JJ. */
export function todayInParis(now = new Date()): string {
  return now.toLocaleDateString("en-CA", { timeZone: "Europe/Paris" });
}

export function addDays(day: string, days: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function validDay(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : value;
}

/**
 * Calcule le prochain passage d'une carte.
 * - retrouvée sans indice : palier suivant (intervalle plus long) ;
 * - retrouvée avec indice : même palier, on la revoit au même intervalle ;
 * - pas encore : retour au premier palier, revue demain. Ce n'est pas un échec :
 *   c'est exactement ce qu'on consolide.
 * Si une échéance de la même matière (khôlle, DS) tombe avant, la carte est revue la veille.
 */
export function scheduleCard(card: Pick<ReviewCard, "box" | "subject">, result: ReviewResult, today: string, deadlines: Pick<MemoryItem, "subject" | "due_on">[] = []) {
  let box = card.box;
  if (result === "retrouve") box = Math.min(card.box + 1, BOX_INTERVALS.length);
  if (result === "pas_encore") box = 0;
  const mastered = box >= BOX_INTERVALS.length;
  let due = addDays(today, BOX_INTERVALS[Math.min(box, BOX_INTERVALS.length - 1)]);
  if (!mastered && card.subject) {
    const subject = norm(card.subject);
    const before = deadlines
      .filter((d) => d.due_on && d.due_on > addDays(today, 1) && d.due_on <= due && norm(d.subject) === subject)
      .map((d) => addDays(d.due_on!, -1))
      .sort()[0];
    if (before) due = before;
  }
  return { box: Math.min(box, BOX_INTERVALS.length - 1), due_on: due, status: mastered ? ("maitrisee" as const) : ("active" as const) };
}

// ---- Schéma de sortie du modèle -------------------------------------------------

export const memoryOutputSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    remember: {
      type: "array",
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          kind: { type: "string", enum: [...MEMORY_KINDS] },
          subject: { type: "string" },
          content: { type: "string" },
          date: { type: "string" },
        },
        required: ["kind", "subject", "content", "date"],
      },
    },
    resolved_ids: { type: "array", maxItems: 5, items: { type: "string" } },
    review_cards: {
      type: "array",
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          subject: { type: "string" },
          notion: { type: "string" },
          question: { type: "string" },
          hint: { type: "string" },
          check: { type: "string" },
        },
        required: ["subject", "notion", "question", "hint", "check"],
      },
    },
  },
  required: ["remember", "resolved_ids", "review_cards"],
} as const;

// ---- Contexte transmis au coach ------------------------------------------------

export async function loadMemoryForCoach(supabase: SupabaseClient, userId: string) {
  const today = todayInParis();
  const [{ data: items, error: itemsError }, { count }, { data: recent }, { data: fragile }] = await Promise.all([
    supabase.from("learner_memory").select("id,kind,subject,content,due_on,status,updated_at").eq("user_id", userId).eq("status", "active").order("updated_at", { ascending: false }).limit(40),
    supabase.from("review_cards").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("status", "active").lte("due_on", today),
    supabase.from("review_cards").select("subject,notion,last_result,last_reviewed_at,box").eq("user_id", userId).not("last_reviewed_at", "is", null).order("last_reviewed_at", { ascending: false }).limit(8),
    supabase.from("review_cards").select("subject,notion,lapses").eq("user_id", userId).eq("status", "active").gte("lapses", 2).order("lapses", { ascending: false }).limit(6),
  ]);
  if (itemsError) return null; // Tables absentes ou indisponibles : le coach répond sans mémoire.
  const active = (items || []) as MemoryItem[];
  const deadlines = active
    .filter((i) => i.kind === "echeance" && (!i.due_on || i.due_on >= today))
    .sort((a, b) => String(a.due_on || "9999").localeCompare(String(b.due_on || "9999")))
    .slice(0, 8);
  const others = active.filter((i) => i.kind !== "echeance").slice(0, 24);
  return {
    today,
    items: [...deadlines, ...others].map((i) => ({ id: i.id, kind: i.kind, subject: i.subject, content: i.content, date: i.due_on || "", noted_on: i.updated_at.slice(0, 10) })),
    reviews: {
      due_today: count ?? 0,
      recent_results: (recent || []).map((r: any) => ({ subject: r.subject, notion: r.notion, result: r.last_result, on: String(r.last_reviewed_at).slice(0, 10) })),
      fragile_notions: (fragile || []).map((r: any) => ({ subject: r.subject, notion: r.notion, misses: r.lapses })),
    },
  };
}

export type MemoryContext = NonNullable<Awaited<ReturnType<typeof loadMemoryForCoach>>>;

// ---- Application des mises à jour proposées par le coach ------------------------

export type MemorySaved = { remembered: { kind: MemoryKind; content: string }[]; resolved: number; cards: { notion: string; due_on: string }[] };

export async function applyMemoryUpdates(supabase: SupabaseClient, userId: string, sessionId: string, raw: any, context: MemoryContext | null): Promise<MemorySaved> {
  const saved: MemorySaved = { remembered: [], resolved: 0, cards: [] };
  if (!context || !raw || typeof raw !== "object") return saved;
  const today = context.today;
  const now = new Date().toISOString();
  const known = new Map(context.items.map((i) => [i.id, i]));

  // 1. Éléments résolus (seulement parmi ceux transmis au coach).
  const resolvedIds = (Array.isArray(raw.resolved_ids) ? raw.resolved_ids : []).filter((id: unknown) => validUuid(id) && known.has(id as string)).slice(0, 5) as string[];
  if (resolvedIds.length) {
    const { error } = await supabase.from("learner_memory").update({ status: "resolu", updated_at: now }).eq("user_id", userId).in("id", resolvedIds);
    if (!error) saved.resolved = resolvedIds.length;
  }

  // 2. Nouveaux éléments à retenir, sans doublon.
  const { data: existing } = await supabase.from("learner_memory").select("id,kind,content").eq("user_id", userId).eq("status", "active").limit(MAX_ACTIVE_MEMORY + 10);
  const seen = new Map((existing || []).map((e: any) => [`${e.kind}:${norm(e.content)}`, e.id as string]));
  let activeCount = existing?.length || 0;
  for (const entry of (Array.isArray(raw.remember) ? raw.remember : []).slice(0, 3)) {
    const kind = MEMORY_KINDS.includes(entry?.kind) ? (entry.kind as MemoryKind) : null;
    const content = clean(entry?.content, 400);
    if (!kind || content.length < 4) continue;
    const due = validDay(entry?.date);
    if (kind === "echeance" && (!due || due < today)) continue; // Une échéance sans date fiable n'est pas retenue.
    const key = `${kind}:${norm(content)}`;
    const duplicate = seen.get(key);
    if (duplicate) {
      await supabase.from("learner_memory").update({ updated_at: now, ...(due ? { due_on: due } : {}) }).eq("id", duplicate).eq("user_id", userId);
      continue;
    }
    if (activeCount >= MAX_ACTIVE_MEMORY) break;
    const { error } = await supabase.from("learner_memory").insert({ user_id: userId, kind, subject: clean(entry?.subject, 80), content, due_on: kind === "echeance" || kind === "objectif" ? due : null, source_session_id: sessionId });
    if (!error) {
      seen.set(key, "new");
      activeCount++;
      saved.remembered.push({ kind, content });
    }
  }

  // 3. Cartes de révision : une notion, une question courte, un indice, une vérification.
  const cardsIn = (Array.isArray(raw.review_cards) ? raw.review_cards : []).slice(0, 3);
  if (cardsIn.length) {
    const { data: cards, count } = await supabase.from("review_cards").select("notion,question", { count: "exact" }).eq("user_id", userId).eq("status", "active").limit(MAX_ACTIVE_CARDS);
    const existingCards = new Set((cards || []).flatMap((c: any) => [norm(c.notion), norm(c.question)]));
    let total = count ?? cards?.length ?? 0;
    const deadlines = context.items.filter((i) => i.kind === "echeance" && i.date).map((i) => ({ subject: i.subject, due_on: i.date }));
    for (const card of cardsIn) {
      const notion = clean(card?.notion, 160);
      const question = clean(card?.question, 500);
      if (notion.length < 2 || question.length < 5 || total >= MAX_ACTIVE_CARDS) continue;
      if (existingCards.has(norm(notion)) || existingCards.has(norm(question))) continue;
      const subject = clean(card?.subject, 80);
      // Première révision le lendemain (ou la veille d'une échéance proche de la matière).
      const { due_on } = scheduleCard({ box: 0, subject }, "avec_indice", today, deadlines);
      const { error } = await supabase.from("review_cards").insert({ user_id: userId, subject, notion, question, hint: clean(card?.hint, 300), check_hint: clean(card?.check, 300), box: 0, due_on, source_session_id: sessionId });
      if (!error) {
        existingCards.add(norm(notion));
        total++;
        saved.cards.push({ notion, due_on });
      }
    }
  }
  return saved;
}
