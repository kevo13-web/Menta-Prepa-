"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BatteryMedium,
  Brain,
  CalendarClock,
  Camera,
  CheckCircle2,
  Clipboard,
  Clock3,
  FileText,
  Pencil,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
  Type,
  Upload,
  Zap,
} from "lucide-react";
import { CalendarWeek, type DaySchedule } from "@/components/CalendarWeek";
import { createClient } from "@/lib/supabase/client";
import { announcePlanning, type SavedPlanning } from "@/lib/planning/store";
import { suggestedSubjectsForProfile } from "@/data/academicSubjectSuggestions";
import { studyTypeLabel, type StudyTypeKey } from "@/data/frenchStudyPrograms";

const workStyles = ["Sessions courtes", "Équilibré", "Blocs profonds"];
const PROGRESS_KEY = "planning-ai-current";
const fieldClass = "rounded-[4px] border border-line bg-surface/75 px-3.5 py-3 text-sm text-fg2 outline-none transition placeholder:text-muted focus:border-line focus:ring-4 focus:ring-line/8";

const LEGACY_DEFAULTS = {
  subjectsInput: "Philosophie, Histoire, Géographie, Français, Anglais",
  courseHours: "Lun-Ven 8h-16h, khôlle jeudi 14h",
  freeHours: "18h-21h en semaine, samedi 9h-18h, dimanche après-midi",
  deadlines: "DS histoire samedi, dissertation lundi prochain",
  goal: "Finir une dissertation et revoir deux chapitres prioritaires",
};

type AcademicProfile = {
  user_id: string;
  study_type: string | null;
  study_track: string | null;
  school_level: string | null;
  specialties: string[] | null;
  study_options: string[] | null;
};

type Plan = {
  summary: string;
  strategy: string;
  weekly_hours: number;
  workload: "légère" | "équilibrée" | "soutenue";
  priority: string;
  coaching: string[];
  days: DaySchedule[];
  source?: string;
  model?: string;
};

type Inputs = {
  studyType?: StudyTypeKey;
  track?: string;
  subjectsInput: string;
  courseHours: string;
  freeHours: string;
  deadlines: string;
  fatigue: number;
  goal: string;
  workStyle: string;
};

type PersistedPlan = {
  plan: Plan;
  completedIds: string[];
  inputs?: Partial<Inputs>;
};

type TimetableAnalysis = {
  summary: string;
  weekly_text: string;
  subjects: string[];
  confidence: number;
  warnings: string[];
};

type TimetableMode = "text" | "photo" | "file";

function parseSubjects(value: string) {
  return value.split(",").map((subject) => subject.trim()).filter(Boolean);
}

function titleCase(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

function cleanedSavedValue(value: string | undefined, legacy: string) {
  if (!value || value === legacy) return "";
  return value;
}

/* formOnly : seul le formulaire est affiché (la semaine est rendue par components/planning). */
export function PersonalizedPlanningGenerator({ profile, formOnly = false }: { profile: AcademicProfile; formOnly?: boolean }) {
  const profileSubjects = useMemo(() => suggestedSubjectsForProfile(profile), [profile]);
  const profileType = profile.study_type
    ? studyTypeLabel(profile.study_type as StudyTypeKey)
    : "Cursus à compléter";
  const profileTrack = [profile.school_level, profile.study_track].filter(Boolean).join(" · ");
  const scopedStorageKey = `menta-ai-planning-v4:${profile.user_id}`;

  const [subjectsInput, setSubjectsInput] = useState(profileSubjects.join(", "));
  const [courseHours, setCourseHours] = useState("");
  const [freeHours, setFreeHours] = useState("");
  const [deadlines, setDeadlines] = useState("");
  const [fatigue, setFatigue] = useState(3);
  const [goal, setGoal] = useState("");
  const [workStyle, setWorkStyle] = useState("Équilibré");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<"track" | "subjects" | "freeHours" | "goal", string>>>({});
  const [copied, setCopied] = useState(false);
  const [customizing, setCustomizing] = useState(false);

  const [timetableMode, setTimetableMode] = useState<TimetableMode>("text");
  const [timetableText, setTimetableText] = useState("");
  const [timetableFile, setTimetableFile] = useState<File | null>(null);
  const [analysis, setAnalysis] = useState<TimetableAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const subjects = useMemo(() => parseSubjects(subjectsInput), [subjectsInput]);
  /* le jour courant est calculé côté navigateur seulement : évite un écart
     serveur/navigateur (fuseau horaire, minuit) à l'hydratation */
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(titleCase(new Intl.DateTimeFormat("fr-FR", { weekday: "long" }).format(new Date())));
  }, []);

  useEffect(() => {
    if (!subjectsInput.trim() && profileSubjects.length) {
      setSubjectsInput(profileSubjects.join(", "));
    }
  }, [profileSubjects, subjectsInput]);

  function applySaved(value: PersistedPlan) {
    if (!value?.plan?.days?.length) return;
    setPlan(value.plan);
    setCompletedIds(Array.isArray(value.completedIds) ? value.completedIds : []);

    const saved = value.inputs;
    if (!saved) return;

    const savedSubjects = cleanedSavedValue(saved.subjectsInput, LEGACY_DEFAULTS.subjectsInput);
    setSubjectsInput(savedSubjects || profileSubjects.join(", "));

    const savedCourses = cleanedSavedValue(saved.courseHours, LEGACY_DEFAULTS.courseHours);
    setCourseHours(savedCourses);
    setTimetableText(savedCourses);
    setFreeHours(cleanedSavedValue(saved.freeHours, LEGACY_DEFAULTS.freeHours));
    setDeadlines(cleanedSavedValue(saved.deadlines, LEGACY_DEFAULTS.deadlines));
    if (saved.fatigue) setFatigue(saved.fatigue);
    setGoal(cleanedSavedValue(saved.goal, LEGACY_DEFAULTS.goal));
    if (saved.workStyle) setWorkStyle(saved.workStyle);
  }

  useEffect(() => {
    let cancelled = false;

    try {
      const raw = window.localStorage.getItem(scopedStorageKey);
      if (raw) applySaved(JSON.parse(raw) as PersistedPlan);
    } catch {
      // Supabase reste la source de vérité du compte.
    }

    const loadAccountPlan = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("user_progress")
        .select("value")
        .eq("user_id", profile.user_id)
        .eq("key", PROGRESS_KEY)
        .maybeSingle();
      if (!cancelled && data?.value) applySaved(data.value as PersistedPlan);
    };

    void loadAccountPlan();
    return () => { cancelled = true; };
  }, [profile.user_id, scopedStorageKey]);

  const currentInputs: Inputs = {
    studyType: (profile.study_type || "autre") as StudyTypeKey,
    track: profileTrack,
    subjectsInput,
    courseHours,
    freeHours,
    deadlines,
    fatigue,
    goal,
    workStyle,
  };

  async function persistPlan(nextPlan: Plan, nextCompletedIds: string[]) {
    const payload: PersistedPlan = { plan: nextPlan, completedIds: nextCompletedIds, inputs: currentInputs };
    announcePlanning(payload as unknown as SavedPlanning);

    try {
      window.localStorage.setItem(scopedStorageKey, JSON.stringify(payload));
    } catch {
      // Continue avec la sauvegarde liée au compte.
    }

    const supabase = createClient();
    await supabase.from("user_progress").upsert(
      {
        user_id: profile.user_id,
        key: PROGRESS_KEY,
        value: payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,key" },
    );
  }

  async function analyzeTimetable() {
    setAnalyzing(true);
    setAnalysisError("");
    try {
      const form = new FormData();
      if (timetableMode === "text") form.append("text", timetableText);
      else if (timetableFile) form.append("file", timetableFile);
      else throw new Error("Ajoute d’abord une photo ou un fichier.");

      const response = await fetch("/api/planning/analyze-timetable", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) throw new Error("Connecte-toi à Menta pour analyser ton emploi du temps.");
        if (data?.error === "FILE_TOO_LARGE") throw new Error("Le fichier est trop lourd. Maximum : 20 Mo.");
        if (data?.error === "UNSUPPORTED_FILE") throw new Error("Format non pris en charge. Utilise PDF, JPG, PNG ou WebP.");
        throw new Error("Menta n’a pas réussi à lire cet emploi du temps. Essaie une image plus nette ou écris les horaires.");
      }

      const nextAnalysis = data as TimetableAnalysis;
      setAnalysis(nextAnalysis);
      setCourseHours(nextAnalysis.weekly_text);
      setTimetableText(nextAnalysis.weekly_text);
      if (nextAnalysis.subjects?.length) {
        const merged = Array.from(new Set([...subjects, ...nextAnalysis.subjects]));
        setSubjectsInput(merged.join(", "));
      }
    } catch (cause) {
      setAnalysisError(cause instanceof Error ? cause.message : "Analyse impossible.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function generatePlan() {
    /* le bouton reste actif : on dit précisément ce qui manque, à côté du champ */
    const missing: typeof fieldErrors = {};
    if (!profileTrack.trim()) missing.track = "Ton cursus n’est pas renseigné : complète-le dans ton compte.";
    if (subjects.length === 0) missing.subjects = "Ajoute au moins une matière, séparées par des virgules.";
    if (!freeHours.trim()) missing.freeHours = "Indique au moins un créneau où tu peux travailler, ex. 18h-21h.";
    if (!goal.trim()) missing.goal = "Écris ce que tu veux avoir accompli cette semaine.";
    setFieldErrors(missing);
    const first = (["track", "subjects", "freeHours", "goal"] as const).find((key) => missing[key]);
    if (first) {
      document.getElementById(`ppg-${first}`)?.focus();
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/planning/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studyType: profileType,
          track: profileTrack,
          subjects,
          courseHours,
          freeHours,
          deadlines,
          fatigue,
          goal,
          workStyle,
          weekAnchor: new Date().toISOString().slice(0, 10),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401) throw new Error("Connecte-toi à Menta pour générer ton planning IA personnel.");
        if (data?.error === "AI_PLANNER_NOT_CONFIGURED") throw new Error("Le Planning IA n’est pas encore configuré sur ce déploiement.");
        throw new Error("Menta n’a pas réussi à construire la semaine. Réessaie dans quelques secondes.");
      }

      const nextPlan = data as Plan;
      setPlan(nextPlan);
      setCompletedIds([]);
      setCustomizing(false);
      await persistPlan(nextPlan, []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Une erreur est survenue pendant la génération.");
    } finally {
      setLoading(false);
    }
  }

  function toggleBlock(id: string) {
    if (!plan) return;
    setCompletedIds((previous) => {
      const next = previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id];
      void persistPlan(plan, next);
      return next;
    });
  }

  function updateDays(days: DaySchedule[]) {
    if (!plan) return;
    const next = { ...plan, days };
    setPlan(next);
    void persistPlan(next, completedIds);
  }

  async function copyPlan() {
    if (!plan) return;
    const text = plan.days.map((day) => `${day.day} — ${day.focus}\n${day.blocks.map((block) => `${block.time} · ${block.duration} min · ${block.label}`).join("\n")}`).join("\n\n");
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  const workBlocks = useMemo(() => plan?.days.flatMap((day) => day.blocks).filter((block) => block.type !== "repos" && block.type !== "cours") ?? [], [plan]);
  const completedWork = workBlocks.filter((block) => completedIds.includes(block.id)).length;
  const progress = workBlocks.length ? Math.round((completedWork / workBlocks.length) * 100) : 0;
  const todayPlan = plan?.days.find((day) => day.day.toLowerCase() === today.toLowerCase());
  const nextTask = todayPlan?.blocks.find((block) => block.type !== "repos" && block.type !== "cours" && !completedIds.includes(block.id));

  const form = (
          <div className={formOnly ? "grid gap-5" : "grid gap-5 p-5 sm:p-6"}>
            <section className="rounded-[4px] border border-line/12 bg-paper p-4">
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted">Matières reconnues pour ton profil</p><p className="mt-1 text-xs leading-5 text-muted">Menta les déduit de ton cursus et de tes options. Tu peux corriger ou compléter la liste.</p></div>
                <Link href="/account/cursus" className="shrink-0 text-[10px] font-bold text-muted hover:underline">Modifier le cursus</Link>
              </div>
              <input id="ppg-subjects" aria-invalid={fieldErrors.subjects ? true : undefined} aria-describedby={fieldErrors.subjects ? "ppg-subjects-erreur" : undefined} name="matieres" autoComplete="off" aria-label="Matières suivies" value={subjectsInput} onChange={(event) => setSubjectsInput(event.target.value)} className={`${fieldClass} mt-3 w-full`} placeholder="Ex. Philosophie, histoire, anglais…" />
              {fieldErrors.subjects ? <span id="ppg-subjects-erreur" role="alert" className="text-xs font-medium text-warn">{fieldErrors.subjects}</span> : null}
            </section>

            <section className="rounded-[4px] border border-success/20 bg-paper p-4">
              <div className="flex items-start justify-between gap-3">
                <div><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-success"><Sparkles className="h-4 w-4" /> Analyse d’emploi du temps</div><p className="mt-1 text-xs leading-5 text-muted">Écris-le, photographie-le ou importe un PDF : Menta reconstruit les créneaux fixes.</p></div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <SourceButton active={timetableMode === "text"} onClick={() => setTimetableMode("text")} icon={<Type className="h-4 w-4" />} label="Écrire" />
                <SourceButton active={timetableMode === "photo"} onClick={() => { setTimetableMode("photo"); setTimetableFile(null); }} icon={<Camera className="h-4 w-4" />} label="Photo" />
                <SourceButton active={timetableMode === "file"} onClick={() => { setTimetableMode("file"); setTimetableFile(null); }} icon={<FileText className="h-4 w-4" />} label="PDF" />
              </div>

              {timetableMode === "text" ? (
                <textarea name="emploi-du-temps" aria-label="Emploi du temps, écrit librement" autoComplete="off" value={timetableText} onChange={(event) => setTimetableText(event.target.value)} rows={4} className={`${fieldClass} mt-3 w-full resize-none`} placeholder="Indique tes cours et créneaux fixes de la semaine" />
              ) : (
                <label className="mt-3 flex min-h-28 cursor-pointer flex-col items-center justify-center rounded-[4px] border-2 border-dashed border-success/30 bg-surface/65 p-4 text-center transition hover:bg-surface">
                  <Upload className="h-5 w-5 text-muted" />
                  <span className="mt-2 text-xs font-bold text-fg2">{timetableFile ? timetableFile.name : timetableMode === "photo" ? "Choisir une photo de l’emploi du temps" : "Choisir un PDF"}</span>
                  <span className="mt-1 text-[10px] text-muted">{timetableMode === "photo" ? "JPG, PNG ou WebP" : "PDF · 20 Mo maximum"}</span>
                  <input type="file" name="emploi-du-temps-fichier" className="sr-only" accept={timetableMode === "photo" ? "image/jpeg,image/png,image/webp" : "application/pdf"} onChange={(event) => setTimetableFile(event.target.files?.[0] || null)} />
                </label>
              )}

              <button type="button" onClick={() => void analyzeTimetable()} disabled={analyzing || (timetableMode === "text" ? !timetableText.trim() : !timetableFile)} className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[4px] bg-success px-4 py-2 text-xs font-bold text-fg shadow-sm transition motion-safe:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50">{analyzing ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Brain className="h-3.5 w-3.5" />}{analyzing ? "Menta lit l’emploi du temps…" : "Analyser mon emploi du temps"}</button>

              {analysisError ? <p className="mt-3 rounded-[4px] bg-surface p-3 text-[11px] leading-5 text-muted">{analysisError}</p> : null}
              {analysis ? <div className="mt-3 rounded-[4px] border border-success/18 bg-surface/75 p-3"><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold uppercase tracking-[0.13em] text-success">Emploi du temps compris</span><span className="text-[10px] font-semibold text-muted">Confiance {Math.round(analysis.confidence * 100)}%</span></div><p className="mt-2 text-xs leading-5 text-muted">{analysis.summary}</p>{analysis.warnings?.length ? <p className="mt-2 text-[10px] leading-4 text-warn">À vérifier : {analysis.warnings.join(" · ")}</p> : null}</div> : null}
            </section>

            <label className="grid gap-2 text-sm font-semibold text-fg2">Emploi du temps reconnu / contraintes fixes
              <textarea name="contraintes" autoComplete="off" value={courseHours} onChange={(event) => setCourseHours(event.target.value)} rows={3} className={`${fieldClass} resize-none`} placeholder="Les cours analysés apparaissent ici et restent modifiables." />
            </label>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <label className="grid gap-2 text-sm font-semibold text-fg2">Style de travail
                <select value={workStyle} onChange={(event) => setWorkStyle(event.target.value)} className={fieldClass}>{workStyles.map((item) => <option key={item}>{item}</option>)}</select>
              </label>
              <label className="grid gap-2 text-sm font-semibold text-fg2">Disponibilités de travail
                <textarea id="ppg-freeHours" aria-invalid={fieldErrors.freeHours ? true : undefined} aria-describedby={fieldErrors.freeHours ? "ppg-freeHours-erreur" : undefined} name="disponibilites" autoComplete="off" value={freeHours} onChange={(event) => setFreeHours(event.target.value)} rows={2} className={`${fieldClass} resize-none`} placeholder="Indique les créneaux où tu peux réellement travailler" />
                {fieldErrors.freeHours ? <span id="ppg-freeHours-erreur" role="alert" className="text-xs font-medium text-warn">{fieldErrors.freeHours}</span> : null}
              </label>
            </div>

            <label className="grid gap-2 text-sm font-semibold text-fg2">Échéances prioritaires
              <textarea name="echeances" autoComplete="off" value={deadlines} onChange={(event) => setDeadlines(event.target.value)} rows={2} className={`${fieldClass} resize-none`} placeholder="Contrôles, devoirs, oraux, concours, dossiers ou autres échéances" />
            </label>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm font-semibold text-fg2"><span id="ppg-fatigue-label">Niveau de fatigue</span><span className="inline-flex items-center gap-1 rounded-full bg-line px-2.5 py-1 text-xs text-warn"><BatteryMedium className="h-3.5 w-3.5" /> {fatigue}/5</span></div>
              <div className="grid grid-cols-5 gap-2" role="group" aria-labelledby="ppg-fatigue-label">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" aria-pressed={fatigue === value} aria-label={`Fatigue ${value} sur 5`} onClick={() => setFatigue(value)} className={`min-h-10 rounded-[4px] border text-sm font-bold transition ${fatigue === value ? "border-warn/40 bg-surface text-warn shadow-sm" : "border-line bg-paper text-muted hover:border-line"}`}>{value}</button>)}</div>
              <div className="mt-1.5 flex justify-between text-[10px] text-muted"><span>Très en forme</span><span>Épuisé</span></div>
            </div>

            <label className="grid gap-2 text-sm font-semibold text-fg2">Objectif de la semaine
              <textarea id="ppg-goal" aria-invalid={fieldErrors.goal ? true : undefined} aria-describedby={fieldErrors.goal ? "ppg-goal-erreur" : undefined} name="objectif" autoComplete="off" value={goal} onChange={(event) => setGoal(event.target.value)} rows={3} className={`${fieldClass} resize-none`} placeholder="Ce que tu veux absolument avoir accompli d’ici la fin de la semaine" />
              {fieldErrors.goal ? <span id="ppg-goal-erreur" role="alert" className="text-xs font-medium text-warn">{fieldErrors.goal}</span> : null}
            </label>

            {fieldErrors.track ? <span id="ppg-track-erreur" role="alert" className="text-xs font-medium text-warn">{fieldErrors.track}</span> : null}
            {error ? <div role="alert" className="rounded-[4px] border border-warn/30 bg-surface p-3 text-xs leading-5 text-muted">{error}</div> : null}

            <button type="button" onClick={() => void generatePlan()} disabled={loading} aria-busy={loading} className="group inline-flex min-h-13 items-center justify-center gap-2 rounded-[4px] bg-accent px-5 py-3.5 text-sm font-bold text-on-accent shadow-[0_14px_30px_rgba(var(--c-info),.25)] transition motion-safe:hover:-translate-y-0.5 hover:bg-accent-strong disabled:cursor-not-allowed disabled:opacity-55">{loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 transition motion-safe:group-hover:rotate-12" />}{loading ? "Menta construit ta semaine…" : plan ? "Réoptimiser ma semaine" : "Générer mon planning IA"}</button>
          </div>
  );

  if (formOnly) return form;

  return (
    <div className="grid gap-6 xl:grid-cols-[0.78fr_1.22fr]">
      <aside className="h-fit xl:sticky xl:top-24">
        <div className="overflow-hidden rounded-[4px] border border-line/14 bg-surface/78 shadow-[0_20px_60px_rgba(var(--c-shade),.08)] backdrop-blur-2xl">
          <div className="bg-gradient-to-br from-paper via-surface to-surface p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-[4px] bg-accent text-on-accent shadow-[0_10px_26px_rgba(var(--c-info),.24)]"><CalendarClock className="h-5 w-5" /></span>
              <div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-info">Menta Planner</p><h2 className="display-serif text-2xl font-semibold text-fg2">Ta semaine, réellement personnalisée</h2></div>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">Ton cursus vient de ton compte. Ici, tu ajoutes seulement ce qui change cette semaine : emploi du temps, disponibilités, échéances, fatigue et objectif.</p>
          </div>

          {form}
        </div>
      </aside>

      <main className="min-w-0 space-y-5">
        {loading ? (
          <div className="overflow-hidden rounded-[4px] border border-line/15 bg-gradient-to-br from-paper via-surface to-surface p-7 shadow-[0_20px_60px_rgba(var(--c-shade),.08)]">
            <div className="flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-[4px] bg-accent text-on-accent"><Brain className="h-5 w-5 motion-safe:animate-pulse" /></span><div><p className="text-xs font-bold uppercase tracking-[0.17em] text-info">Analyse stratégique</p><h2 className="display-serif text-2xl font-semibold text-fg2">Menta arbitre tes priorités</h2></div></div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">{["Lecture de ton profil", "Priorisation de tes échéances", "Équilibrage charge / récupération"].map((label, index) => <div key={label} className="rounded-[4px] bg-surface/75 p-4 text-sm font-semibold text-muted shadow-sm"><span className="mb-2 block text-xs font-bold text-info">0{index + 1}</span>{label}</div>)}</div>
          </div>
        ) : plan ? (
          <div className="space-y-5">
            <section className="relative overflow-hidden rounded-[4px] border border-line/14 bg-gradient-to-br from-surface via-surface to-surface p-6 shadow-[0_20px_60px_rgba(var(--c-shade),.08)] sm:p-7">
              <div className="absolute right-[-80px] top-[-90px] h-64 w-64 rounded-full bg-success/12 blur-3xl" />
              <div className="relative flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-2xl"><div className="flex flex-wrap gap-2"><span className="inline-flex items-center gap-2 rounded-full bg-line px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.17em] text-muted shadow-sm"><Zap className="h-3.5 w-3.5" /> Stratégie Menta AI</span><span className="rounded-full bg-line px-3 py-1.5 text-[10px] font-bold text-muted shadow-sm">{profileType}{profileTrack ? ` · ${profileTrack}` : ""}</span></div><h2 className="mt-4 display-serif text-3xl font-semibold leading-tight text-fg2 sm:text-4xl">{plan.summary}</h2><p className="mt-3 text-sm leading-6 text-muted">{plan.strategy}</p></div>
                <div className="flex shrink-0 flex-wrap gap-2"><button type="button" onClick={() => void copyPlan()} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line/15 bg-surface/78 px-4 py-2 text-xs font-bold text-muted shadow-sm transition motion-safe:hover:-translate-y-0.5"><Clipboard className="h-3.5 w-3.5" /> {copied ? "Copié" : "Copier"}</button><button type="button" onClick={() => setCustomizing((value) => !value)} className={`inline-flex min-h-10 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-sm transition motion-safe:hover:-translate-y-0.5 ${customizing ? "bg-success text-fg" : "border border-fg/20 bg-surface/78 text-success"}`}><Pencil className="h-3.5 w-3.5" /> {customizing ? "Terminer" : "Personnaliser"}</button><button type="button" onClick={() => void generatePlan()} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-bold text-on-accent shadow-sm transition motion-safe:hover:-translate-y-0.5"><RefreshCw className="h-3.5 w-3.5" /> Rééquilibrer</button></div>
              </div>

              <div className="relative mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"><Metric icon={<TrendingUp className="h-4 w-4" />} label="Progression" value={`${progress}%`} note={`${completedWork}/${workBlocks.length} blocs`} /><Metric icon={<Clock3 className="h-4 w-4" />} label="Travail prévu" value={`${plan.weekly_hours} h`} note="hors cours" /><Metric icon={<BatteryMedium className="h-4 w-4" />} label="Charge" value={titleCase(plan.workload)} note={`fatigue ${fatigue}/5`} /><Metric icon={<Target className="h-4 w-4" />} label="Priorité absolue" value={plan.priority} note="à sécuriser d’abord" compact /></div>
            </section>

            {customizing ? <div className="rounded-[4px] border border-success/22 bg-surface px-4 py-3 text-xs leading-5 text-fg2"><strong>Mode personnalisation.</strong> Clique sur un jour pour modifier les blocs. Les changements restent liés à ton compte.</div> : null}

            <section className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
              <div className="rounded-[4px] border border-success/22 bg-surface p-5 shadow-[0_14px_40px_rgba(var(--c-shade),.05)]"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-success"><CheckCircle2 className="h-4 w-4" /> Aujourd’hui · {today}</div>{nextTask ? <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-semibold text-muted">Prochain bloc recommandé</p><h3 className="mt-1 display-serif text-2xl font-semibold text-fg2">{nextTask.label}</h3><p className="mt-2 text-sm text-muted">{nextTask.time} · {nextTask.duration} min{nextTask.subject ? ` · ${nextTask.subject}` : ""}</p></div><Link href="/focus" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-[4px] bg-success px-4 py-2.5 text-sm font-bold text-fg shadow-sm transition motion-safe:hover:-translate-y-0.5"><Zap className="h-4 w-4" /> Commencer en Focus</Link></div> : <p className="mt-4 text-sm leading-6 text-muted">Aucun bloc de travail restant pour aujourd’hui.</p>}</div>
              <div className="rounded-[4px] border border-sun/32 bg-surface p-5 shadow-[0_14px_40px_rgba(var(--c-shade),.04)]"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.17em] text-sun"><Sparkles className="h-4 w-4" /> Coaching</div><div className="mt-3 space-y-2">{plan.coaching.map((item) => <p key={item} className="text-xs leading-5 text-fg2">• {item}</p>)}</div></div>
            </section>

            <CalendarWeek days={plan.days} completedIds={completedIds} onToggle={toggleBlock} today={today} editable={customizing} onDaysChange={updateDays} />
          </div>
        ) : (
          <div className="rounded-[4px] border border-line/12 bg-surface/70 p-8 text-center shadow-[0_18px_50px_rgba(var(--c-shade),.06)]">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-[4px] bg-paper text-info"><Brain className="h-6 w-6" /></span>
            <h2 className="mt-4 display-serif text-2xl font-semibold text-fg2">Menta connaît déjà ton cursus.</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">Renseigne seulement ta semaine réelle. Le planning sera construit à partir de ton profil académique, de tes matières, de tes échéances et de ta bibliothèque Menta.</p>
          </div>
        )}
      </main>
    </div>
  );
}

function SourceButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return <button type="button" onClick={onClick} aria-pressed={active} className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[4px] border px-2 py-2 text-[11px] font-bold transition ${active ? "border-fg/35 bg-surface text-success shadow-sm" : "border-line bg-surface/45 text-muted hover:bg-surface"}`}>{icon}{label}</button>;
}

function Metric({ icon, label, value, note, compact = false }: { icon: React.ReactNode; label: string; value: string; note: string; compact?: boolean }) {
  return <div className="rounded-[4px] border border-fg/10 bg-surface/72 p-4 shadow-sm"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-muted">{icon}{label}</div><p className={`mt-2 font-bold text-fg2 ${compact ? "text-sm leading-5" : "text-2xl"}`}>{value}</p><p className="mt-1 text-[10px] text-muted">{note}</p></div>;
}
