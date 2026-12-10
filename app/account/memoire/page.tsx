import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Brain, CalendarPlus, Repeat2, Trash2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { MEMORY_KINDS, MEMORY_KIND_LABELS, BOX_INTERVALS, todayInParis, type MemoryItem, type MemoryKind } from "@/lib/coaching/memory";
import { addDeadline, archiveReviewCard, forgetEverything, forgetMemoryItem } from "./actions";

export const metadata: Metadata = {
  title: "Ce que Menta retient | Menta Prépa",
};

type PageProps = { searchParams: Promise<{ error?: string; added?: string; cleared?: string }> };

const card = "rounded-[4px] border border-[#E4DED2]/14 bg-[#FFFFFF]/80 p-6 shadow-[0_22px_70px_rgba(40, 34, 24, .1)] backdrop-blur-xl sm:p-8";
const ORDER: MemoryKind[] = ["echeance", "objectif", "erreur", "point_faible", "point_fort"];
const fmt = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });

export default async function MemoryPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const today = todayInParis();
  const [{ data: items, error }, { data: cards }] = await Promise.all([
    supabase.from("learner_memory").select("id,kind,subject,content,due_on,status,updated_at").eq("user_id", user.id).eq("status", "active").order("updated_at", { ascending: false }).limit(100),
    supabase.from("review_cards").select("id,subject,notion,box,due_on,status").eq("user_id", user.id).in("status", ["active", "maitrisee"]).order("due_on").limit(200),
  ]);
  const memory = (items || []) as MemoryItem[];
  const grouped = ORDER.filter((kind) => MEMORY_KINDS.includes(kind)).map((kind) => ({ kind, items: memory.filter((item) => item.kind === kind && (kind !== "echeance" || !item.due_on || item.due_on >= today)) })).filter((group) => group.items.length);
  const activeCards = (cards || []).filter((c) => c.status === "active");
  const mastered = (cards || []).filter((c) => c.status === "maitrisee").length;

  return (
    <section className="px-4 pb-24 pt-32 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link href="/account" className="inline-flex items-center gap-2 text-sm font-semibold text-[#575248] hover:text-[#48443C]">
          <ArrowLeft className="h-4 w-4" /> Retour au compte
        </Link>

        <div className={`mt-6 ${card}`}>
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-[4px] bg-[#FAF8F6] text-[#3150C2]"><Brain className="h-5 w-5" /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3150C2]">Mémoire du coach</p>
              <h1 className="display-serif mt-1 text-3xl font-semibold text-[#37342E]">Ce que Menta retient de toi</h1>
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-[#5A554B]">Au fil de vos échanges, le coach note tes échéances, tes objectifs, les erreurs qui reviennent et tes points forts, pour ne pas repartir de zéro à chaque séance. Il transforme aussi les notions fragiles en petites cartes de révision, que tu retrouves sur ton <Link href="/dashboard#revisions" className="font-semibold text-[#1F6B56] hover:underline">tableau de bord</Link>. Tout est visible ici, et tu peux effacer ce que tu veux.</p>

          {params.added ? <p className="mt-5 rounded-[4px] border border-[#1F6B56]/30 bg-[#1F6B56]/10 px-4 py-3 text-sm text-[#1A5B49]">Échéance ajoutée. Le coach et tes révisions en tiendront compte.</p> : null}
          {params.cleared ? <p className="mt-5 rounded-[4px] border border-[#E4DED2] px-4 py-3 text-sm text-[#5A554B]">Tout a été effacé.</p> : null}
          {params.error ? <p className="mt-5 rounded-[4px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p> : null}
          {error ? <p className="mt-5 rounded-[4px] border border-[#E4DED2] px-4 py-3 text-sm text-[#5A554B]">La mémoire du coach n’est pas encore disponible.</p> : null}
        </div>

        <div className={`mt-6 ${card}`}>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#37342E]"><CalendarPlus className="h-5 w-5 text-[#1F6B56]" />Ajouter une khôlle, un DS, un concours blanc</h2>
          <form action={addDeadline} className="mt-4 grid gap-3 sm:grid-cols-[1fr_140px_160px_auto]">
            <input name="content" required maxLength={200} placeholder="Khôlle de maths : suites" className="min-h-11 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] px-3 text-sm text-[#37342E]" />
            <input name="subject" maxLength={80} placeholder="Matière" className="min-h-11 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] px-3 text-sm text-[#37342E]" />
            <input name="due_on" type="date" required min={today} className="min-h-11 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] px-3 text-sm text-[#37342E]" />
            <button type="submit" className="min-h-11 rounded-[4px] bg-[#1F6B56] px-4 text-sm font-semibold text-[#F8F7F4] hover:bg-[#1A5B49]">Ajouter</button>
          </form>
          <p className="mt-2 text-xs text-[#5C574C]">Tes cartes de révision de la même matière seront revues au plus tard la veille.</p>
        </div>

        <div className={`mt-6 ${card}`}>
          {grouped.length ? grouped.map((group) => (
            <div key={group.kind} className="mb-6 last:mb-0">
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#5C574C]">{MEMORY_KIND_LABELS[group.kind]}{group.items.length > 1 ? "s" : ""}</h2>
              <ul className="mt-3 grid gap-2">
                {group.items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6]/80 px-4 py-3 text-sm text-[#3D3A33]">
                    <span>
                      {item.content}
                      <span className="block text-xs text-[#676156]">{[item.subject, item.due_on ? fmt(item.due_on) : null, `noté le ${new Date(item.updated_at).toLocaleDateString("fr-FR")}`].filter(Boolean).join(" · ")}</span>
                    </span>
                    <form action={forgetMemoryItem}><input type="hidden" name="id" value={item.id} /><button type="submit" aria-label="Oublier" title="Oublier" className="rounded p-1 text-[#676156] hover:bg-[#F6F4EF] hover:text-[#37342E]"><X className="h-4 w-4" /></button></form>
                  </li>
                ))}
              </ul>
            </div>
          )) : <p className="text-sm leading-6 text-[#5A554B]">Rien pour l’instant. Parle de tes échéances et de tes difficultés au <Link href="/coaching" className="font-semibold text-[#1F6B56] hover:underline">coach</Link> : il retiendra l’essentiel.</p>}
        </div>

        <div className={`mt-6 ${card}`}>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-[#37342E]"><Repeat2 className="h-5 w-5 text-[#1F6B56]" />Cartes de révision</h2>
          <p className="mt-1 text-sm text-[#5C574C]">{activeCards.length} en cours · {mastered} maîtrisée{mastered > 1 ? "s" : ""}. Intervalles : {BOX_INTERVALS.join(", ")} jours, selon tes réussites.</p>
          {activeCards.length ? (
            <ul className="mt-4 grid gap-2">
              {activeCards.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-3 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6]/80 px-4 py-3 text-sm text-[#3D3A33]">
                  <span>{c.notion}<span className="block text-xs text-[#676156]">{c.subject ? `${c.subject} · ` : ""}{c.due_on <= today ? "à revoir aujourd’hui" : `prochaine révision ${fmt(c.due_on)}`}</span></span>
                  <form action={archiveReviewCard}><input type="hidden" name="id" value={c.id} /><button type="submit" aria-label="Retirer" title="Retirer" className="rounded p-1 text-[#676156] hover:bg-[#F6F4EF] hover:text-[#37342E]"><X className="h-4 w-4" /></button></form>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {memory.length || (cards || []).length ? (
          <form action={forgetEverything} className="mt-6">
            <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-[4px] border border-[#E4DED2] px-5 py-2.5 text-sm font-semibold text-[#575248] hover:bg-[#FFFFFF]">
              <Trash2 className="h-4 w-4" /> Tout effacer (mémoire et cartes)
            </button>
          </form>
        ) : null}
      </div>
    </section>
  );
}
