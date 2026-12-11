import {
  BookOpenText,
  CalendarRange,
  FilePlus2,
  Layers,
  MessagesSquare,
  Sunrise,
  Timer,
  type LucideIcon,
} from "lucide-react";

export type AppNavItem = { href: string; label: string; icon: LucideIcon; hint?: string };

/* Les cinq piliers du travail quotidien, dans l'ordre d'une journée. */
export const PRIMARY_NAV: AppNavItem[] = [
  { href: "/dashboard", label: "Aujourd’hui", icon: Sunrise, hint: "Ta journée et ta prochaine séance" },
  { href: "/planning", label: "Planning", icon: CalendarRange, hint: "Semaine, échéances, rééquilibrage" },
  { href: "/fiches", label: "Révisions", icon: Layers, hint: "Fiches, cartes du jour et quiz" },
  { href: "/coaching", label: "Coach", icon: MessagesSquare, hint: "Ton coach pédagogique IA" },
  { href: "/focus", label: "Focus", icon: Timer, hint: "Minuteur et concentration" },
];

export const SECONDARY_NAV: AppNavItem[] = [
  { href: "/fiches/creer", label: "Créer une fiche", icon: FilePlus2 },
  { href: "/conseils", label: "Méthodes", icon: BookOpenText },
];

const ALL = [...PRIMARY_NAV, ...SECONDARY_NAV, { href: "/account", label: "Compte", icon: Sunrise }];

/** Lien actif = le plus long préfixe qui correspond (/fiches/creer l'emporte sur /fiches). */
export function activeHref(pathname: string) {
  let best = "";
  for (const item of ALL) {
    if ((pathname === item.href || pathname.startsWith(item.href + "/")) && item.href.length > best.length) best = item.href;
  }
  return best;
}
