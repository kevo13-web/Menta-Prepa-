"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Paintbrush } from "lucide-react";
import { TOKENS } from "@/lib/personnalisation/themes";
import type { Personnalisation as Settings } from "@/lib/personnalisation/types";
import {
  defaultSettings, loadLocal, loadRemote, removeStoredImages, saveLocal, saveRemote, signedUrls,
} from "@/lib/personnalisation/store";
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

  // Chargement : d'abord le navigateur (immédiat), puis le compte s'il existe.
  useEffect(() => {
    const local = loadLocal();
    if (local) {
      setSettings(local);
      applyTheme(local);
      void resolveUrls(local);
    }
    let cancelled = false;
    void loadRemote().then(async (remote) => {
      if (cancelled || !remote) return;
      setUserId(remote.userId);
      if (remote.settings && remote.settings.updatedAt >= (local?.updatedAt ?? 0)) {
        const merged = { ...remote.settings };
        setSettings(merged);
        applyTheme(merged);
        saveLocal(merged);
        await resolveUrls(merged);
      } else if (local && local.updatedAt > 0) {
        await saveRemote(remote.userId, local);
      }
    });
    return () => { cancelled = true; };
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
    const localOk = saveLocal(next);
    if (userId) {
      const ok = await saveRemote(userId, next);
      if (ok) void removeStoredImages(removed);
      setStatus(ok ? "" : "Enregistré sur cet appareil seulement : la sauvegarde du compte n'est pas encore disponible.");
    } else if (!localOk) {
      setStatus("Images trop lourdes pour ce navigateur : crée un compte pour les garder.");
    }
  };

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
        <p className="perso-ui perso-toast" role="status" onClick={() => setStatus("")}>{status}</p>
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
