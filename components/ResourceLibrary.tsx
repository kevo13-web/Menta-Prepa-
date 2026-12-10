"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Archive,
  BookOpenCheck,
  Brain,
  Check,
  FileCheck2,
  Folder,
  FolderOpen,
  Heart,
  Search,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

type GeneratedSheet = {
  id: string;
  title: string;
  subject: string;
  source_type: string;
  source_label: string | null;
  created_at: string;
  chapter: string | null;
  folder: string;
  favorite: boolean;
  mastery: number;
  content: {
    quiz?: Array<{ id: string }>;
  } | null;
};

type SmartFilter = "all" | "favorites" | "learning" | "mastered";

const sourceLabels: Record<string, string> = {
  photo: "Photo",
  pdf: "PDF",
  text: "Texte",
  url: "URL",
};

function localMastery(sheet: GeneratedSheet) {
  const quiz = sheet.content?.quiz;
  if (!quiz?.length || typeof window === "undefined") return sheet.mastery || 0;

  const key = `menta-active-recall-v1:${quiz.map((question) => question.id).join("|")}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return sheet.mastery || 0;
    const saved = JSON.parse(raw) as { mastered?: number[]; finished?: boolean };
    if (saved.finished) return 100;
    const mastered = Array.isArray(saved.mastered) ? saved.mastered.length : 0;
    return Math.max(sheet.mastery || 0, Math.round((mastered / quiz.length) * 100));
  } catch {
    return sheet.mastery || 0;
  }
}

export function ResourceLibrary() {
  const [activeSubject, setActiveSubject] = useState("Toutes");
  const [smartFilter, setSmartFilter] = useState<SmartFilter>("all");
  const [activeFolder, setActiveFolder] = useState("Tous les dossiers");
  const [query, setQuery] = useState("");
  const [generated, setGenerated] = useState<GeneratedSheet[]>([]);
  const [editingSheetId, setEditingSheetId] = useState<string | null>(null);
  const [folderDraft, setFolderDraft] = useState("");
  const [chapterDraft, setChapterDraft] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadGenerated() {
    const supabase = createClient();
    const { data } = await supabase
      .from("study_sheets")
      .select("id, title, subject, source_type, source_label, created_at, chapter, folder, favorite, mastery, content")
      .order("favorite", { ascending: false })
      .order("last_opened_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(100);

    if (!data) return;

    const hydrated = (data as GeneratedSheet[]).map((sheet) => ({
      ...sheet,
      folder: sheet.folder || "Sans dossier",
      mastery: localMastery(sheet),
    }));
    setGenerated(hydrated);

    const changed = hydrated.filter((sheet, index) => sheet.mastery !== (data[index] as GeneratedSheet).mastery);
    await Promise.all(
      changed.map((sheet) =>
        supabase.from("study_sheets").update({ mastery: sheet.mastery }).eq("id", sheet.id),
      ),
    );
  }

  useEffect(() => {
    void loadGenerated();
    const onFocus = () => void loadGenerated();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  const subjectOptions = useMemo(() => {
    const values = new Set<string>();
    generated.forEach((sheet) => values.add(sheet.subject));
    values.add("Philosophie");
    return ["Toutes", ...Array.from(values).sort((a, b) => a.localeCompare(b, "fr"))];
  }, [generated]);

  const folders = useMemo(
    () => ["Tous les dossiers", ...Array.from(new Set(generated.map((sheet) => sheet.folder || "Sans dossier"))).sort((a, b) => a.localeCompare(b, "fr"))],
    [generated],
  );

  const stats = useMemo(() => {
    const total = generated.length;
    const favorites = generated.filter((sheet) => sheet.favorite).length;
    const mastered = generated.filter((sheet) => sheet.mastery >= 80).length;
    const average = total ? Math.round(generated.reduce((sum, sheet) => sum + sheet.mastery, 0) / total) : 0;
    return { total, favorites, mastered, average };
  }, [generated]);

  const visibleGenerated = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return generated.filter((sheet) => {
      const matchesSubject = activeSubject === "Toutes" || sheet.subject === activeSubject;
      const matchesFolder = activeFolder === "Tous les dossiers" || sheet.folder === activeFolder;
      const matchesSmart =
        smartFilter === "all" ||
        (smartFilter === "favorites" && sheet.favorite) ||
        (smartFilter === "learning" && sheet.mastery < 80) ||
        (smartFilter === "mastered" && sheet.mastery >= 80);
      const haystack = `${sheet.title} ${sheet.subject} ${sheet.chapter || ""} ${sheet.folder || ""} ${sheet.source_label || ""}`.toLowerCase();
      return matchesSubject && matchesFolder && matchesSmart && haystack.includes(normalized);
    });
  }, [generated, activeSubject, activeFolder, smartFilter, query]);

  const showEvilDemo = useMemo(() => {
    const subjectMatches = activeSubject === "Toutes" || activeSubject === "Philosophie";
    const haystack = "le mal philosophie privation positivité liberté augustin kant schelling arendt fiche conceptuelle doctorat quiz rappel actif";
    return smartFilter === "all" && activeFolder === "Tous les dossiers" && subjectMatches && haystack.includes(query.toLowerCase().trim());
  }, [activeSubject, activeFolder, smartFilter, query]);

  async function toggleFavorite(sheet: GeneratedSheet) {
    const next = !sheet.favorite;
    setGenerated((previous) => previous.map((item) => item.id === sheet.id ? { ...item, favorite: next } : item));
    const supabase = createClient();
    const { error } = await supabase.from("study_sheets").update({ favorite: next }).eq("id", sheet.id);
    if (error) {
      setGenerated((previous) => previous.map((item) => item.id === sheet.id ? { ...item, favorite: sheet.favorite } : item));
    }
  }

  function startOrganizing(sheet: GeneratedSheet) {
    setEditingSheetId(sheet.id);
    setFolderDraft(sheet.folder || "Sans dossier");
    setChapterDraft(sheet.chapter || "");
  }

  async function saveOrganization(sheet: GeneratedSheet) {
    setSaving(true);
    const folder = folderDraft.trim() || "Sans dossier";
    const chapter = chapterDraft.trim() || null;
    const supabase = createClient();
    const { error } = await supabase
      .from("study_sheets")
      .update({ folder, chapter })
      .eq("id", sheet.id);
    setSaving(false);
    if (!error) {
      setGenerated((previous) => previous.map((item) => item.id === sheet.id ? { ...item, folder, chapter } : item));
      setEditingSheetId(null);
    }
  }

  return (
    <div>
      {generated.length > 0 ? (
        <div className="mb-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={<BookOpenCheck className="h-5 w-5" />} label="Mes fiches" value={stats.total} tone="blue" />
          <StatCard icon={<Heart className="h-5 w-5" />} label="Favoris" value={stats.favorites} tone="coral" />
          <StatCard icon={<Target className="h-5 w-5" />} label="Maîtrisées" value={stats.mastered} tone="mint" />
          <StatCard icon={<Brain className="h-5 w-5" />} label="Maîtrise moyenne" value={`${stats.average}%`} tone="sun" />
        </div>
      ) : null}

      <div className="rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF]/72 p-4 shadow-[0_14px_42px_rgba(40, 34, 24, .06)] backdrop-blur-xl sm:p-5">
        <div className="grid gap-4 xl:grid-cols-[1fr_auto] xl:items-center">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {subjectOptions.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => setActiveSubject(subject)}
                className={cn(
                  "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                  activeSubject === subject
                    ? "border-[#E4DED2]/30 bg-[#FBFAF8] text-[#5E594F] shadow-sm"
                    : "border-[#E4DED2] bg-[#FAF8F6] text-[#5A554B] hover:border-[#E4DED2] hover:text-[#48443C]",
                )}
              >
                {subject}
              </button>
            ))}
          </div>

          <label className="flex min-h-11 items-center gap-2 rounded-[4px] border border-[#E4DED2] bg-[#FAF8F6] px-3 text-sm text-muted focus-within:border-[#E4DED2] focus-within:ring-4 focus-within:ring-[#E4DED2]/8">
            <Search className="h-4 w-4 text-[#3150C2]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Titre, chapitre, matière…"
              className="w-full bg-transparent text-frost outline-none placeholder:text-[#696357] xl:w-64"
            />
          </label>
        </div>

        {generated.length > 0 ? (
          <div className="mt-4 flex flex-col gap-3 border-t border-[#E4DED2]/8 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex gap-2 overflow-x-auto pb-1">
              <SmartButton active={smartFilter === "all"} onClick={() => setSmartFilter("all")} icon={<SlidersHorizontal className="h-3.5 w-3.5" />}>Toutes</SmartButton>
              <SmartButton active={smartFilter === "favorites"} onClick={() => setSmartFilter("favorites")} icon={<Heart className="h-3.5 w-3.5" />}>Favoris</SmartButton>
              <SmartButton active={smartFilter === "learning"} onClick={() => setSmartFilter("learning")} icon={<Brain className="h-3.5 w-3.5" />}>À maîtriser</SmartButton>
              <SmartButton active={smartFilter === "mastered"} onClick={() => setSmartFilter("mastered")} icon={<Check className="h-3.5 w-3.5" />}>Maîtrisées</SmartButton>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <FolderOpen className="h-4 w-4 shrink-0 text-[#585349]" />
              {folders.map((folder) => (
                <button
                  key={folder}
                  type="button"
                  onClick={() => setActiveFolder(folder)}
                  className={`shrink-0 rounded-[4px] px-3 py-1.5 text-xs font-semibold transition ${activeFolder === folder ? "bg-[#FBFAF8] text-[#19755C]" : "text-[#5D584E] hover:bg-[#FBFAF8]"}`}
                >
                  {folder}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {generated.length > 0 ? (
        <section className="mt-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#676156]"><Sparkles className="h-4 w-4" /> Ma bibliothèque personnelle</div>
              <p className="mt-1 text-sm text-[#605B50]">{visibleGenerated.length} fiche{visibleGenerated.length > 1 ? "s" : ""} dans cette vue</p>
            </div>
            <Link href="/fiches/creer" className="hidden min-h-10 items-center gap-2 rounded-full bg-[#1F6B56] px-4 py-2 text-sm font-semibold text-ink shadow-sm sm:inline-flex">
              <Sparkles className="h-4 w-4" /> Nouvelle fiche
            </Link>
          </div>

          {visibleGenerated.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleGenerated.map((sheet, index) => {
                const tones = [
                  "from-[#FAF8F6] via-[#FFFFFF] to-[#F9F8F5]",
                  "from-[#FBFAF8] via-[#FFFFFF] to-[#F9F7F4]",
                  "from-[#FBFAF8] via-[#FFFFFF] to-[#F9F8F5]",
                  "from-[#FBFAF9] via-[#FFFFFF] to-[#F9F8F5]",
                ];
                return (
                  <article key={sheet.id} className={`relative overflow-hidden rounded-[4px] border border-[#E4DED2]/12 bg-gradient-to-br ${tones[index % tones.length]} p-5 shadow-[0_16px_44px_rgba(40, 34, 24, .075)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_56px_rgba(40, 34, 24, .12)]`}>
                    <div className="absolute right-[-45px] top-[-45px] h-36 w-36 rounded-full bg-[#FFFFFF]/55 blur-2xl" />
                    <div className="relative">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="grid h-11 w-11 place-items-center rounded-[4px] bg-[#1F6B56] text-ink shadow-[0_8px_22px_rgba(49, 80, 194, .22)]"><Sparkles className="h-5 w-5" /></span>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#676156]">{sheet.subject}</p>
                            <p className="mt-0.5 text-[11px] text-[#655F54]">{sourceLabels[sheet.source_type] || sheet.source_type}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={sheet.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                          onClick={() => void toggleFavorite(sheet)}
                          className={`grid h-10 w-10 place-items-center rounded-full border bg-[#FFFFFF]/80 shadow-sm transition hover:scale-105 ${sheet.favorite ? "border-[#B9512C]/35 text-[#CF5D34]" : "border-frost text-[#625C52] hover:text-[#CF5D34]"}`}
                        >
                          <Heart className={`h-4.5 w-4.5 ${sheet.favorite ? "fill-current" : ""}`} />
                        </button>
                      </div>

                      <h3 className="mt-5 display-serif text-[1.45rem] font-semibold leading-snug text-[#38352F]">{sheet.title}</h3>

                      <div className="mt-4 flex min-h-7 flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF]/75 px-2.5 py-1 text-[10px] font-semibold text-[#58544A]"><Folder className="h-3 w-3 text-[#585349]" /> {sheet.folder || "Sans dossier"}</span>
                        {sheet.chapter ? <span className="rounded-full bg-[#FFFFFF]/75 px-2.5 py-1 text-[10px] font-semibold text-[#58544A]">Chapitre · {sheet.chapter}</span> : null}
                      </div>

                      <div className="mt-5 rounded-[4px] bg-[#FFFFFF]/62 p-3.5">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-[#5B564C]">
                          <span>Maîtrise</span>
                          <span className={sheet.mastery >= 80 ? "text-[#19755C]" : sheet.mastery >= 40 ? "text-[#AB7D13]" : "text-[#3150C2]"}>{sheet.mastery}%</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#FCFBF9]">
                          <div className="h-full rounded-full bg-gradient-to-r from-[#9FC9B9] via-[#4E9A82] to-[#1F6B56] transition-all duration-700" style={{ width: `${sheet.mastery}%` }} />
                        </div>
                        <p className="mt-2 text-[10px] font-medium text-[#676256]">{sheet.mastery >= 80 ? "Solide — continue à entretenir" : sheet.mastery > 0 ? "En cours de maîtrise" : "Quiz pas encore commencé"}</p>
                      </div>

                      {editingSheetId === sheet.id ? (
                        <div className="mt-4 rounded-[4px] border border-[#E4DED2]/12 bg-[#FFFFFF]/85 p-4 shadow-sm">
                          <div className="flex items-center justify-between gap-3">
                            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#676156]">Classer la fiche</p>
                            <button type="button" onClick={() => setEditingSheetId(null)} className="text-[#676156]"><X className="h-4 w-4" /></button>
                          </div>
                          <label className="mt-3 block text-[11px] font-semibold text-[#5A554B]">Dossier</label>
                          <input value={folderDraft} onChange={(event) => setFolderDraft(event.target.value)} placeholder="Ex. Philosophie ENS" className="mt-1.5 min-h-10 w-full rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF] px-3 text-sm text-[#3D3933] outline-none focus:border-[#E4DED2]/45" />
                          <label className="mt-3 block text-[11px] font-semibold text-[#5A554B]">Chapitre</label>
                          <input value={chapterDraft} onChange={(event) => setChapterDraft(event.target.value)} placeholder="Ex. Le mal — théodicée" className="mt-1.5 min-h-10 w-full rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF] px-3 text-sm text-[#3D3933] outline-none focus:border-[#E4DED2]/45" />
                          <button type="button" disabled={saving} onClick={() => void saveOrganization(sheet)} className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[4px] bg-[#219B7A] px-3 text-sm font-semibold text-frost disabled:opacity-50"><Check className="h-4 w-4" /> {saving ? "Enregistrement…" : "Enregistrer"}</button>
                        </div>
                      ) : null}

                      <div className="mt-5 flex items-center gap-2">
                        <Link href={`/fiches/${sheet.id}`} className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#1F6B56] px-4 py-2 text-sm font-semibold text-[#F8F7F4] shadow-sm transition hover:bg-[#1A5B49]"><Brain className="h-4 w-4" /> Lire & se tester</Link>
                        <button type="button" onClick={() => startOrganizing(sheet)} className="inline-flex min-h-10 items-center justify-center rounded-[4px] border border-[#E4DED2] bg-[#FFFFFF]/80 px-3 text-xs font-semibold text-[#585349] transition hover:border-[#E4DED2] hover:text-[#676156]">Classer</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[4px] border border-dashed border-[#E4DED2]/20 bg-[#F8F7F4] p-8 text-center">
              <Brain className="mx-auto h-7 w-7 text-[#2F4CB9]" />
              <h3 className="mt-3 font-semibold text-[#3D3933]">Aucune fiche dans cette vue</h3>
              <p className="mt-1 text-sm text-[#605B50]">Change les filtres ou crée une nouvelle fiche.</p>
            </div>
          )}
        </section>
      ) : (
        <div className="mt-8 rounded-[4px] border border-dashed border-[#E4DED2]/18 bg-gradient-to-br from-[#FAF8F6] to-[#FBFAF9] p-8 text-center sm:p-10">
          <Sparkles className="mx-auto h-7 w-7 text-[#3150C2]" />
          <h3 className="mt-3 display-serif text-2xl font-semibold text-[#38352F]">Ta bibliothèque personnelle commence ici.</h3>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[#5D584E]">Crée une première fiche depuis une photo, un PDF, un texte ou une URL. Elle sera automatiquement classée dans ta bibliothèque.</p>
          <Link href="/fiches/creer" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-[4px] bg-[#1F6B56] px-5 py-2.5 text-sm font-semibold text-ink"><Sparkles className="h-4 w-4" /> Créer ma première fiche</Link>
        </div>
      )}

      {showEvilDemo ? (
        <section className="mt-12">
          <div className="mb-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#635D52]">Exemple Menta</p>
            <h2 className="mt-1 display-serif text-2xl font-semibold text-[#3B3832]">Découvre une fiche complète avant de créer la tienne</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {showEvilDemo ? (
              <article className="group rounded-[4px] border border-[#E4DED2]/18 bg-gradient-to-br from-[#FAF8F6] via-[#FFFFFF] to-[#FBFAF9] p-5 shadow-[0_14px_38px_rgba(40, 34, 24, .06)] transition hover:-translate-y-1">
                <div className="flex items-start justify-between gap-4"><span className="grid h-11 w-11 place-items-center rounded-[4px] bg-[#1F6B56] text-ink"><Brain className="h-5 w-5" /></span><span className="rounded-full bg-[#FFFFFF]/85 px-3 py-1 text-xs font-semibold text-[#676156]">Exemple</span></div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#3150C2]">Fiche conceptuelle · Quiz actif</p>
                <h3 className="mt-3 font-serif text-xl font-semibold text-frost">Le mal : privation, positivité, liberté et scandale de la raison</h3>
                <p className="mt-4 text-sm text-muted">Philosophie · fiche d’exemple</p>
                <Link href="/fiches/mal" className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-full bg-[#1F6B56] px-4 py-2 text-sm font-semibold text-ink"><Brain className="h-4 w-4" /> Lire & se tester</Link>
              </article>
            ) : null}

          </div>
        </section>
      ) : null}
    </div>
  );
}

function SmartButton({ active, onClick, icon, children }: { active: boolean; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`inline-flex shrink-0 items-center gap-1.5 rounded-[4px] px-3 py-1.5 text-xs font-semibold transition ${active ? "bg-[#FCFBF9] text-frost shadow-sm" : "bg-[#FAF8F6] text-[#5C574C] hover:bg-[#FBFAF8]"}`}>
      {icon}{children}
    </button>
  );
}

function StatCard({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number | string; tone: "blue" | "mint" | "coral" | "sun" }) {
  const tones = {
    blue: "border-[#E4DED2]/14 bg-[#FAF8F6] text-[#676156]",
    mint: "border-[#1C8468]/18 bg-[#FBFAF9] text-[#19755C]",
    coral: "border-[#C2552E]/18 bg-[#FBFAF8] text-[#CF5C33]",
    sun: "border-[#A87B13]/28 bg-[#FBFAF8] text-[#AB7E14]",
  };
  return (
    <div className={`rounded-[4px] border p-4 ${tones[tone]}`}>
      <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-[4px] bg-[#FFFFFF]/75 shadow-sm">{icon}</span><div><p className="text-2xl font-bold leading-none text-[#3B3731]">{value}</p><p className="mt-1 text-xs font-semibold">{label}</p></div></div>
    </div>
  );
}
