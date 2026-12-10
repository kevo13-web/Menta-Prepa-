// Menta learner diagnostic: original questions (not a clinical scale) and the
// scoring that turns answers into five levers used to personalise the coach.
// Levers are scored 1 (priorité), 2 (à consolider) or 3 (point fort).

export const LEARNER_VERSION = 1;

export type LeverKey = "anchoring" | "regularity" | "action" | "stress" | "recovery";
export type LeverScore = 1 | 2 | 3;

export type Option = { value: string; label: string };
export type Question =
  | { id: string; kind: "single"; label: string; options: Option[]; optional?: boolean }
  | { id: string; kind: "multi"; label: string; options: Option[]; optional?: boolean }
  | { id: string; kind: "likert"; label: string; optional?: boolean }
  | { id: string; kind: "text"; label: string; placeholder?: string; optional?: boolean; max: number };

export type Block = { id: string; title: string; intro: string; optional?: boolean; questions: Question[] };

export const LIKERT: Option[] = [
  { value: "1", label: "Jamais" },
  { value: "2", label: "Rarement" },
  { value: "3", label: "Parfois" },
  { value: "4", label: "Souvent" },
  { value: "5", label: "Presque toujours" },
];

const ACTIVE_METHODS = ["self_test", "exercises_blind", "explain", "past_papers"];
const PASSIVE_METHODS = ["reread", "highlight"];

export const BLOCKS: Block[] = [
  {
    id: "goal", title: "Ton objectif", intro: "Pour que le coach parle de ce qui compte pour toi.",
    questions: [
      { id: "goal_exam", kind: "text", label: "Quel examen ou concours prépares-tu en priorité ?", placeholder: "Ex. : concours ECG, partiels de L1, bac", optional: true, max: 120 },
      { id: "goal_date", kind: "text", label: "Quand a-t-il lieu ?", placeholder: "Ex. : avril 2027", optional: true, max: 60 },
      { id: "worries", kind: "text", label: "Quelles matières t'inquiètent le plus ?", placeholder: "Ex. : maths, anglais", optional: true, max: 160 },
      { id: "confidence", kind: "single", label: "Aujourd'hui, te sens-tu capable d'atteindre cet objectif ?", options: [
        { value: "1", label: "Pas du tout" }, { value: "2", label: "Plutôt pas" }, { value: "3", label: "Moyennement" }, { value: "4", label: "Plutôt oui" }, { value: "5", label: "Tout à fait" },
      ] },
    ],
  },
  {
    id: "method", title: "Ta façon de réviser", intro: "Il n'y a pas de mauvaise réponse : on part de là où tu en es.",
    questions: [
      { id: "methods", kind: "multi", label: "Que fais-tu le plus souvent quand tu révises ? (plusieurs choix possibles)", options: [
        { value: "reread", label: "Je relis mon cours ou mes fiches" },
        { value: "highlight", label: "Je surligne ou je recopie" },
        { value: "summaries", label: "Je fais des fiches résumé" },
        { value: "self_test", label: "Je me teste sans regarder (questions, flashcards, réciter)" },
        { value: "exercises_blind", label: "Je refais des exercices sans regarder la correction" },
        { value: "explain", label: "J'explique à voix haute ou à quelqu'un" },
        { value: "past_papers", label: "Je fais des sujets d'annales en temps limité" },
      ] },
      { id: "revisit", kind: "single", label: "Quand reviens-tu sur un chapitre déjà vu ?", options: [
        { value: "1", label: "Surtout juste avant le contrôle" },
        { value: "2", label: "Une ou deux fois, sans vraiment de rythme" },
        { value: "3", label: "Régulièrement, à quelques jours puis à quelques semaines d'écart" },
      ] },
    ],
  },
  {
    id: "organisation", title: "Ton organisation", intro: "Ton rythme de travail personnel, en dehors des cours.",
    questions: [
      { id: "planning", kind: "single", label: "As-tu un planning de travail ?", options: [
        { value: "1", label: "Non, je fais au jour le jour" },
        { value: "2", label: "Oui, mais je le suis rarement" },
        { value: "3", label: "Oui, et je le suis la plupart du temps" },
      ] },
      { id: "weekly_hours", kind: "single", label: "Combien d'heures de travail personnel par semaine, environ ?", options: [
        { value: "lt5", label: "Moins de 5 h" }, { value: "5-10", label: "5 à 10 h" }, { value: "10-20", label: "10 à 20 h" }, { value: "20-35", label: "20 à 35 h" }, { value: "gt35", label: "Plus de 35 h" },
      ] },
      { id: "action_delay", kind: "likert", label: "Je repousse le travail jusqu'au dernier moment." },
      { id: "action_start", kind: "likert", label: "Quand je m'installe pour travailler, je mets longtemps à vraiment commencer." },
      { id: "action_phone", kind: "likert", label: "Mon téléphone ou les réseaux me font perdre du temps de travail." },
    ],
  },
  {
    id: "stress", title: "Le stress", optional: true, intro: "Facultatif. Ces réponses servent seulement à adapter les conseils du coach ; ce n'est pas un diagnostic.",
    questions: [
      { id: "stress_before", kind: "likert", label: "Avant une épreuve, je suis si stressé·e que je dors ou mange mal.", optional: true },
      { id: "stress_during", kind: "likert", label: "Pendant une épreuve, je perds mes moyens alors que je connais le cours.", optional: true },
      { id: "stress_worry", kind: "likert", label: "Je pense avec inquiétude à mes résultats, même quand je ne travaille pas.", optional: true },
    ],
  },
  {
    id: "sleep", title: "Le sommeil", intro: "Le sommeil fait partie de l'apprentissage : c'est la nuit que la mémoire se consolide.",
    questions: [
      { id: "sleep_normal", kind: "single", label: "Combien d'heures dors-tu par nuit en temps normal ?", options: [
        { value: "1", label: "Moins de 6 h" }, { value: "2", label: "Entre 6 et 7 h" }, { value: "3", label: "Entre 7 et 8 h" }, { value: "4", label: "Plus de 8 h" },
      ] },
      { id: "sleep_exam", kind: "single", label: "Et en période d'examens ?", options: [
        { value: "1", label: "Moins de 6 h, ou des nuits blanches" },
        { value: "2", label: "Un peu moins que d'habitude" },
        { value: "3", label: "Autant que d'habitude" },
      ] },
    ],
  },
  {
    id: "preferences", title: "Tes préférences", intro: "Pour choisir la forme des réponses du coach. Les méthodes efficaces, elles, sont les mêmes pour tout le monde.",
    questions: [
      { id: "formats", kind: "multi", label: "Qu'est-ce qui t'aide à comprendre ? (plusieurs choix possibles)", optional: true, options: [
        { value: "diagrams", label: "Des schémas et tableaux" },
        { value: "examples", label: "Des exemples concrets" },
        { value: "steps", label: "Des explications pas à pas" },
        { value: "analogies", label: "Des comparaisons avec la vie courante" },
      ] },
      { id: "length", kind: "single", label: "Tu préfères des réponses…", options: [
        { value: "short", label: "Courtes et directes" }, { value: "detailed", label: "Détaillées" },
      ] },
    ],
  },
];

export type LearnerAnswers = Record<string, string | string[]>;

export type LearnerResult = {
  version: number;
  levers: Record<LeverKey, LeverScore | null>;
  priorities: LeverKey[];
  preferences: { formats: string[]; length: "short" | "detailed" | null };
  goal: { exam: string; date: string; worries: string; confidence: number | null; weekly_hours: string | null };
};

export const LEVERS: Record<LeverKey, { label: string; short: string; advice: string; sourceUrl: string; sourceLabel: string }> = {
  anchoring: {
    label: "Ancrage de la mémoire", short: "Te tester plutôt que relire",
    advice: "Relire donne une impression de maîtrise trompeuse. Remplace une partie de tes relectures par du rappel actif : te poser des questions, réciter sans regarder, refaire les exercices sans la correction.",
    sourceUrl: "https://doi.org/10.1111/j.1467-9280.2006.01693.x", sourceLabel: "Roediger & Karpicke, 2006",
  },
  regularity: {
    label: "Régularité", short: "Revenir sur tes chapitres à intervalles",
    advice: "Revoir un chapitre plusieurs fois, à quelques jours puis à quelques semaines d'écart, ancre bien mieux qu'une grosse révision la veille. Un planning simple aide à tenir ce rythme.",
    sourceUrl: "https://doi.org/10.1037/0033-2909.132.3.354", sourceLabel: "Cepeda et al., 2006",
  },
  action: {
    label: "Passage à l'action", short: "Démarrer plus vite",
    advice: "Repousser est rarement une question de volonté : c'est souvent une tâche trop floue ou trop grosse. Découpe en blocs de 25 minutes et décide à l'avance quand, où et quoi.",
    sourceUrl: "https://doi.org/10.1016/S0065-2601(06)38002-1", sourceLabel: "Gollwitzer & Sheeran, 2006",
  },
  stress: {
    label: "Gestion du stress", short: "Faire du stress un allié",
    advice: "Le stress n'est pas l'ennemi : bien interprété, c'est de l'énergie. Écrire ses inquiétudes quelques minutes avant une épreuve et s'entraîner en conditions réelles aident à garder ses moyens.",
    sourceUrl: "https://doi.org/10.1126/science.1199427", sourceLabel: "Ramirez & Beilock, 2011",
  },
  recovery: {
    label: "Récupération", short: "Protéger ton sommeil",
    advice: "C'est pendant le sommeil que la mémoire consolide ce que tu as appris. Rogner sur tes nuits pour réviser plus fait perdre une partie du travail fourni.",
    sourceUrl: "https://doi.org/10.1152/physrev.00032.2012", sourceLabel: "Rasch & Born, 2013",
  },
};

const PRIORITY_ORDER: LeverKey[] = ["anchoring", "action", "regularity", "recovery", "stress"];

function one(answers: LearnerAnswers, id: string): string {
  const value = answers[id];
  return typeof value === "string" ? value : "";
}
function many(answers: LearnerAnswers, id: string): string[] {
  const value = answers[id];
  return Array.isArray(value) ? value : typeof value === "string" && value ? [value] : [];
}
function num(answers: LearnerAnswers, id: string): number | null {
  const n = Number(one(answers, id));
  return Number.isFinite(n) && n > 0 ? n : null;
}
// Likert items where agreeing is a difficulty: high mean = priority.
function fromDifficulty(values: Array<number | null>): LeverScore | null {
  const present = values.filter((v): v is number => v !== null);
  if (!present.length) return null;
  const mean = present.reduce((a, b) => a + b, 0) / present.length;
  return mean >= 3.7 ? 1 : mean >= 2.7 ? 2 : 3;
}
const clamp = (n: number): LeverScore => (n <= 1 ? 1 : n >= 3 ? 3 : 2);

/** Keeps only known question ids and option values. */
export function sanitizeAnswers(raw: LearnerAnswers): LearnerAnswers {
  const clean: LearnerAnswers = {};
  for (const block of BLOCKS) for (const q of block.questions) {
    const value = raw[q.id];
    if (q.kind === "text") {
      if (typeof value === "string" && value.trim()) clean[q.id] = value.trim().slice(0, q.max);
    } else if (q.kind === "multi") {
      const allowed = new Set(q.options.map((o) => o.value));
      const list = (Array.isArray(value) ? value : typeof value === "string" ? [value] : []).filter((v) => allowed.has(v));
      if (list.length) clean[q.id] = [...new Set(list)];
    } else {
      const allowed = new Set((q.kind === "likert" ? LIKERT : q.options).map((o) => o.value));
      if (typeof value === "string" && allowed.has(value)) clean[q.id] = value;
    }
  }
  return clean;
}

export function missingRequired(answers: LearnerAnswers): string[] {
  const missing: string[] = [];
  for (const block of BLOCKS) for (const q of block.questions) {
    if (block.optional || q.optional || q.kind === "text") continue;
    const value = answers[q.id];
    if (!value || (Array.isArray(value) && !value.length)) missing.push(q.label);
  }
  return missing;
}

export function scoreLearner(answers: LearnerAnswers): LearnerResult {
  const methods = many(answers, "methods");
  const active = methods.filter((m) => ACTIVE_METHODS.includes(m)).length;
  const passive = methods.filter((m) => PASSIVE_METHODS.includes(m)).length;
  const anchoring: LeverScore = active >= 2 ? (passive >= 2 ? 2 : 3) : active === 1 ? 2 : 1;

  const revisit = num(answers, "revisit") ?? 1;
  const planning = num(answers, "planning") ?? 1;
  const regularity = clamp(Math.floor((revisit + planning) / 2));

  const action = fromDifficulty([num(answers, "action_delay"), num(answers, "action_start"), num(answers, "action_phone")]) ?? 2;
  const stress = fromDifficulty([num(answers, "stress_before"), num(answers, "stress_during"), num(answers, "stress_worry")]);

  const sleepNormal = Math.min(num(answers, "sleep_normal") ?? 2, 3);
  const sleepExam = num(answers, "sleep_exam") ?? 2;
  const recovery = clamp(Math.min(sleepNormal, sleepExam));

  const levers: Record<LeverKey, LeverScore | null> = { anchoring, regularity, action, stress, recovery };
  const priorities = PRIORITY_ORDER
    .filter((key) => levers[key] !== null && levers[key]! < 3)
    .sort((a, b) => levers[a]! - levers[b]! || PRIORITY_ORDER.indexOf(a) - PRIORITY_ORDER.indexOf(b))
    .slice(0, 2);

  const length = one(answers, "length");
  return {
    version: LEARNER_VERSION,
    levers,
    priorities,
    preferences: { formats: many(answers, "formats"), length: length === "short" || length === "detailed" ? length : null },
    goal: { exam: one(answers, "goal_exam"), date: one(answers, "goal_date"), worries: one(answers, "worries"), confidence: num(answers, "confidence"), weekly_hours: one(answers, "weekly_hours") || null },
  };
}

const SCORE_LABEL: Record<LeverScore, string> = { 1: "priorité", 2: "à consolider", 3: "point fort" };
const FORMAT_LABEL: Record<string, string> = { diagrams: "schémas et tableaux", examples: "exemples concrets", steps: "explications pas à pas", analogies: "comparaisons avec la vie courante" };
const METHOD_LABEL: Record<string, string> = Object.fromEntries(BLOCKS[1].questions[0].kind === "multi" ? BLOCKS[1].questions[0].options.map((o) => [o.value, o.label]) : []);

/** Compact, label-only context sent to the model. No raw free text beyond the goal fields. */
export function learnerContextForCoach(result: LearnerResult, answers: LearnerAnswers) {
  return {
    levers: Object.fromEntries((Object.keys(LEVERS) as LeverKey[]).map((key) => [LEVERS[key].label, result.levers[key] ? SCORE_LABEL[result.levers[key]!] : "non renseigné"])),
    priorities: result.priorities.map((key) => LEVERS[key].label),
    usual_methods: many(answers, "methods").map((m) => METHOD_LABEL[m] || m),
    goal: result.goal,
    preferred_formats: result.preferences.formats.map((f) => FORMAT_LABEL[f] || f),
    preferred_length: result.preferences.length === "short" ? "courte" : result.preferences.length === "detailed" ? "détaillée" : "non précisée",
  };
}
