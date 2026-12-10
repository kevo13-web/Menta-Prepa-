// Thèmes de couleur proposés à l'élève. Chaque jeton est un triplet « r, g, b »
// appliqué sur <html> sous la forme --c-<jeton> (voir app/globals.css).

export const TOKENS = [
  "paper", "surface", "surface2", "line", "fg", "fg2", "muted",
  "accent", "accent-strong", "on-accent", "info", "success", "warn", "sun", "shade",
] as const;
export type Token = (typeof TOKENS)[number];
export type TokenVars = Record<Token, string>;
export type Mode = "light" | "dark";

export type Theme = { id: string; name: string; mode: Mode; vars: TokenVars };

const LIGHT_BASE = {
  paper: "248, 247, 244", surface: "255, 255, 255", surface2: "243, 241, 236", line: "228, 222, 210",
  fg: "24, 23, 20", fg2: "55, 52, 46", muted: "105, 99, 88",
  info: "49, 80, 194", success: "28, 132, 104", warn: "194, 85, 46", sun: "158, 116, 18", shade: "40, 34, 24",
};
const DARK_BASE = {
  paper: "20, 21, 23", surface: "30, 31, 34", surface2: "38, 40, 43", line: "54, 56, 60",
  fg: "240, 240, 238", fg2: "205, 205, 200", muted: "150, 152, 150",
  info: "143, 180, 255", success: "88, 214, 177", warn: "255, 140, 107", sun: "255, 214, 101", shade: "0, 0, 0",
};

export const THEMES: Theme[] = [
  { id: "papier", name: "Papier et sapin", mode: "light", vars: { ...LIGHT_BASE, accent: "31, 107, 86", "accent-strong": "24, 88, 70", "on-accent": "248, 247, 244" } },
  { id: "ocean", name: "Océan", mode: "light", vars: { ...LIGHT_BASE, accent: "30, 94, 168", "accent-strong": "23, 75, 135", "on-accent": "248, 247, 244" } },
  { id: "lavande", name: "Lavande", mode: "light", vars: { ...LIGHT_BASE, accent: "104, 77, 190", "accent-strong": "84, 60, 160", "on-accent": "248, 247, 244" } },
  { id: "framboise", name: "Framboise", mode: "light", vars: { ...LIGHT_BASE, accent: "176, 58, 104", "accent-strong": "146, 44, 85", "on-accent": "248, 247, 244" } },
  { id: "menthe", name: "Menthe nocturne", mode: "dark", vars: {
    paper: "16, 21, 20", surface: "26, 34, 33", surface2: "33, 43, 41", line: "41, 54, 51",
    fg: "237, 241, 240", fg2: "200, 212, 209", muted: "130, 160, 154",
    accent: "126, 221, 181", "accent-strong": "152, 232, 198", "on-accent": "16, 21, 20",
    info: "141, 179, 245", success: "111, 201, 201", warn: "239, 161, 132", sun: "232, 200, 115", shade: "0, 0, 0" } },
  { id: "ambre", name: "Encre et ambre", mode: "dark", vars: {
    paper: "15, 17, 24", surface: "24, 28, 39", surface2: "30, 35, 49", line: "38, 44, 62",
    fg: "250, 250, 252", fg2: "205, 210, 225", muted: "128, 141, 177",
    accent: "243, 181, 98", "accent-strong": "247, 200, 135", "on-accent": "15, 17, 24",
    info: "147, 168, 255", success: "111, 208, 180", warn: "240, 140, 112", sun: "243, 199, 102", shade: "0, 0, 0" } },
  { id: "citron", name: "Citron (ancien)", mode: "dark", vars: {
    paper: "20, 19, 17", surface: "32, 31, 28", surface2: "38, 36, 32", line: "52, 49, 43",
    fg: "242, 241, 236", fg2: "200, 198, 192", muted: "143, 147, 143",
    accent: "198, 243, 107", "accent-strong": "212, 247, 138", "on-accent": "20, 19, 17",
    info: "143, 180, 255", success: "88, 214, 177", warn: "255, 140, 107", sun: "255, 214, 101", shade: "0, 0, 0" } },
];

export const DEFAULT_THEME = THEMES[0];

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) || 0) as [number, number, number];
};
const luminance = ([r, g, b]: number[]) => {
  const f = (x: number) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const triplet = (c: number[]) => c.join(", ");

/** Thème « à ta couleur » : base claire ou sombre + l'accent choisi par l'élève. */
export function customTheme(accentHex: string, mode: Mode): Theme {
  const accent = hexToRgb(accentHex);
  const base = mode === "light" ? LIGHT_BASE : DARK_BASE;
  const strong = mode === "light" ? mix(accent, [0, 0, 0], 0.18) : mix(accent, [255, 255, 255], 0.2);
  const onAccent = luminance(accent) > 0.4 ? [20, 20, 18] : [250, 250, 248];
  // fond très légèrement teinté par l'accent, pour que le choix se sente partout
  const paper = mix(base.paper.split(", ").map(Number), accent, mode === "light" ? 0.04 : 0.05);
  return {
    id: "perso", name: "À ta couleur", mode,
    vars: { ...base, paper: triplet(paper), accent: triplet(accent), "accent-strong": triplet(strong), "on-accent": triplet(onAccent) },
  };
}

export const tripletToHex = (t: string) =>
  "#" + t.split(",").map((v) => Number(v).toString(16).padStart(2, "0")).join("");
