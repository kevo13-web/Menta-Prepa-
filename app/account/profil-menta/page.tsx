import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Brain, ExternalLink, MessageCircle, RotateCcw, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BLOCKS, LEVERS, LIKERT, type LearnerAnswers, type LeverKey, type LeverScore } from "@/lib/coaching/learner";
import { deleteLearnerProfile, saveLearnerProfile } from "./actions";

export const metadata: Metadata = {
  title: "Mon profil Menta | Menta Prépa",
};

type PageProps = {
  searchParams: Promise<{ edit?: string; error?: string; saved?: string; deleted?: string; welcome?: string }>;
};

const SCORE: Record<LeverScore, { label: string; tone: string; width: string }> = {
  1: { label: "Priorité", tone: "bg-[#D05F37]", width: "w-1/3" },
  2: { label: "À consolider", tone: "bg-[#AB7E14]", width: "w-2/3" },
  3: { label: "Point fort", tone: "bg-[#1F6B56]", width: "w-full" },
};

const card = "rounded-[4px] border border-[#E4DED2]/14 bg-[#FFFFFF]/80 p-6 shadow-[0_22px_70px_rgba(40, 34, 24, .1)] backdrop-blur-xl sm:p-8";
const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-[4px] px-5 py-2.5 text-sm font-semibold transition";

export default async function LearnerProfilePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { data: stored } = await supabase
    .from("learner_profiles")
    .select("answers, levers, priorities, updated_at")
    .eq("user_id", user.id)
    .maybeSingle();

  const editing = !stored || params.edit === "1";
  const answers = (stored?.answers || {}) as LearnerAnswers;
  const levers = (stored?.levers || {}) as Record<LeverKey, LeverScore | null>;
  const priorities = (stored?.priorities || []) as LeverKey[];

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
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#3150C2]">Diagnostic d'apprentissage</p>
              <h1 className="display-serif mt-1 text-3xl font-semibold text-[#37342E]">Ton profil Menta</h1>
            </div>
          </div>

          {params.welcome ? <p className="mt-5 rounded-[4px] border border-[#1F6B56]/30 bg-[#1F6B56]/10 px-4 py-3 text-sm text-[#1A5B49]">Bienvenue ! Encore 3 minutes : ces réponses permettent au coach de t'aider vraiment, dès ta première question.</p> : null}
          {params.saved ? <p className="mt-5 rounded-[4px] border border-[#1F6B56]/30 bg-[#1F6B56]/10 px-4 py-3 text-sm text-[#1A5B49]">Profil enregistré. Le coach IA s'en sert désormais pour personnaliser ses réponses.</p> : null}
          {params.deleted ? <p className="mt-5 rounded-[4px] border border-[#E4DED2] px-4 py-3 text-sm text-[#5A554B]">Ton profil a été supprimé.</p> : null}
          {params.error ? <p className="mt-5 rounded-[4px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p> : null}

          {editing ? (
            <>
              <p className="mt-4 text-sm leading-6 text-[#5A554B]">Une quinzaine de questions sur ta façon de travailler. Menta en tire cinq leviers, choisis parce que la recherche montre qu'ils comptent vraiment pour réussir : ta méthode de mémorisation, ta régularité, ton passage à l'action, ton stress et ton sommeil. Ce n'est ni une note ni un diagnostic médical, et tu peux le refaire ou le supprimer quand tu veux.</p>
              <form action={saveLearnerProfile} className="mt-8 grid gap-10">
                {BLOCKS.map((block) => (
                  <fieldset key={block.id} className="grid gap-5">
                    <legend className="mb-1">
                      <span className="text-lg font-semibold text-[#37342E]">{block.title}</span>
                      {block.optional ? <span className="ml-2 rounded-full border border-[#E4DED2] px-2 py-0.5 text-xs text-[#5C574C]">facultatif</span> : null}
                      <span className="mt-1 block text-sm text-[#5C574C]">{block.intro}</span>
                    </legend>
                    {block.questions.map((q) => {
                      const current = answers[q.id];
                      const isChecked = (value: string) => Array.isArray(current) ? current.includes(value) : current === value;
                      return (
                        <div key={q.id} className="grid gap-2">
                          <p className="text-sm font-medium text-[#3D3A33]">{q.label}</p>
                          {q.kind === "text" ? (
                            <input name={q.id} maxLength={q.max} placeholder={q.placeholder} defaultValue={typeof current === "string" ? current : ""} className="min-h-11 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] px-3 text-sm text-[#37342E] placeholder:text-[#958F81]" />
                          ) : (
                            <div className={q.kind === "likert" ? "grid grid-cols-5 gap-2" : "grid gap-2 sm:grid-cols-2"}>
                              {(q.kind === "likert" ? LIKERT : q.options).map((option) => (
                                <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] px-3 py-2.5 text-sm text-[#48443C] has-[:checked]:border-[#1F6B56]/60 has-[:checked]:text-[#25231F]">
                                  <input type={q.kind === "multi" ? "checkbox" : "radio"} name={q.id} value={option.value} defaultChecked={isChecked(option.value)} className="accent-[#1F6B56]" />
                                  <span className={q.kind === "likert" ? "text-xs" : ""}>{option.label}</span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </fieldset>
                ))}

                <label className="flex items-start gap-3 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] p-4 text-sm leading-6 text-[#5A554B]">
                  <input type="checkbox" name="consent" required className="mt-1 accent-[#1F6B56]" />
                  <span>J'accepte que Menta enregistre ces réponses et les utilise uniquement pour personnaliser mon coaching. Elles ne sont ni partagées ni revendues, et je peux les supprimer à tout moment depuis cette page.</span>
                </label>

                <button type="submit" className={`${button} min-h-12 bg-[#1F6B56] font-bold text-[#F8F7F4] hover:-translate-y-0.5 hover:bg-[#1A5B49]`}>
                  Voir mon profil Menta
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="mt-4 text-sm leading-6 text-[#5A554B]">Voici tes cinq leviers. Le coach IA en tient compte dans chacune de ses réponses et commence par tes deux priorités.</p>

              <div className="mt-6 grid gap-3">
                {(Object.keys(LEVERS) as LeverKey[]).map((key) => {
                  const score = levers[key];
                  return (
                    <div key={key} className="grid gap-2 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] p-4">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold text-[#37342E]">{LEVERS[key].label}</span>
                        <span className="text-xs text-[#5C574C]">{score ? SCORE[score].label : "Non renseigné"}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-[#F6F4EF]">
                        {score ? <div className={`h-1.5 rounded-full ${SCORE[score].tone} ${SCORE[score].width}`} /> : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {priorities.length ? (
                <div className="mt-8 grid gap-4">
                  <h2 className="text-lg font-semibold text-[#37342E]">Tes deux priorités</h2>
                  {priorities.map((key) => (
                    <div key={key} className="rounded-[4px] border border-[#D05F37]/30 bg-[#D05F37]/5 p-5">
                      <p className="text-sm font-semibold text-[#25231F]">{LEVERS[key].short}</p>
                      <p className="mt-2 text-sm leading-6 text-[#5A554B]">{LEVERS[key].advice}</p>
                      <a href={LEVERS[key].sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs text-[#2A45A6] hover:underline">
                        Étude : {LEVERS[key].sourceLabel} <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : <p className="mt-8 text-sm text-[#5A554B]">Tes cinq leviers sont des points forts. Le coach t'aidera surtout à garder ce rythme et à viser plus haut.</p>}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/coaching" className={`${button} bg-[#1F6B56] text-[#F8F7F4] hover:bg-[#1A5B49]`}><MessageCircle className="h-4 w-4" /> Parler au coach</Link>
                <Link href="/account/profil-menta?edit=1" className={`${button} border border-[#E4DED2] text-[#48443C] hover:bg-[#F6F4EF]`}><RotateCcw className="h-4 w-4" /> Refaire le questionnaire</Link>
                <form action={deleteLearnerProfile}>
                  <button type="submit" className={`${button} border border-[#E4DED2] text-[#5C574C] hover:text-red-300`}><Trash2 className="h-4 w-4" /> Supprimer mes réponses</button>
                </form>
              </div>
              <p className="mt-6 text-xs leading-5 text-[#837C6D]">Pourquoi pas de test « mémoire visuelle ou auditive » ? Parce que la recherche montre qu'adapter l'enseignement à ces « styles » n'améliore pas les résultats (Pashler et al., 2008). Tes préférences de présentation servent seulement à choisir la forme des réponses.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
