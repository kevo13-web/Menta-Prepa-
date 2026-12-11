"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Paintbrush } from "lucide-react";
import { TOKENS } from "@/lib/personnalisation/themes";
import type { Personnalisation as Settings } from "@/lib/personnalisation/types";
import { createClient } from "@/lib/supabase/client";
import {
  currentUserId, defaultSettings, loadLocal, loadRemote, removeStoredImages, saveActiveTheme, saveLocal, saveRemote, signedUrls,
} from "@/lib/personnalisation/store";
import { ANON_OWNER } from "@/lib/personnalisation/types";
import { Wallpaper } from "./Wallpaper";
import { EditorPanel } from "./EditorPanel";

/** Applique les jetons de couleur du thème sur <html>. */
function applyTheme(s: Settings) {
  const root = document.documentElement;
  for (const t of TOKENS) root.style.setProperty(`--c-${t}`, s.vars[t]);
  root.setAttribute("data-mode", s.mode);
}

const clone = (s: Settings): Settings => JSON.parse(JSON.stringify(s));

export function Personnalisation() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [draft, setDraft] = useState<Settings | null>(null);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const uploadedThisSession = useRef<string[]>([]);

  const resolveUrls = useCallback(async (s: Settings) => {
    const map: Record<string, string> = {};
    for (const img of s.images) if (img.data) map[img.id] = img.data;
    const withPath = s.images.filter((i) => i.path);
    const signed = await signedUrls(withPath.map((i) => i.path!));
    for (const img of withPath) if (signed[img.path!]) map[img.id] = signed[img.path!];
    setUrls((prev) => ({ ...prev, ...map }));
  }, []);

  /**
   * Chaque compte a ses propres réglages (et le visiteur sans compte les siens) :
   * à chaque connexion, déconnexion ou changement de compte, on repart de zéro
   * et on charge uniquement ceux de la personne connectée.
   */
  const owner = useRef<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const uid = await currentUserId();
      const who = uid ?? ANON_OWNER;
      if (cancelled || who === owner.current) return;
      owner.current = who;
      // nouvelle identité : on abandonne l'édition en cours et l'état de la précédente
      setDraft(null);
      setStatus("");
      setUrls({});
      setUserId(uid);
      const local = loadLocal(who) ?? defaultSettings();
      setSettings(local);
      applyTheme(local);
      saveActiveTheme(local);
      void resolveUrls(local);
      if (!uid) return;
      const remote = await loadRemote(uid);
      if (cancelled || owner.current !== who) return;
      if (remote && remote.updatedAt >= local.updatedAt) {
        setSettings(remote);
        applyTheme(remote);
        saveActiveTheme(remote);
        saveLocal(who, remote);
        await resolveUrls(remote);
      } else if (remote === null && local.updatedAt > 0) {
        // réglages faits sur cet appareil par ce même compte, pas encore envoyés
        await saveRemote(uid, local);
      }
    };
    void load();
    let unsubscribe = () => {};
    try {
      const { data } = createClient().auth.onAuthStateChange(() => { void load(); });
      unsubscribe = () => data.subscription.unsubscribe();
    } catch { /* Supabase non configuré */ }
    return () => { cancelled = true; unsubscribe(); };
  }, [resolveUrls]);

  const editing = draft !== null;

  useEffect(() => {
    document.documentElement.classList.toggle("perso-editing", editing);
    return () => document.documentElement.classList.remove("perso-editing");
  }, [editing]);

  const updateDraft = useCallback((fn: (d: Settings) => Settings) => {
    setDraft((d) => {
      if (!d) return d;
      const next = fn(d);
      applyTheme(next);
      return next;
    });
  }, []);

  const open = () => {
    uploadedThisSession.current = [];
    setStatus("");
    setDraft(clone(settings));
  };

  const cancel = () => {
    if (!draft) return;
    const kept = new Set(settings.images.map((i) => i.path).filter(Boolean));
    void removeStoredImages(uploadedThisSession.current.filter((p) => !kept.has(p)));
    applyTheme(settings);
    setDraft(null);
  };

  const done = async () => {
    if (!draft) return;
    const next = { ...draft, updatedAt: Date.now() };
    const stillUsed = new Set(next.images.map((i) => i.path).filter(Boolean));
    const removed = [...settings.images.map((i) => i.path), ...uploadedThisSession.current].filter((p): p is string => !!p && !stillUsed.has(p));
    setSettings(next);
    setDraft(null);
    applyTheme(next);
    saveActiveTheme(next);
    const localOk = saveLocal(owner.current ?? ANON_OWNER, next);
    if (userId) {
      const ok = await saveRemote(userId, next);
      if (ok) void removeStoredImages(removed);
      if (!ok) {
        setStatus(localOk
          ? "La sauvegarde sur ton compte n’est pas disponible pour l’instant : tes réglages sont gardés sur cet appareil."
          : "La sauvegarde sur ton compte n’est pas disponible pour l’instant, et tes images sont trop lourdes pour cet appareil : seuls les couleurs et les stickers sont gardés.");
      } else {
        setStatus("");
      }
    } else if (!localOk) {
      setStatus("Tes images sont trop lourdes pour être gardées sur cet appareil. Connecte-toi pour les enregistrer sur ton compte.");
    } else {
      setStatus("");
    }
  };

  /* la barre latérale de l'espace de travail ouvre le mode édition par un événement */
  const openRef = useRef(open);
  openRef.current = open;
  useEffect(() => {
    const onOpen = () => openRef.current();
    window.addEventListener("menta:personnaliser", onOpen);
    return () => window.removeEventListener("menta:personnaliser", onOpen);
  }, []);

  const shown = draft ?? settings;

  return (
    <>
      <Wallpaper
        settings={shown}
        urls={urls}
        editing={editing}
        onChange={(items) => updateDraft((d) => ({ ...d, items }))}
      />
      {!editing && (
        <button
          type="button"
          className="perso-ui perso-fab"
          onClick={open}
          aria-label="Personnaliser mon site"
          title="Personnaliser mon site"
        >
          <Paintbrush className="h-[18px] w-[18px]" aria-hidden />
        </button>
      )}
      {!editing && status && (
        <p className="perso-ui perso-toast" role="status">
          {status}{" "}
          <button type="button" className="perso-link" onClick={() => setStatus("")} aria-label="Fermer le message">×</button>
        </p>
      )}
      {draft && (
        <EditorPanel
          draft={draft}
          urls={urls}
          userId={userId}
          update={updateDraft}
          onImageReady={(id, url, path) => {
            setUrls((u) => ({ ...u, [id]: url }));
            if (path) uploadedThisSession.current.push(path);
          }}
          onCancel={cancel}
          onDone={done}
        />
      )}
    </>
  );
}
