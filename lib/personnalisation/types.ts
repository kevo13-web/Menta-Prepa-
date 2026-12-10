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

/** Thème actif (couleurs seulement), lu avant l'affichage par public/perso-theme.js. */
export const ACTIVE_THEME_KEY = "menta-perso-v1";
/** Réglages complets, un jeu par compte : « menta-perso-v1:<user_id> », ou « :visiteur » sans compte. */
export const SETTINGS_KEY_PREFIX = "menta-perso-v1:";
export const ANON_OWNER = "visiteur";
