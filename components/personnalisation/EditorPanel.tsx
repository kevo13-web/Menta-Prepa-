"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, RotateCcw, Trash2, Wallpaper as WallpaperIcon } from "lucide-react";
import { THEMES, customTheme, tripletToHex, type Mode } from "@/lib/personnalisation/themes";
import type { Personnalisation, WallItem } from "@/lib/personnalisation/types";
import { useDialog } from "@/lib/useDialog";
import { MAX_IMAGES, MAX_LOCAL_IMAGES, addImage, defaultSettings, newId } from "@/lib/personnalisation/store";

const STICKERS: { label: string; list: string[] }[] = [
  { label: "Études", list: ["📚", "✏️", "📝", "📐", "🧪", "🔬", "🧠", "🎓", "📖", "🖋️", "📌", "🗂️"] },
  { label: "Énergie", list: ["☕", "🍵", "⚡", "🔥", "💪", "🚀", "🎯", "🏆", "⏳", "⭐", "✨", "🌟"] },
  { label: "Nature", list: ["🌿", "🌱", "🌸", "🌻", "🍃", "🌙", "☀️", "🌈", "☁️", "🌊", "🍀", "🌵"] },
  { label: "Humeur", list: ["😌", "🤓", "😎", "🥳", "🫶", "❤️", "💚", "💜", "🐱", "🐶", "🦊", "🐼"] },
];

/* nom lu par les lecteurs d'écran (sinon « Ajouter 📚 » est lu de façon imprévisible) */
export const STICKER_NAMES: Record<string, string> = {
  "📚": "livres", "✏️": "crayon", "📝": "bloc-notes", "📐": "équerre", "🧪": "tube à essai", "🔬": "microscope",
  "🧠": "cerveau", "🎓": "toque de diplômé", "📖": "livre ouvert", "🖋️": "stylo plume", "📌": "punaise", "🗂️": "classeur",
  "☕": "café", "🍵": "thé", "⚡": "éclair", "🔥": "flamme", "💪": "biceps", "🚀": "fusée",
  "🎯": "cible", "🏆": "trophée", "⏳": "sablier", "⭐": "étoile", "✨": "étincelles", "🌟": "étoile brillante",
  "🌿": "feuillage", "🌱": "pousse", "🌸": "fleur de cerisier", "🌻": "tournesol", "🍃": "feuilles au vent", "🌙": "lune",
  "☀️": "soleil", "🌈": "arc-en-ciel", "☁️": "nuage", "🌊": "vague", "🍀": "trèfle", "🌵": "cactus",
  "😌": "visage serein", "🤓": "visage studieux", "😎": "visage à lunettes de soleil", "🥳": "visage festif", "🫶": "mains en cœur", "❤️": "cœur rouge",
  "💚": "cœur vert", "💜": "cœur violet", "🐱": "chat", "🐶": "chien", "🦊": "renard", "🐼": "panda",
};

type Tab = "couleurs" | "stickers" | "images";
const TABS: Tab[] = ["couleurs", "stickers", "images"];
const TAB_LABELS: Record<Tab, string> = { couleurs: "Couleurs", stickers: "Stickers", images: "Images" };

type Props = {
  draft: Personnalisation;
  urls: Record<string, string>;
  userId: string | null;
  update: (fn: (d: Personnalisation) => Personnalisation) => void;
  onImageReady: (id: string, url: string, path?: string) => void;
  onCancel: () => void;
  onDone: () => void;
};

/** Place un nouvel élément près du centre de l'écran, légèrement décalé. */
const spot = (): Pick<WallItem, "x" | "y" | "rot"> => ({
  x: 0.5 + (Math.random() - 0.5) * 0.3,
  y: 0.4 + (Math.random() - 0.5) * 0.25,
  rot: Math.round((Math.random() - 0.5) * 24),
});

export function EditorPanel({ draft, urls, userId, update, onImageReady, onCancel, onDone }: Props) {
  const [tab, setTab] = useState<Tab>("couleurs");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  /* panneau non modal (on édite la page derrière) : Échap = Annuler, focus géré */
  const panelRef = useDialog<HTMLDivElement>(true, onCancel, { trap: false });
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ couleurs: null, stickers: null, images: null });

  const onTabKey = (event: React.KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    let next: Tab | null = null;
    if (event.key === "ArrowRight") next = TABS[(i + 1) % TABS.length];
    else if (event.key === "ArrowLeft") next = TABS[(i - 1 + TABS.length) % TABS.length];
    else if (event.key === "Home") next = TABS[0];
    else if (event.key === "End") next = TABS[TABS.length - 1];
    if (!next) return;
    event.preventDefault();
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  const customAccent = draft.custom?.accent ?? tripletToHex(draft.vars.accent);
  const customMode: Mode = draft.custom?.mode ?? draft.mode;

  const pickTheme = (id: string) => {
    const t = THEMES.find((x) => x.id === id);
    if (t) update((d) => ({ ...d, themeId: t.id, mode: t.mode, vars: { ...t.vars }, custom: undefined }));
  };
  const pickCustom = (accent: string, mode: Mode) => {
    const t = customTheme(accent, mode);
    update((d) => ({ ...d, themeId: "perso", mode, vars: t.vars, custom: { accent, mode } }));
  };

  const addSticker = (emoji: string) =>
    update((d) => ({ ...d, items: [...d.items, { id: newId(), kind: "sticker", emoji, size: 9, ...spot() }] }));

  const placeImage = (imageId: string) =>
    update((d) => ({ ...d, items: [...d.items, { id: newId(), kind: "image", imageId, size: 18, ...spot() }] }));

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setError("");
    const localCount = draft.images.filter((i) => i.data).length;
    const room = Math.min(MAX_IMAGES - draft.images.length, userId ? MAX_IMAGES : MAX_LOCAL_IMAGES - localCount);
    if (room <= 0) {
      setError(draft.images.length >= MAX_IMAGES
        ? `${MAX_IMAGES} images maximum : supprimes-en une pour en ajouter.`
        : `${MAX_LOCAL_IMAGES} images maximum gardées sur cet appareil. Connecte-toi pour en ajouter plus.`);
      return;
    }
    setBusy(true);
    try {
      for (const file of Array.from(files).slice(0, room)) {
        const { image, url, savedOnAccount } = await addImage(file, userId);
        onImageReady(image.id, url, image.path);
        if (userId && !savedOnAccount) {
          setError("Ton compte ne peut pas encore stocker d’images : celle-ci est gardée sur cet appareil, en format réduit.");
        }
        update((d) => ({
          ...d,
          images: [...d.images, image],
          items: [...d.items, { id: newId(), kind: "image", imageId: image.id, size: 18, ...spot() }],
        }));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import impossible.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeImage = (imageId: string) =>
    update((d) => ({
      ...d,
      images: d.images.filter((i) => i.id !== imageId),
      items: d.items.filter((i) => i.imageId !== imageId),
      wallpaper: d.wallpaper?.imageId === imageId ? undefined : d.wallpaper,
    }));

  const toggleWallpaper = (imageId: string) =>
    update((d) => ({ ...d, wallpaper: d.wallpaper?.imageId === imageId ? undefined : { imageId, veil: d.wallpaper?.veil ?? 0.45 } }));

  const reset = () => update((d) => ({ ...defaultSettings(), images: d.images }));

  return (
    <div ref={panelRef} className="perso-ui perso-panel" role="dialog" aria-label="Personnaliser mon site" tabIndex={-1}>
      <div className="perso-panel-head">
        <button type="button" className="perso-link" onClick={onCancel}>Annuler</button>
        <div className="perso-tabs" role="tablist" aria-label="Rubriques de personnalisation" onKeyDown={onTabKey}>
          {TABS.map((t) => (
            <button
              key={t}
              ref={(el) => { tabRefs.current[t] = el; }}
              id={`perso-tab-${t}`}
              type="button"
              role="tab"
              aria-selected={tab === t}
              aria-controls="perso-tabpanel"
              tabIndex={tab === t ? 0 : -1}
              className="perso-tab"
              onClick={() => setTab(t)}
            >
              {TAB_LABELS[t]}
            </button>
          ))}
        </div>
        <button type="button" className="perso-done" onClick={onDone}>Terminé</button>
      </div>

      <div className="perso-panel-body" id="perso-tabpanel" role="tabpanel" aria-labelledby={`perso-tab-${tab}`}>
        {tab === "couleurs" && (
          <>
            <div className="perso-themes">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="perso-theme"
                  aria-pressed={draft.themeId === t.id}
                  onClick={() => pickTheme(t.id)}
                >
                  <span className="perso-theme-chip" style={{ background: `rgb(${t.vars.paper})`, borderColor: `rgb(${t.vars.line})` }}>
                    <span style={{ background: `rgb(${t.vars.surface})` }} />
                    <span style={{ background: `rgb(${t.vars.accent})` }} />
                  </span>
                  <span className="perso-theme-name">{t.name}</span>
                </button>
              ))}
            </div>
            <div className="perso-custom">
              <label className="perso-custom-color">
                <input type="color" value={customAccent} onChange={(e) => pickCustom(e.target.value, customMode)} aria-label="Ma couleur" />
                <span>À ta couleur</span>
              </label>
              <div className="perso-seg" role="group" aria-label="Fond">
                {(["light", "dark"] as Mode[]).map((m) => (
                  <button key={m} type="button" aria-pressed={draft.themeId === "perso" ? customMode === m : draft.mode === m} onClick={() => pickCustom(customAccent, m)}>
                    {m === "light" ? "Clair" : "Sombre"}
                  </button>
                ))}
              </div>
              <button type="button" className="perso-link perso-reset" onClick={reset}>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Réinitialiser
              </button>
            </div>
          </>
        )}

        {tab === "stickers" && (
          <>
            <p className="perso-hint">Touche un sticker pour l’ajouter. Fais-le glisser pour le déplacer, et utilise la poignée ronde pour l’agrandir ou le tourner. Au clavier : Tab jusqu’au sticker, flèches pour le déplacer, + et − pour la taille, [ et ] pour la rotation, Suppr pour le retirer.</p>
            {STICKERS.map((g) => (
              <div key={g.label} className="perso-sticker-group">
                <p className="perso-label">{g.label}</p>
                <div className="perso-sticker-grid">
                  {g.list.map((s) => (
                    <button key={s} type="button" className="perso-sticker-btn" onClick={() => addSticker(s)} aria-label={`Ajouter le sticker ${STICKER_NAMES[s] ?? s}`}><span aria-hidden="true">{s}</span></button>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}

        {tab === "images" && (
          <>
            <div className="perso-upload-row">
              <button type="button" className="perso-upload" onClick={() => fileRef.current?.click()} disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <ImagePlus className="h-4 w-4" aria-hidden />}
                {busy ? "Import…" : "Importer des images"}
              </button>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => void onFiles(e.target.files)} />
              <p className="perso-hint">
                {userId
                  ? "Compressées automatiquement (2 Mo max), visibles par toi seul."
                  : "Sans compte, elles restent sur cet appareil. Connecte-toi pour les retrouver partout."}
              </p>
            </div>
            <p className="sr-only" role="status" aria-live="polite">{busy ? "Import des images en cours…" : ""}</p>
            {error && <p className="perso-error" role="alert">{error}</p>}
            {draft.images.length > 0 && (
              <div className="perso-images">
                {draft.images.map((img) => {
                  const isWall = draft.wallpaper?.imageId === img.id;
                  return (
                    <div key={img.id} className="perso-image">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {urls[img.id] ? <img src={urls[img.id]} alt="" width={160} height={120} loading="lazy" /> : <span className="perso-image-missing" />}
                      <div className="perso-image-actions">
                        <button type="button" onClick={() => placeImage(img.id)}>Poser</button>
                        <button type="button" aria-pressed={isWall} onClick={() => toggleWallpaper(img.id)} title="Fond d’écran">
                          <WallpaperIcon className="h-3.5 w-3.5" aria-hidden /> Fond
                        </button>
                        <button type="button" onClick={() => removeImage(img.id)} aria-label="Supprimer l’image"><Trash2 className="h-3.5 w-3.5" aria-hidden /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {draft.wallpaper && (
              <label className="perso-veil">
                <span>Voile sur le fond d’écran</span>
                <input
                  type="range" min={0} max={0.85} step={0.05}
                  value={draft.wallpaper.veil}
                  onChange={(e) => update((d) => (d.wallpaper ? { ...d, wallpaper: { ...d.wallpaper, veil: Number(e.target.value) } } : d))}
                />
              </label>
            )}
          </>
        )}
      </div>
    </div>
  );
}
