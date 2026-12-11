"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LogIn, Paintbrush, Search, Tag, UserRound } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPomodoroTime, usePomodoro } from "@/components/PomodoroProvider";
import { CommandPalette } from "./CommandPalette";
import { PRIMARY_NAV, SECONDARY_NAV, activeHref } from "./nav";
import { useAccount } from "./useAccount";

/* Coquille de l'espace de travail :
   · barre latérale fixe (ordinateur) avec les cinq piliers ;
   · barre du haut + onglets en bas (téléphone) ;
   · palette de commandes Ctrl K / ⌘K partout. */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const active = activeHref(pathname);
  const account = useAccount();
  const { running, secondsLeft, ready, phase } = usePomodoro();
  const [palette, setPalette] = useState(false);
  const [isMac, setIsMac] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform));
    document.documentElement.dataset.shell = "app";
    return () => { delete document.documentElement.dataset.shell; };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPalette((open) => !open);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* après une navigation, le focus va au titre de la nouvelle page (lecteurs d'écran) */
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const heading = mainRef.current?.querySelector<HTMLElement>("h1");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
  }, [pathname]);

  const timer = ready && running ? formatPomodoroTime(secondsLeft) : null;
  const shortcut = isMac ? "⌘K" : "Ctrl K";

  return (
    <div className="app-shell">
      <aside className="app-sidebar" aria-label="Espace de travail">
        <Link href="/dashboard" className="app-brand">
          Menta<span>Prépa</span>
        </Link>

        <button type="button" className="app-search" onClick={() => setPalette(true)} aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}>
          <Search className="h-4 w-4" />
          <span className="flex-1 text-left">Rechercher, agir</span>
          <kbd className="kbd">{shortcut}</kbd>
        </button>

        <nav aria-label="Navigation principale" className="app-nav">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.href;
            return (
              <Link key={item.href} href={item.href} className={cn("app-nav-link", isActive && "is-active")} aria-current={isActive ? "page" : undefined}>
                <Icon className="h-[18px] w-[18px]" />
                <span className="flex-1">{item.label}</span>
                {item.href === "/focus" && timer ? (
                  <span className={cn("app-nav-timer", phase !== "work" && "is-break")} aria-label={`${timer} restantes`}>{timer}</span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="app-nav-section">
          <p className="app-nav-heading">Raccourcis</p>
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.href;
            return (
              <Link key={item.href} href={item.href} className={cn("app-nav-link is-quiet", isActive && "is-active")} aria-current={isActive ? "page" : undefined}>
                <Icon className="h-[18px] w-[18px]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="app-sidebar-foot">
          <button type="button" className="app-nav-link is-quiet" onClick={() => window.dispatchEvent(new Event("menta:personnaliser"))}>
            <Paintbrush className="h-[18px] w-[18px]" />
            <span>Personnaliser</span>
          </button>
          <Link href="/tarifs" className="app-nav-link is-quiet">
            <Tag className="h-[18px] w-[18px]" />
            <span>Offres</span>
          </Link>
          {account.status === "anonymous" ? (
            <Link href="/auth" className="app-account is-cta">
              <LogIn className="h-4 w-4" />
              <span>Se connecter</span>
            </Link>
          ) : (
            <Link href="/account" className={cn("app-account", active === "/account" && "is-active")} aria-current={active === "/account" ? "page" : undefined}>
              <span className="app-avatar" aria-hidden="true">{account.status === "signed" ? account.name.slice(0, 1).toUpperCase() : ""}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-fg">{account.status === "signed" ? account.name : "Mon compte"}</span>
                <span className="block truncate text-xs text-muted">Compte et abonnement</span>
              </span>
            </Link>
          )}
        </div>
      </aside>

      <header className="app-topbar">
        <Link href="/dashboard" className="app-brand">
          Menta<span>Prépa</span>
        </Link>
        <div className="flex items-center gap-1">
          <button type="button" className="app-icon-btn" onClick={() => setPalette(true)} aria-label="Rechercher ou lancer une action">
            <Search className="h-[18px] w-[18px]" />
          </button>
          <button type="button" className="app-icon-btn" onClick={() => window.dispatchEvent(new Event("menta:personnaliser"))} aria-label="Personnaliser l’apparence">
            <Paintbrush className="h-[18px] w-[18px]" />
          </button>
          <Link href={account.status === "anonymous" ? "/auth" : "/account"} className="app-icon-btn" aria-label={account.status === "anonymous" ? "Se connecter" : "Mon compte"}>
            <UserRound className="h-[18px] w-[18px]" />
          </Link>
        </div>
      </header>

      <main ref={mainRef} id="contenu" tabIndex={-1} className="app-main">
        <div key={pathname} className="app-page-enter">{children}</div>
      </main>

      <nav className="app-tabbar" aria-label="Navigation principale">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn("app-tab", isActive && "is-active")} aria-current={isActive ? "page" : undefined}>
              <Icon className="h-5 w-5" />
              <span>{item.href === "/focus" && timer ? timer : item.label}</span>
            </Link>
          );
        })}
      </nav>

      <CommandPalette open={palette} onClose={() => setPalette(false)} />
    </div>
  );
}
