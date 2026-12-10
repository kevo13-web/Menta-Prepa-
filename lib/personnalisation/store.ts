"use client";

import { createClient } from "@/lib/supabase/client";
import { DEFAULT_THEME, TOKENS } from "./themes";
import { STORAGE_KEY, type Personnalisation, type StoredImage } from "./types";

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
  for (const t of TOKENS) {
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

export function loadLocal(): Personnalisation | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveLocal(settings: Personnalisation): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    return true;
  } catch {
    // quota dépassé (images trop lourdes) : on garde au moins le thème et les stickers
    try {
      const light = { ...settings, images: settings.images.filter((i) => !i.data) };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(light));
    } catch { /* stockage indisponible */ }
    return false;
  }
}

export function clearLocal() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* rien */ }
}

/** Réglages enregistrés sur le compte, ou null (pas connecté, table absente…). */
export async function loadRemote(): Promise<{ userId: string; settings: Personnalisation | null } | null> {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;
    const { data, error } = await supabase.from("site_customizations").select("settings").eq("user_id", user.id).maybeSingle();
    if (error) return { userId: user.id, settings: null };
    return { userId: user.id, settings: sanitize(data?.settings) };
  } catch {
    return null;
  }
}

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

/** Réduit une image (côté navigateur) : 1600 px maximum, WebP. */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<{ blob: Blob; ratio: number }> {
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
    canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Compression impossible"))), "image/webp", quality),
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

/** Prépare une image importée : envoi dans Supabase si l'élève est connecté, sinon gardée dans le navigateur. */
export async function addImage(file: File, userId: string | null): Promise<{ image: StoredImage; url: string }> {
  if (!file.type.startsWith("image/")) throw new Error("Ce fichier n'est pas une image.");
  if (file.size > 25 * 1024 * 1024) throw new Error("Image trop lourde (25 Mo maximum avant compression).");
  let { blob, ratio } = await compressImage(file);
  if (blob.size > MAX_UPLOAD_BYTES) ({ blob, ratio } = await compressImage(file, 1100, 0.7));
  if (blob.size > MAX_UPLOAD_BYTES) throw new Error("Image trop lourde, même compressée (2 Mo maximum).");
  const id = newId();
  if (userId) {
    const supabase = createClient();
    const path = `${userId}/${id}.webp`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, blob, { contentType: "image/webp", upsert: false });
    if (!error) {
      const url = await signedUrl(path);
      return { image: { id, path, ratio }, url: url ?? URL.createObjectURL(blob) };
    }
    // stockage pas encore prêt : on se rabat sur le navigateur
  }
  const small = blob.size > 400 * 1024 ? (await compressImage(file, 900, 0.7)).blob : blob;
  const data = await blobToDataUrl(small);
  return { image: { id, data, ratio }, url: data };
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
