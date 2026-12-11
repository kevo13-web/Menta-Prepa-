"use client";

import { createClient } from "@/lib/supabase/client";
import { DEFAULT_THEME, THEMES, TOKENS } from "./themes";
import { ACTIVE_THEME_KEY, SETTINGS_KEY_PREFIX, type Personnalisation, type StoredImage } from "./types";

export const BUCKET = "site-perso";
export const MAX_IMAGES = 12;
/** taille maximale d'un fichier envoyé (le bucket refuse au-delà de 2 Mo) */
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
/** sans compte, les images restent dans le navigateur : on en garde peu */
export const MAX_LOCAL_IMAGES = 4;

export function defaultSettings(): Personnalisation {
  return { v: 1, themeId: DEFAULT_THEME.id, mode: DEFAULT_THEME.mode, vars: { ...DEFAULT_THEME.vars }, items: [], images: [], updatedAt: 0 };
}

function sanitize(raw: unknown): Personnalisation | null {
  if (!raw || typeof raw !== "object") return null;
  const s = raw as Partial<Personnalisation>;
  if (s.v !== 1 || !s.vars || !Array.isArray(s.items) || !Array.isArray(s.images)) return null;
  const vars = { ...DEFAULT_THEME.vars };
  /* thème prédéfini : on reprend ses couleurs actuelles (une mise à jour de la
     palette atteint aussi les comptes qui l'avaient déjà enregistré) */
  const preset = THEMES.find((theme) => theme.id === s.themeId);
  if (preset) Object.assign(vars, preset.vars);
  else for (const t of TOKENS) {
    const v = (s.vars as Record<string, unknown>)[t];
    if (typeof v === "string" && /^\d{1,3}, ?\d{1,3}, ?\d{1,3}$/.test(v)) vars[t] = v;
  }
  return {
    v: 1,
    themeId: typeof s.themeId === "string" ? s.themeId : DEFAULT_THEME.id,
    custom: s.custom,
    mode: s.mode === "dark" ? "dark" : "light",
    vars,
    items: s.items.slice(0, 80),
    images: s.images.slice(0, MAX_IMAGES),
    wallpaper: s.wallpaper,
    updatedAt: typeof s.updatedAt === "number" ? s.updatedAt : 0,
  };
}

/** owner = identifiant du compte, ou ANON_OWNER pour un visiteur : jamais de mélange entre comptes. */
export function loadLocal(owner: string): Personnalisation | null {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY_PREFIX + owner);
    return raw ? sanitize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveLocal(owner: string, settings: Personnalisation): boolean {
  try {
    localStorage.setItem(SETTINGS_KEY_PREFIX + owner, JSON.stringify(settings));
    return true;
  } catch {
    // quota dépassé (images trop lourdes) : on garde au moins le thème et les stickers
    try {
      const light = { ...settings, images: settings.images.filter((i) => !i.data) };
      localStorage.setItem(SETTINGS_KEY_PREFIX + owner, JSON.stringify(light));
    } catch { /* stockage indisponible */ }
    return false;
  }
}

/** Mémorise les couleurs affichées, pour les appliquer avant l'affichage au prochain chargement. */
export function saveActiveTheme(settings: Pick<Personnalisation, "vars" | "mode">) {
  try { localStorage.setItem(ACTIVE_THEME_KEY, JSON.stringify({ vars: settings.vars, mode: settings.mode })); } catch { /* rien */ }
}

/** Identifiant du compte connecté (session locale, sans appel réseau), ou null. */
export async function currentUserId(): Promise<string | null> {
  try {
    const { data: { session } } = await createClient().auth.getSession();
    return session?.user?.id ?? null;
  } catch {
    return null;
  }
}

/** Réglages enregistrés sur le compte (null si aucun) ; undefined si la base est injoignable. */
export async function loadRemote(userId: string): Promise<Personnalisation | null | undefined> {
  try {
    const { data, error } = await createClient().from("site_customizations").select("settings").eq("user_id", userId).maybeSingle();
    if (error) return undefined;
    return data ? sanitize(data.settings) : null;
  } catch {
    return undefined;
  }
}

/** true si enregistré ; false si la base refuse (table absente, réseau…). */
export async function saveRemote(userId: string, settings: Personnalisation): Promise<boolean> {
  try {
    const supabase = createClient();
    // les images locales (data URL) ne partent jamais dans la base
    const clean = { ...settings, images: settings.images.filter((i) => i.path).map(({ id, path, ratio }) => ({ id, path, ratio })) };
    const { error } = await supabase.from("site_customizations").upsert({ user_id: userId, settings: clean, updated_at: new Date().toISOString() });
    return !error;
  } catch {
    return false;
  }
}

/** Safari ne sait pas encoder en WebP : on vérifie une fois, sinon JPEG. */
let webpOk: boolean | null = null;
function canEncodeWebp(): boolean {
  if (webpOk === null) {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      webpOk = c.toDataURL("image/webp").startsWith("data:image/webp");
    } catch {
      webpOk = false;
    }
  }
  return webpOk;
}

/** Réduit une image côté navigateur (côté le plus long ≤ maxSide), en WebP ou JPEG. */
export async function compressImage(file: File, maxSide = 1600, quality = 0.8): Promise<{ blob: Blob; ratio: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image illisible"));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    const type = canEncodeWebp() ? "image/webp" : "image/jpeg";
    if (type === "image/jpeg") { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); } // pas de transparence en JPEG
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Compression impossible"))), type, quality),
    );
    return { blob, ratio: w / h };
  } finally {
    URL.revokeObjectURL(url);
  }
}

const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

export type AddImageResult = { image: StoredImage; url: string; savedOnAccount: boolean };

/**
 * Prépare une image importée : compressée dans le navigateur, puis envoyée sur le compte
 * de l'élève s'il est connecté ; sinon (ou si l'envoi échoue) gardée en petit format sur l'appareil.
 */
export async function addImage(file: File, userId: string | null): Promise<AddImageResult> {
  if (!file.type.startsWith("image/")) throw new Error("Ce fichier n'est pas une image.");
  if (file.size > 30 * 1024 * 1024) throw new Error("Image trop lourde (30 Mo maximum avant compression).");
  const id = newId();
  if (userId) {
    let { blob, ratio } = await compressImage(file, 1800, 0.82);
    if (blob.size > MAX_UPLOAD_BYTES) ({ blob, ratio } = await compressImage(file, 1280, 0.72));
    if (blob.size <= MAX_UPLOAD_BYTES) {
      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      const path = `${userId}/${id}.${ext}`;
      const { error } = await createClient().storage.from(BUCKET).upload(path, blob, { contentType: blob.type, upsert: false });
      if (!error) {
        const url = await signedUrl(path);
        return { image: { id, path, ratio }, url: url ?? URL.createObjectURL(blob), savedOnAccount: true };
      }
    }
  }
  // sur l'appareil : petit format pour tenir dans le stockage du navigateur (~5 Mo au total)
  const { blob, ratio } = await compressImage(file, 1000, 0.72);
  const data = await blobToDataUrl(blob);
  return { image: { id, data, ratio }, url: data, savedOnAccount: false };
}

export async function signedUrl(path: string): Promise<string | null> {
  try {
    const { data } = await createClient().storage.from(BUCKET).createSignedUrl(path, 60 * 60 * 24 * 7);
    return data?.signedUrl ?? null;
  } catch {
    return null;
  }
}

export async function signedUrls(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length) return {};
  try {
    const { data } = await createClient().storage.from(BUCKET).createSignedUrls(paths, 60 * 60 * 24 * 7);
    const out: Record<string, string> = {};
    for (const row of data ?? []) if (row.path && row.signedUrl) out[row.path] = row.signedUrl;
    return out;
  } catch {
    return {};
  }
}

export async function removeStoredImages(paths: string[]) {
  if (!paths.length) return;
  try { await createClient().storage.from(BUCKET).remove(paths); } catch { /* sans gravité */ }
}

export { newId };
