"use client";

import Link from "next/link";
import { Menu, Timer, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navItems } from "@/data/siteData";
import { cn } from "@/lib/utils";
import { useDialog } from "@/lib/useDialog";
import { formatPomodoroTime, usePomodoro } from "@/components/PomodoroProvider";

/* Barre flottante identique au « dock » de la page d'accueil immersive :
   pilule sombre centrée, wordmark, liens en mono CAPS, CTA vert citron. */
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false);
  const sheetRef = useDialog<HTMLDivElement>(open, () => setOpen(false), { trap: false });
  const { running, secondsLeft, ready } = usePomodoro();
  const links = navItems.filter((item) => item.href !== "/");

  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <header className={cn("menta-dock", shown && "is-shown")}>
      {/* L'accueil est une page statique : lien classique (rechargement complet) */}
      <a href="/" className="menta-dock-wordmark" onClick={() => setOpen(false)}>Menta Prépa</a>

      <nav className="menta-dock-nav" aria-label="Navigation principale">
        {links.map((item) => (
          <Link key={item.href} href={item.href} aria-current={pathname === item.href || pathname.startsWith(item.href + "/") ? "page" : undefined} className={cn("menta-dock-link", (pathname === item.href || pathname.startsWith(item.href + "/")) && "is-active")}>
            {item.label}
          </Link>
        ))}
      </nav>

      <Link href="/focus" className={cn("menta-dock-focus", pathname === "/focus" && "is-active")} aria-label={ready && running ? `Focus en cours, ${formatPomodoroTime(secondsLeft)} restantes` : "Mode Focus"}>
        {ready && running ? (
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full motion-safe:animate-ping rounded-full bg-accent opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
        ) : (
          <Timer className="h-3.5 w-3.5" />
        )}
        <span className="tabular-nums">{ready && running ? formatPomodoroTime(secondsLeft) : "FOCUS"}</span>
      </Link>

      <Link href="/dashboard" className="menta-dock-cta">Ouvrir Menta</Link>

      <button type="button" aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open} aria-controls="menu-mobile" onClick={() => setOpen((v) => !v)} className="menta-dock-burger">
        {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {open ? (
        <div ref={sheetRef} id="menu-mobile" className="menta-dock-sheet">
          {links.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={pathname === item.href ? "page" : undefined} className={cn("menta-dock-sheet-link", pathname === item.href && "is-active")}>
              {item.label}
            </Link>
          ))}
          <Link href="/focus" onClick={() => setOpen(false)} className="menta-dock-sheet-link">
            {ready && running ? `Focus · ${formatPomodoroTime(secondsLeft)}` : "Focus Pomodoro"}
          </Link>
        </div>
      ) : null}
    </header>
  );
}
