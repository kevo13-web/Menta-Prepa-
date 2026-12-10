import type { Mode, TokenVars } from "./themes";

export type WallItem = {
  id: string;
  kind: "sticker" | "image";
  emoji?: string;
  imageId?: string;
  /** position du centre, en fraction de la largeur / hauteur de l'écran */
  x: number;
  y: number;
  /** taille en vmin */
  size: number;
  /** rotation en degrés */
  rot: number;
};

export type StoredImage = {
  id: string;
  /** chemin dans le bucket Supabase « site-perso » (élève connecté) */
  path?: string;
  /** image compressée en data URL (visiteur sans compte) */
  data?: string;
  ratio: number;
};

export type Personnalisation = {
  v: 1;
  themeId: string;
  custom?: { accent: string; mode: Mode };
  mode: Mode;
  vars: TokenVars;
  items: WallItem[];
  images: StoredImage[];
  /** image utilisée comme fond d'écran plein écran */
  wallpaper?: { imageId: string; veil: number };
  updatedAt: number;
};

export const STORAGE_KEY = "menta-perso-v1";
