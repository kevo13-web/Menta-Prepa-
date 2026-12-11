"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { BookOpen, Brain, CheckCircle2, ExternalLink, GraduationCap, Loader2, MessageCircle, Plus, Send, ShieldCheck, Trash2 } from "lucide-react";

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
  { id: "method", label: "Méthode", description: "Comprendre, rédiger et progresser" },
  { id: "oral", label: "Oral", description: "Simulation, questions et relances" },
  { id: "exam", label: "Concours & examens", description: "Préparation adaptée aux épreuves" },
  { id: "organization", label: "Organisation", description: "Priorités et travail réalisable" },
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
const actionHrefs: Record<string, string> = { focus: "/focus", planning: "/planning", fiches: "/fiches", revisions: "/dashboard#revisions" };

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

  async function send(event?: FormEvent<HTMLFormElement>, suggested?: string) {
    event?.preventDefault();
    const message = (suggested ?? input).trim();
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
        body: JSON.stringify({ message, mode, useAcademicContext, sessionId, requestId: crypto.randomUUID() }),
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

  const quota = data?.quota;
  const profile = data?.profile;
  const profileLabel = [profile?.study_track, profile?.school_level, ...(profile?.specialties || [])].filter(Boolean).join(" · ");

  return (
    <div className="overflow-hidden rounded-[4px] border border-line bg-surface/90 shadow-[0_20px_65px_rgba(var(--c-shade),.07)]">
      <div className="grid lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="border-b border-line bg-paper p-5 lg:border-b-0 lg:border-r">
          <div className="flex items-center gap-2 text-muted"><Brain className="h-5 w-5" /><span className="text-sm font-bold">Ton espace de coaching</span></div>
          <button type="button" onClick={newSession} disabled={busy} className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-[4px] bg-accent px-4 text-sm font-semibold text-on-accent disabled:opacity-50"><Plus className="h-4 w-4" /> Nouvelle conversation</button>
          <div className="mt-6 space-y-1"><p className="mb-2 text-[11px] font-bold uppercase tracking-widest text-muted">Historique privé</p>
            {data?.sessions.map((session) => <div key={session.id} className={`flex items-center gap-1 rounded-[4px] ${sessionId === session.id ? "bg-surface" : "hover:bg-surface"}`}><button type="button" disabled={busy} onClick={() => void openSession(session)} title={session.title} aria-current={sessionId === session.id ? "true" : undefined} className="min-w-0 flex-1 truncate px-3 py-3 text-left text-xs font-medium text-fg2">{session.title}</button><button type="button" disabled={busy} onClick={() => void deleteSession(session.id)} aria-label={`Supprimer ${session.title}`} className="p-2 text-muted hover:text-warn"><Trash2 className="h-3.5 w-3.5" /></button></div>)}
            {!data?.sessions.length && <p className="text-xs leading-5 text-muted">Tes conversations apparaîtront ici.</p>}
          </div>
          <div className="mt-6 rounded-[4px] border border-line bg-surface p-4"><p className="text-xs font-semibold text-fg2">Ton quota mensuel</p><p className="mt-2 text-2xl font-bold text-fg2">{quota ? `${quota.used} / ${quota.limit}` : "—"}</p><p className="mt-1 text-xs text-muted">réponses de coaching</p></div>
        </aside>
        <div className="flex min-w-0 flex-col">
          <div className="border-b border-line bg-gradient-to-r from-paper via-surface to-surface p-5 sm:p-7">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted"><GraduationCap className="h-4 w-4" /> Menta Coach</div>
            <h2 className="mt-2 display-serif text-2xl font-semibold text-fg2 sm:text-3xl">Un accompagnement qui connaît ton parcours.</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{profileLabel || "Ton cursus sera utilisé pour adapter les méthodes et les conseils à tes études."}</p>
            <div className="mt-4 flex flex-wrap gap-2">{modes.map((item) => <button type="button" key={item.id} onClick={() => setMode(item.id)} disabled={busy} aria-pressed={mode === item.id} aria-describedby="coach-mode-description" className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${mode === item.id ? "border-line bg-accent text-on-accent" : "border-line bg-surface text-muted hover:border-line"}`}>{item.label}</button>)}</div>
            <p id="coach-mode-description" className="mt-2 text-xs leading-5 text-muted">{modes.find((item) => item.id === mode)?.description}</p>
            <label className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted"><input type="checkbox" checked={useAcademicContext} onChange={(event) => setUseAcademicContext(event.target.checked)} disabled={busy} className="mt-0.5 accent-[rgb(var(--c-line))]" /><span><strong>Utiliser mes fiches et mon planning</strong><br />Autorise Menta à consulter tes priorités et tes fiches les moins maîtrisées pour cette réponse.</span></label>
          </div>
          <div ref={messagesBox} data-lenis-prevent className="max-h-[650px] min-h-[360px] space-y-5 overflow-y-auto bg-paper p-5 sm:p-7" role="log" aria-live="polite" aria-relevant="additions" aria-label="Conversation avec Menta Coach">
            {loading && <div className="flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Chargement de ton espace…</div>}
            {!loading && messages.length === 0 && <div className="mx-auto max-w-xl py-8 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-[4px] bg-surface text-info"><MessageCircle className="h-7 w-7" /></div><h3 className="mt-4 text-xl font-semibold text-fg2">Qu'est-ce qu'on travaille aujourd'hui ?</h3><p className="mt-3 text-sm leading-6 text-muted">Dis-moi ton objectif, ta difficulté ou ton échéance. Le coach adaptera sa réponse à ton cursus, sans inventer ce qu'il ne sait pas.</p><div className="mt-5 flex flex-wrap justify-center gap-2">{["Aide-moi à organiser mes révisions", "Fais-moi passer un oral sur mon cours", "Comment améliorer ma méthode pour mes épreuves ?"].map((suggestion) => <button type="button" key={suggestion} onClick={() => void send(undefined, suggestion)} disabled={busy} className="rounded-full border border-line bg-surface px-4 py-2 text-xs font-medium text-muted hover:bg-paper">{suggestion}</button>)}</div></div>}
            {messages.map((message) => <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}><div className={`min-w-0 max-w-[92%] rounded-[4px] px-4 py-3 text-sm leading-7 sm:max-w-[85%] ${message.role === "user" ? "bg-surface text-fg2" : "border border-line bg-surface text-fg2"}`}>
              {message.role === "assistant" && <p className="mb-2 flex items-center gap-2 text-xs font-bold text-muted"><Brain className="h-4 w-4" /> Menta Coach</p>}
              <div className="whitespace-pre-wrap break-words">{message.content}</div>
              {message.uncertainty && <p className="mt-3 rounded-[4px] bg-surface px-3 py-2 text-xs leading-5 text-sun">À vérifier : {message.uncertainty}</p>}
              {!!message.sources?.length && <div className="mt-4 border-t border-line pt-3"><p className="mb-2 text-xs font-bold text-muted">Sources utilisées</p>{message.sources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noopener noreferrer" className="mb-2 flex items-start gap-2 text-xs leading-5 text-muted hover:underline"><ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{source.title} · {source.organization}{source.year ? ` (${source.year})` : ""}<span className="sr-only"> (nouvel onglet)</span></span></a>)}</div>}
              {!!message.actions?.length && <div className="mt-4 space-y-2">{message.actions.filter((action) => action.label).map((action, index) => <div key={`${action.label}-${index}`} className="rounded-[4px] bg-paper p-3"><p className="text-xs font-semibold text-fg2">{action.label}</p><p className="mt-1 text-xs leading-5 text-muted">{action.detail}</p>{actionHrefs[action.kind] && <Link href={actionHrefs[action.kind]} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-muted">Ouvrir {action.kind === "fiches" ? "mes fiches" : action.kind === "planning" ? "mon planning" : action.kind === "revisions" ? "mes révisions" : "Focus"} →</Link>}</div>)}</div>}
              {message.follow_up && <p className="mt-3 text-xs italic text-muted">{message.follow_up}</p>}
              {!!(message.memory?.remembered.length || message.memory?.cards.length) && <div className="mt-3 rounded-[4px] border border-dashed border-line px-3 py-2 text-xs leading-5 text-muted"><p className="flex items-center gap-1.5 font-semibold text-muted"><Brain className="h-3.5 w-3.5" /> Noté pour la suite</p>{message.memory!.remembered.map((item, index) => <p key={`m-${index}`}>· {item.content}</p>)}{message.memory!.cards.map((card, index) => <p key={`c-${index}`}>· Carte de révision : {card.notion}</p>)}<Link href="/account/memoire" className="mt-1 inline-block font-semibold hover:underline">Voir ou modifier ce que Menta retient →</Link></div>}
            </div></div>)}
            {busy && <div className="flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" /> Menta prépare une réponse adaptée…</div>}
            <div ref={messagesEnd} />
          </div>
          <div className="border-t border-line bg-surface p-4 sm:p-5">
            {error && <div role="alert" className="mb-3 rounded-[4px] bg-surface p-3 text-sm text-warn">{error}{error.includes("cursus") && <Link href="/account/cursus" className="ml-2 font-semibold underline">Compléter mon cursus</Link>}</div>}
            <form onSubmit={(event) => void send(event)} className="flex items-end gap-2"><textarea name="message" aria-label="Ton message au coach (Entrée pour envoyer, Maj + Entrée pour aller à la ligne)" autoComplete="off" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={2} maxLength={4000} disabled={busy || loading || !data} placeholder="Explique ta difficulté, ton objectif ou l'épreuve à préparer…" className="min-h-14 min-w-0 flex-1 resize-y rounded-[4px] border border-line bg-paper p-3 text-sm leading-6 text-fg2 outline-none disabled:opacity-50" /><button type="submit" disabled={busy || loading || !input.trim() || !data} aria-label="Envoyer le message" className="grid h-12 w-12 shrink-0 place-items-center rounded-[4px] bg-accent text-on-accent disabled:opacity-40">{busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}</button></form>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted"><span>Un coach IA peut se tromper. Vérifie les informations importantes.</span><button type="button" onClick={() => setShowSources(!showSources)} aria-expanded={showSources} aria-controls="coach-ressources" className="flex items-center gap-1 font-semibold text-muted hover:text-fg2"><BookOpen className="h-3.5 w-3.5" /> {showSources ? "Masquer les ressources" : "Voir mes ressources"}</button></div>
          </div>
          {showSources && <div id="coach-ressources" className="border-t border-line bg-paper p-5"><p className="text-sm font-semibold text-fg2">Ressources proposées pour ton cursus</p><p className="mt-1 text-xs leading-5 text-muted">Les répertoires donnent accès aux documents officiels ; leur présence ne signifie pas que chaque rapport a été analysé.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{data?.sources.map((source) => <a key={source.id} href={source.url} target="_blank" rel="noopener noreferrer" className="rounded-[4px] border border-line bg-surface p-3 text-xs leading-5 text-fg2 hover:border-line"><span className="font-semibold">{source.title}<span className="sr-only"> (nouvel onglet)</span></span><span className="mt-1 block text-muted">{source.organization}{source.year ? ` · ${source.year}` : ""}</span></a>)}</div></div>}
        </div>
      </div>
    </div>
  );
}
