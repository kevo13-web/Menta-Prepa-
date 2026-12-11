"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUp, BookOpen, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";

type Mode = "mentor" | "method" | "oral" | "exam" | "organization";
type CoachSource = { id: string; title: string; organization: string; url: string; kind: "evidence" | "directory"; year?: number };
type CoachAction = { label: string; detail: string; kind: "focus" | "planning" | "fiches" | "revisions" | "none" };
type MemorySaved = { remembered: { kind: string; content: string }[]; resolved: number; cards: { notion: string; due_on: string }[] };
type CoachMessage = { id: string; role: "user" | "assistant"; content: string; sources?: CoachSource[]; actions?: CoachAction[]; created_at?: string; uncertainty?: string; follow_up?: string; memory?: MemorySaved | null };
type CoachSession = { id: string; title: string; mode: Mode; use_academic_context: boolean; updated_at: string };
type CoachProfile = { study_type?: string | null; study_track?: string | null; school_level?: string | null; specialties?: string[] | null; study_options?: string[] | null };
type CoachQuota = { used: number; limit: number; month?: string };
type CoachData = { profile: CoachProfile | null; sessions: CoachSession[]; messages: CoachMessage[]; sources: CoachSource[]; quota: CoachQuota };

const modes: { id: Mode; label: string; description: string }[] = [
  { id: "mentor", label: "Mentor", description: "Conseils et stratégie personnelle" },
  { id: "method", label: "Méthode", description: "Comprendre un point, rédiger, progresser" },
  { id: "oral", label: "Khôlle et oral", description: "Simulation, questions et relances" },
  { id: "exam", label: "Concours", description: "Préparation adaptée aux épreuves" },
  { id: "organization", label: "Organisation", description: "Priorités et travail réalisable" },
];
const suggestions = [
  { mode: "method" as Mode, text: "Je bloque sur un exercice. Guide-moi par indices, sans me donner la solution." },
  { mode: "oral" as Mode, text: "Fais-moi passer une khôlle sur mon dernier chapitre." },
  { mode: "organization" as Mode, text: "J’ai un DS samedi et une khôlle mardi : aide-moi à organiser ma soirée." },
  { mode: "mentor" as Mode, text: "Je n’arrive pas à me mettre au travail ce soir." },
];
const errors: Record<string, string> = {
  AUTH_REQUIRED: "Connecte-toi pour utiliser ton coach.",
  CURRICULUM_REQUIRED: "Complète ton cursus dans Mon compte pour personnaliser le coaching.",
  COACHING_QUOTA_REACHED: "Ton quota mensuel de coaching est atteint. Tu peux retrouver tes échanges et tes sources.",
  COACHING_BUSY: "Une autre réponse est en cours. Réessaie dans un instant.",
  COACHING_NOT_CONFIGURED: "Le coaching n'est pas encore configuré sur ce déploiement.",
  QUOTA_UNAVAILABLE: "Le compteur de coaching est momentanément indisponible.",
  SESSION_NOT_FOUND: "Cette conversation n'est plus disponible sur ton compte.",
  AI_UNAVAILABLE: "L'IA est momentanément indisponible. Ton message n'a pas été décompté ; tu peux réessayer.",
};
const actionHrefs: Record<string, string> = { focus: "/focus", planning: "/planning", fiches: "/fiches", revisions: "/fiches#revisions" };

async function readResponse(response: Response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(errors[data.error] || "Une erreur est survenue. Réessaie dans un instant.");
  return data;
}

export function CoachChat() {
  const [data, setData] = useState<CoachData | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [mode, setMode] = useState<Mode>("mentor");
  const [useAcademicContext, setUseAcademicContext] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showSources, setShowSources] = useState(false);
  const requestRef = useRef(0);
  const messagesEnd = useRef<HTMLDivElement>(null);

  const load = useCallback(async (id: string | null = null, includeMessages = true) => {
    const request = ++requestRef.current;
    const url = `/api/coaching${id ? `?sessionId=${encodeURIComponent(id)}` : ""}`;
    const next = await readResponse(await fetch(url, { cache: "no-store" })) as CoachData;
    if (request !== requestRef.current) return;
    setData(next);
    if (includeMessages) setMessages(next.messages || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load().catch((err) => { setError(err.message); setLoading(false); });
    return () => { requestRef.current++; };
  }, [load]);

  /* Fait défiler la zone de conversation seulement (pas toute la page),
     et pas au premier affichage : sinon la page sautait jusqu'au chat. */
  const messagesBox = useRef<HTMLDivElement>(null);
  const didMount = useRef(false);
  useEffect(() => {
    if (!didMount.current) { didMount.current = true; return; }
    const box = messagesBox.current;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [messages.length, busy]);

  async function openSession(session: CoachSession) {
    if (busy) return;
    setLoading(true);
    setError("");
    setSessionId(session.id);
    setMode(session.mode);
    setUseAcademicContext(session.use_academic_context);
    try { await load(session.id); } catch (err) { setError(err instanceof Error ? err.message : "Conversation indisponible."); setLoading(false); }
  }

  function newSession() {
    if (busy) return;
    requestRef.current++;
    setSessionId(null);
    setMessages([]);
    setInput("");
    setError("");
  }

  async function send(event?: FormEvent<HTMLFormElement>, suggested?: string, forcedMode?: Mode) {
    event?.preventDefault();
    const message = (suggested ?? input).trim();
    const sendMode = forcedMode ?? mode;
    if (forcedMode) setMode(forcedMode);
    if (busy || !message || message.length > 4000 || !data) return;
    setBusy(true);
    setError("");
    const localId = crypto.randomUUID();
    const previous = messages;
    setMessages([...previous, { id: localId, role: "user", content: message }]);
    setInput("");
    try {
      const result = await readResponse(await fetch("/api/coaching", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, mode: sendMode, useAcademicContext, sessionId, requestId: crypto.randomUUID() }),
      }));
      setSessionId(result.sessionId);
      setMessages([...previous, { id: localId, role: "user", content: message }, result.message]);
      await load(result.sessionId, false);
    } catch (err) {
      setMessages(previous);
      setInput(message);
      setError(err instanceof Error ? err.message : "Envoi impossible.");
      void load(sessionId, false).catch(() => {});
    } finally { setBusy(false); }
  }

  async function deleteSession(id: string) {
    if (busy || !window.confirm("Supprimer cette conversation et ses messages ?")) return;
    setBusy(true);
    setError("");
    try {
      await readResponse(await fetch("/api/coaching", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: id }) }));
      if (sessionId === id) { setSessionId(null); setMessages([]); }
      await load(null, false);
    } catch (err) { setError(err instanceof Error ? err.message : "Suppression impossible."); }
    finally { setBusy(false); }
  }

  /* Question envoyée depuis Aujourd'hui ou la palette (Ctrl K) : on la place dans
     la zone de saisie, prête à partir. On ne l'envoie pas toute seule : un lien
     ne doit jamais consommer le quota de l'élève à sa place. */
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const composer = useRef<HTMLTextAreaElement>(null);
  const askedRef = useRef(false);
  const focusPending = useRef(false);
  useEffect(() => {
    const q = searchParams.get("q")?.trim();
    if (!q || askedRef.current) return;
    askedRef.current = true;
    setInput(q.slice(0, 4000));
    focusPending.current = true;
    router.replace(pathname, { scroll: false });
  }, [searchParams, router, pathname]);
  useEffect(() => {
    if (loading || !data || !focusPending.current) return;
    focusPending.current = false;
    const box = composer.current;
    if (box) { box.focus(); box.setSelectionRange(box.value.length, box.value.length); }
  }, [loading, data]);

  const quota = data?.quota;
  const profile = data?.profile;
  const profileLabel = [profile?.study_track, profile?.school_level].filter(Boolean).join(", ");
  const options = [...(profile?.specialties || []), ...(profile?.study_options || [])].filter(Boolean).join(", ");
  const sessions = data?.sessions || [];
  const current = sessions.find((item) => item.id === sessionId);
  const quotaLeft = quota ? Math.max(0, quota.limit - quota.used) : null;
  const currentMode = modes.find((item) => item.id === mode);

  const sessionList = (
    <ul className="coach-sessions" aria-label="Tes conversations">
      {sessions.map((session) => (
        <li key={session.id} className={sessionId === session.id ? "is-current" : undefined}>
          <button type="button" disabled={busy} onClick={() => void openSession(session)} title={session.title} aria-current={sessionId === session.id ? "true" : undefined} className="coach-session">
            <span className="truncate">{session.title}</span>
            <span className="coach-session-meta">{modes.find((item) => item.id === session.mode)?.label} · {formatDay(session.updated_at)}</span>
          </button>
          <button type="button" disabled={busy} onClick={() => void deleteSession(session.id)} aria-label={`Supprimer « ${session.title} »`} className="coach-session-del"><Trash2 className="h-3.5 w-3.5" /></button>
        </li>
      ))}
      {!sessions.length && !loading && <li className="coach-muted">Tes conversations apparaîtront ici. Elles restent privées.</li>}
    </ul>
  );

  return (
    <div className="coach">
      <aside className="coach-rail" aria-label="Conversations et contexte">
        <button type="button" onClick={newSession} disabled={busy} className="btn btn-ghost w-full justify-start"><Plus className="h-4 w-4" aria-hidden /> Nouvelle conversation</button>
        <div className="coach-rail-desktop">
          <h2 className="coach-rail-title">Conversations</h2>
          {sessionList}
        </div>
        <details className="coach-rail-mobile">
          <summary>Conversations{sessions.length ? ` (${sessions.length})` : ""}</summary>
          {sessionList}
        </details>
        <section className="coach-context" aria-labelledby="coach-context-title">
          <h2 id="coach-context-title" className="coach-rail-title">Ce que le coach sait de toi</h2>
          <dl>
            <div><dt>Cursus</dt><dd>{profileLabel || <Link href="/account/cursus" className="coach-link">À compléter</Link>}</dd></div>
            {options && <div><dt>Options</dt><dd>{options}</dd></div>}
            <div><dt>Ce mois-ci</dt><dd>{quota ? <>{quotaLeft} réponse{quotaLeft === 1 ? "" : "s"} restante{quotaLeft === 1 ? "" : "s"} <span className="coach-muted">sur {quota.limit}</span></> : "—"}</dd></div>
          </dl>
          <p className="coach-context-links"><Link href="/account/memoire" className="coach-link">Ce qu’il retient</Link><Link href="/account/profil-menta" className="coach-link">Ton profil de travail</Link></p>
        </section>
      </aside>

      <section className="coach-main" aria-label={current ? current.title : "Nouvelle conversation"}>
        <div ref={messagesBox} data-lenis-prevent className="coach-thread" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation avec le coach" aria-busy={busy || loading}>
          {loading && <div className="coach-thread-inner" aria-hidden><div className="sk h-4 w-2/3" /><div className="sk mt-3 h-4 w-1/2" /><div className="sk mt-3 h-4 w-3/5" /></div>}
          {!loading && messages.length === 0 && (
            <div className="coach-empty">
              <h2 className="coach-empty-title">Qu’est-ce qui te bloque ?</h2>
              <p className="coach-empty-text">Un exercice, une khôlle à préparer, une soirée à organiser. Le coach part de ton cursus et te guide par étapes : il te donne des indices, pas la solution.</p>
              <ul className="coach-suggestions">
                {suggestions.map((item) => (
                  <li key={item.text}><button type="button" disabled={busy || !data} onClick={() => void send(undefined, item.text, item.mode)}>{item.text}</button></li>
                ))}
              </ul>
            </div>
          )}
          {!loading && messages.length > 0 && (
            <div className="coach-thread-inner">
              {messages.map((message) => message.role === "user" ? (
                <div key={message.id} className="coach-msg is-user"><div className="coach-user-text">{message.content}</div></div>
              ) : (
                <article key={message.id} className="coach-msg is-coach">
                  <div className="coach-answer">{message.content}</div>
                  {message.uncertainty && <p className="coach-note is-check"><strong>À vérifier.</strong> {message.uncertainty}</p>}
                  {!!message.actions?.filter((action) => action.label).length && (
                    <ul className="coach-actions">
                      {message.actions.filter((action) => action.label).map((action, index) => (
                        <li key={`${action.label}-${index}`}>
                          <div className="min-w-0"><p className="coach-action-label">{action.label}</p>{action.detail && <p className="coach-action-detail">{action.detail}</p>}</div>
                          {actionHrefs[action.kind] && <Link href={actionHrefs[action.kind]} className="btn btn-ghost shrink-0">{action.kind === "fiches" ? "Mes fiches" : action.kind === "planning" ? "Planning" : action.kind === "revisions" ? "Réviser" : "Lancer Focus"}</Link>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {message.follow_up && <p className="coach-followup">{message.follow_up}</p>}
                  {!!(message.memory?.remembered.length || message.memory?.cards.length) && (
                    <div className="coach-note">
                      <p><strong>Noté pour la suite.</strong></p>
                      <ul>{message.memory!.remembered.map((item, index) => <li key={`m-${index}`}>{item.content}</li>)}{message.memory!.cards.map((card, index) => <li key={`c-${index}`}>Carte de révision : {card.notion}</li>)}</ul>
                      <Link href="/account/memoire" className="coach-link">Voir ou corriger ce que le coach retient</Link>
                    </div>
                  )}
                  {!!message.sources?.length && (
                    <details className="coach-sources">
                      <summary>{message.sources.length} source{message.sources.length > 1 ? "s" : ""}</summary>
                      <ul>{message.sources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden /><span>{source.title}, {source.organization}{source.year ? ` (${source.year})` : ""}<span className="sr-only"> (nouvel onglet)</span></span></a></li>)}</ul>
                    </details>
                  )}
                </article>
              ))}
              {busy && <p className="coach-pending"><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Le coach réfléchit à ta situation…</p>}
            </div>
          )}
          <div ref={messagesEnd} />
        </div>

        <div className="coach-composer">
          {error && <div role="alert" className="coach-error">{error}{error.includes("cursus") && <> <Link href="/account/cursus" className="coach-link">Compléter mon cursus</Link></>}</div>}
          <form onSubmit={(event) => void send(event)} className="coach-form">
            <label htmlFor="coach-input" className="sr-only">Ton message au coach (Entrée pour envoyer, Maj + Entrée pour aller à la ligne)</label>
            <textarea id="coach-input" ref={composer} name="message" autoComplete="off" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={2} maxLength={4000} disabled={busy || loading || !data} placeholder="Explique où tu bloques, ce que tu as déjà essayé, ou l’épreuve à préparer…" />
            <div className="coach-form-bar">
              <label className="coach-mode" title={currentMode?.description}>
                <span className="sr-only">Mode du coach</span>
                <select value={mode} onChange={(event) => setMode(event.target.value as Mode)} disabled={busy} aria-describedby="coach-mode-description">
                  {modes.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
              <span id="coach-mode-description" className="coach-mode-desc">{currentMode?.description}</span>
              <label className="coach-context-toggle" title="Autorise le coach à consulter tes priorités de la semaine et tes fiches les moins maîtrisées pour cette réponse.">
                <input type="checkbox" checked={useAcademicContext} onChange={(event) => setUseAcademicContext(event.target.checked)} disabled={busy} />
                <span>Utiliser mon planning et mes fiches</span>
              </label>
              <button type="submit" disabled={busy || loading || !input.trim() || !data} className="btn btn-primary coach-send">{busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ArrowUp className="h-4 w-4" aria-hidden />} Envoyer</button>
            </div>
          </form>
          <div className="coach-foot">
            <span>Le coach peut se tromper : vérifie ce qui compte.</span>
            <button type="button" onClick={() => setShowSources(!showSources)} aria-expanded={showSources} aria-controls="coach-ressources" className="coach-link"><BookOpen className="h-3.5 w-3.5" aria-hidden /> {showSources ? "Masquer les ressources" : "Ressources pour ton cursus"}</button>
          </div>
          {showSources && (
            <div id="coach-ressources" className="coach-resources">
              <p className="coach-muted">Les répertoires mènent aux documents officiels ; leur présence ne veut pas dire que chaque rapport a été analysé.</p>
              <ul>{data?.sources.map((source) => <li key={source.id}><a href={source.url} target="_blank" rel="noopener noreferrer"><span>{source.title}<span className="sr-only"> (nouvel onglet)</span></span><span className="coach-muted">{source.organization}{source.year ? `, ${source.year}` : ""}</span></a></li>)}</ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function formatDay(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const today = new Date();
  const diff = Math.round((new Date(today.toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 864e5);
  if (diff === 0) return "aujourd’hui";
  if (diff === 1) return "hier";
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}
