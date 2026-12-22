"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { readParam, writeParam } from "@/lib/urlState";
import { quizProgressKey } from "@/lib/accountStorage";
import { Brain, Check, Folder, Heart, Search, Sparkles, Trash2, X } from "lucide-react";
import { deleteSheet } from "@/lib/sheets/deleteSheet";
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

  const key = quizProgressKey(sheet.id, quiz.map((question) => question.id));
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
  const [loaded, setLoaded] = useState(false);

  /* filtres repris de l'URL (?matiere=…&filtre=…&dossier=…&q=…) */
  useEffect(() => {
    const subject = readParam("matiere");
    const filter = readParam("filtre");
    const folder = readParam("dossier");
    const q = readParam("q");
    if (subject) setActiveSubject(subject);
    if (filter === "favorites" || filter === "learning" || filter === "mastered") setSmartFilter(filter);
    if (folder) setActiveFolder(folder);
    if (q) setQuery(q);
  }, []);
  const [generated, setGenerated] = useState<GeneratedSheet[]>([]);
  const [editingSheetId, setEditingSheetId] = useState<string | null>(null);
  const [folderDraft, setFolderDraft] = useState("");
  const [chapterDraft, setChapterDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState("");

  async function loadGenerated() {
    const supabase = createClient();
    const { data } = await supabase
      .from("study_sheets")
      .select("id, title, subject, source_type, source_label, created_at, chapter, folder, favorite, mastery, content")
      .order("favorite", { ascending: false })
      .order("last_opened_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false })
      .limit(100);

    setLoaded(true);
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

  async function removeSheet(sheet: GeneratedSheet) {
    setSaving(true);
    setDeleteError("");
    const ok = await deleteSheet(sheet.id);
    setSaving(false);
    if (!ok) { setDeleteError("Suppression impossible. Réessaie dans un instant."); return; }
    setGenerated((previous) => previous.filter((item) => item.id !== sheet.id));
    setEditingSheetId(null);
    setConfirmDeleteId(null);
  }

  const masteryWord = (value: number) => (value >= 80 ? "maîtrisée" : value > 0 ? "en cours" : "pas commencée");

  return (
    <section aria-labelledby="bibliotheque" className="lib">
      <div className="today-section-head">
        <h2 id="bibliotheque" className="today-h2">Tes fiches</h2>
        {generated.length ? (
          <p className="text-sm text-muted">
            {stats.total} fiche{stats.total > 1 ? "s" : ""}, maîtrise moyenne {stats.average} %, {stats.mastered} maîtrisée{stats.mastered > 1 ? "s" : ""}
          </p>
        ) : null}
      </div>

      {generated.length > 0 ? (
        <div className="lib-toolbar">
          <label className="lib-search">
            <Search className="h-4 w-4 text-muted" />
            <span className="sr-only">Rechercher une fiche</span>
            <input
              type="search"
              name="recherche-fiches"
              autoComplete="off"
              value={query}
              onChange={(event) => { setQuery(event.target.value); writeParam("q", event.target.value.trim() || null); }}
              placeholder="Titre, chapitre, matière"
              className="bg-transparent"
            />
          </label>
          <div className="adapt-seg lib-seg" role="group" aria-label="Filtrer par état">
            {([["all", "Toutes"], ["learning", "À maîtriser"], ["mastered", "Maîtrisées"], ["favorites", "Favoris"]] as const).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={smartFilter === value} onClick={() => { setSmartFilter(value); writeParam("filtre", value === "all" ? null : value); }}>{label}</button>
            ))}
          </div>
          <label className="lib-select">
            <span className="sr-only">Matière</span>
            <select value={activeSubject} onChange={(event) => { setActiveSubject(event.target.value); writeParam("matiere", event.target.value === "Toutes" ? null : event.target.value); }}>
              {subjectOptions.map((subject) => <option key={subject} value={subject}>{subject === "Toutes" ? "Toutes les matières" : subject}</option>)}
            </select>
          </label>
          {folders.length > 2 ? (
            <label className="lib-select">
              <span className="sr-only">Dossier</span>
              <select value={activeFolder} onChange={(event) => { setActiveFolder(event.target.value); writeParam("dossier", event.target.value === "Tous les dossiers" ? null : event.target.value); }}>
                {folders.map((folder) => <option key={folder} value={folder}>{folder}</option>)}
              </select>
            </label>
          ) : null}
        </div>
      ) : null}

      {!loaded ? (
        <div className="grid gap-2 pt-2" aria-busy="true"><span className="sk h-12 w-full" /><span className="sk h-12 w-full" /><span className="sk h-12 w-2/3" /></div>
      ) : generated.length > 0 ? (
        visibleGenerated.length > 0 ? (
          <ul className="lib-list">
            {visibleGenerated.map((sheet) => (
              <li key={sheet.id} className="lib-row">
                <button
                  type="button"
                  aria-label={sheet.favorite ? `Retirer « ${sheet.title} » des favoris` : `Ajouter « ${sheet.title} » aux favoris`}
                  aria-pressed={sheet.favorite}
                  onClick={() => void toggleFavorite(sheet)}
                  className={cn("lib-fav", sheet.favorite && "is-on")}
                >
                  <Heart className={cn("h-4 w-4", sheet.favorite && "fill-current")} />
                </button>
                <Link href={`/fiches/${sheet.id}`} className="lib-title">
                  <span>{sheet.title}</span>
                  <small>
                    {sheet.subject}
                    {sheet.chapter ? `, ${sheet.chapter}` : ""}
                    {sheet.folder && sheet.folder !== "Sans dossier" ? `, dossier ${sheet.folder}` : ""}
                    {sourceLabels[sheet.source_type] ? `, depuis ${sourceLabels[sheet.source_type].toLowerCase() === "url" ? "un lien" : sourceLabels[sheet.source_type].toLowerCase() === "photo" ? "une photo" : sourceLabels[sheet.source_type].toLowerCase() === "pdf" ? "un PDF" : "un texte"}` : ""}
                  </small>
                </Link>
                <span className="lib-mastery" title={`Maîtrise : ${masteryWord(sheet.mastery)}`}>
                  <span className="today-meter" aria-hidden="true"><span style={{ width: `${sheet.mastery}%`, background: sheet.mastery >= 80 ? "rgb(var(--c-accent))" : undefined }} /></span>
                  <span data-num>{sheet.mastery} %</span>
                  <span className="sr-only">de maîtrise, {masteryWord(sheet.mastery)}</span>
                </span>
                <span className="lib-actions">
                  <Link href={`/fiches/${sheet.id}`} className="btn btn-ghost lib-btn"><Brain className="h-4 w-4" />Réviser</Link>
                  <button type="button" onClick={() => (editingSheetId === sheet.id ? setEditingSheetId(null) : startOrganizing(sheet))} aria-expanded={editingSheetId === sheet.id} aria-label={`Classer « ${sheet.title} »`} className="lib-more"><Folder className="h-4 w-4" /></button>
                </span>
                {editingSheetId === sheet.id ? (
                  <form className="lib-organize" onSubmit={(event) => { event.preventDefault(); void saveOrganization(sheet); }}>
                    <label>
                      <span>Dossier</span>
                      <input name="dossier" autoComplete="off" value={folderDraft} onChange={(event) => setFolderDraft(event.target.value)} placeholder="Ex. Khôlles de physique" className="today-input" />
                    </label>
                    <label>
                      <span>Chapitre</span>
                      <input name="chapitre" autoComplete="off" value={chapterDraft} onChange={(event) => setChapterDraft(event.target.value)} placeholder="Ex. Oscillateurs" className="today-input" />
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" disabled={saving} className="btn btn-primary"><Check className="h-4 w-4" />{saving ? "Enregistrement…" : "Enregistrer"}</button>
                      <button type="button" onClick={() => { setEditingSheetId(null); setConfirmDeleteId(null); }} className="btn btn-ghost"><X className="h-4 w-4" />Annuler</button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                      {confirmDeleteId === sheet.id ? (
                        <>
                          <span className="text-sm text-muted">Supprimer définitivement la fiche et le cours importé ?</span>
                          <button type="button" disabled={saving} onClick={() => void removeSheet(sheet)} className="btn btn-ghost text-warn"><Trash2 className="h-4 w-4" />Oui, supprimer</button>
                          <button type="button" onClick={() => setConfirmDeleteId(null)} className="btn btn-ghost">Garder</button>
                        </>
                      ) : (
                        <button type="button" onClick={() => setConfirmDeleteId(sheet.id)} className="btn btn-ghost"><Trash2 className="h-4 w-4" />Supprimer la fiche</button>
                      )}
                      {deleteError ? <span role="alert" className="text-sm text-warn">{deleteError}</span> : null}
                    </div>
                  </form>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="review-empty">Aucune fiche ne correspond à ces filtres. <button type="button" className="today-link" onClick={() => { setQuery(""); setSmartFilter("all"); setActiveSubject("Toutes"); setActiveFolder("Tous les dossiers"); writeParam("q", null); writeParam("filtre", null); writeParam("matiere", null); writeParam("dossier", null); }}>Tout afficher</button></p>
        )
      ) : (
        <div className="today-now">
          <p className="today-now-kicker">Ta bibliothèque est vide</p>
          <h3 className="today-now-title">Transforme ton premier cours en fiche.</h3>
          <p className="today-now-text">Une photo de tes notes, un PDF, un texte ou un lien : Menta en tire une fiche claire et un quiz de rappel actif, puis la range ici par matière.</p>
          <div className="today-now-actions">
            <Link href="/fiches/creer" className="btn btn-primary"><Sparkles className="h-4 w-4" />Créer ma première fiche</Link>
            <Link href="/fiches/mal" className="today-link ml-1">Voir une fiche d’exemple</Link>
          </div>
        </div>
      )}

      {showEvilDemo && generated.length > 0 ? (
        <p className="mt-6 text-sm text-muted">
          Besoin d’un modèle ? <Link href="/fiches/mal" className="today-link">Ouvre la fiche d’exemple sur le mal en philosophie</Link>, avec son quiz.
        </p>
      ) : null}
    </section>
  );
}
