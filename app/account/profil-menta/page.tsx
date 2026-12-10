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
  1: { label: "Priorité", tone: "bg-warn", width: "w-1/3" },
  2: { label: "À consolider", tone: "bg-sun", width: "w-2/3" },
  3: { label: "Point fort", tone: "bg-accent", width: "w-full" },
};

const card = "rounded-[4px] border border-line/14 bg-surface/80 p-6 shadow-[0_22px_70px_rgba(var(--c-shade),.1)] backdrop-blur-xl sm:p-8";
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
        <Link href="/account" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-fg2">
          <ArrowLeft className="h-4 w-4" /> Retour au compte
        </Link>

        <div className={`mt-6 ${card}`}>
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-[4px] bg-paper text-info"><Brain className="h-5 w-5" /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-info">Diagnostic d'apprentissage</p>
              <h1 className="display-serif mt-1 text-3xl font-semibold text-fg2">Ton profil Menta</h1>
            </div>
          </div>

          {params.welcome ? <p className="mt-5 rounded-[4px] border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-accent-strong">Bienvenue ! Encore 3 minutes : ces réponses permettent au coach de t'aider vraiment, dès ta première question.</p> : null}
          {params.saved ? <p className="mt-5 rounded-[4px] border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-accent-strong">Profil enregistré. Le coach IA s'en sert désormais pour personnaliser ses réponses.</p> : null}
          {params.deleted ? <p className="mt-5 rounded-[4px] border border-line px-4 py-3 text-sm text-muted">Ton profil a été supprimé.</p> : null}
          {params.error ? <p className="mt-5 rounded-[4px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{params.error}</p> : null}

          {editing ? (
            <>
              <p className="mt-4 text-sm leading-6 text-muted">Une quinzaine de questions sur ta façon de travailler. Menta en tire cinq leviers, choisis parce que la recherche montre qu'ils comptent vraiment pour réussir : ta méthode de mémorisation, ta régularité, ton passage à l'action, ton stress et ton sommeil. Ce n'est ni une note ni un diagnostic médical, et tu peux le refaire ou le supprimer quand tu veux.</p>
              <form action={saveLearnerProfile} className="mt-8 grid gap-10">
                {BLOCKS.map((block) => (
                  <fieldset key={block.id} className="grid gap-5">
                    <legend className="mb-1">
                      <span className="text-lg font-semibold text-fg2">{block.title}</span>
                      {block.optional ? <span className="ml-2 rounded-full border border-line px-2 py-0.5 text-xs text-muted">facultatif</span> : null}
                      <span className="mt-1 block text-sm text-muted">{block.intro}</span>
                    </legend>
                    {block.questions.map((q) => {
                      const current = answers[q.id];
                      const isChecked = (value: string) => Array.isArray(current) ? current.includes(value) : current === value;
                      return (
                        <div key={q.id} className="grid gap-2">
                          <p className="text-sm font-medium text-fg2">{q.label}</p>
                          {q.kind === "text" ? (
                            <input name={q.id} maxLength={q.max} placeholder={q.placeholder} defaultValue={typeof current === "string" ? current : ""} className="min-h-11 rounded-[4px] border border-line bg-paper px-3 text-sm text-fg2 placeholder:text-muted" />
                          ) : (
                            <div className={q.kind === "likert" ? "grid grid-cols-5 gap-2" : "grid gap-2 sm:grid-cols-2"}>
                              {(q.kind === "likert" ? LIKERT : q.options).map((option) => (
                                <label key={option.value} className="flex cursor-pointer items-center gap-2 rounded-[4px] border border-line bg-paper px-3 py-2.5 text-sm text-fg2 has-[:checked]:border-accent/60 has-[:checked]:text-fg">
                                  <input type={q.kind === "multi" ? "checkbox" : "radio"} name={q.id} value={option.value} defaultChecked={isChecked(option.value)} className="accent-[rgb(var(--c-accent))]" />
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

                <label className="flex items-start gap-3 rounded-[4px] border border-line bg-paper p-4 text-sm leading-6 text-muted">
                  <input type="checkbox" name="consent" required className="mt-1 accent-[rgb(var(--c-accent))]" />
                  <span>J'accepte que Menta enregistre ces réponses et les utilise uniquement pour personnaliser mon coaching. Elles ne sont ni partagées ni revendues, et je peux les supprimer à tout moment depuis cette page.</span>
                </label>

                <button type="submit" className={`${button} min-h-12 bg-accent font-bold text-on-accent hover:-translate-y-0.5 hover:bg-accent-strong`}>
                  Voir mon profil Menta
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="mt-4 text-sm leading-6 text-muted">Voici tes cinq leviers. Le coach IA en tient compte dans chacune de ses réponses et commence par tes deux priorités.</p>

              <div className="mt-6 grid gap-3">
                {(Object.keys(LEVERS) as LeverKey[]).map((key) => {
                  const score = levers[key];
                  return (
                    <div key={key} className="grid gap-2 rounded-[4px] border border-line bg-paper p-4">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold text-fg2">{LEVERS[key].label}</span>
                        <span className="text-xs text-muted">{score ? SCORE[score].label : "Non renseigné"}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-line">
                        {score ? <div className={`h-1.5 rounded-full ${SCORE[score].tone} ${SCORE[score].width}`} /> : null}
                      </div>
                    </div>
                  );
                })}
              </div>

              {priorities.length ? (
                <div className="mt-8 grid gap-4">
                  <h2 className="text-lg font-semibold text-fg2">Tes deux priorités</h2>
                  {priorities.map((key) => (
                    <div key={key} className="rounded-[4px] border border-warn/30 bg-warn/5 p-5">
                      <p className="text-sm font-semibold text-fg">{LEVERS[key].short}</p>
                      <p className="mt-2 text-sm leading-6 text-muted">{LEVERS[key].advice}</p>
                      <a href={LEVERS[key].sourceUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs text-info hover:underline">
                        Étude : {LEVERS[key].sourceLabel} <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : <p className="mt-8 text-sm text-muted">Tes cinq leviers sont des points forts. Le coach t'aidera surtout à garder ce rythme et à viser plus haut.</p>}

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/coaching" className={`${button} bg-accent text-on-accent hover:bg-accent-strong`}><MessageCircle className="h-4 w-4" /> Parler au coach</Link>
                <Link href="/account/profil-menta?edit=1" className={`${button} border border-line text-fg2 hover:bg-surface2`}><RotateCcw className="h-4 w-4" /> Refaire le questionnaire</Link>
                <form action={deleteLearnerProfile}>
                  <button type="submit" className={`${button} border border-line text-muted hover:text-red-300`}><Trash2 className="h-4 w-4" /> Supprimer mes réponses</button>
                </form>
              </div>
              <p className="mt-6 text-xs leading-5 text-muted">Pourquoi pas de test « mémoire visuelle ou auditive » ? Parce que la recherche montre qu'adapter l'enseignement à ces « styles » n'améliore pas les résultats (Pashler et al., 2008). Tes préférences de présentation servent seulement à choisir la forme des réponses.</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
