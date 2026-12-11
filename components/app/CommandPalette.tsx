"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Paintbrush, Pause, Play, Search, Sparkles, UserRound, WandSparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useDialog } from "@/lib/useDialog";
import { usePomodoro } from "@/components/PomodoroProvider";
import { PRIMARY_NAV, SECONDARY_NAV } from "./nav";

type Command = { id: string; label: string; group: "Aller à" | "Actions"; icon: LucideIcon; keywords?: string; run: () => void };

const normalize = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/* Palette de commandes (Ctrl K / ⌘K) : aller n'importe où ou lancer une action sans souris. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { running, start, pause } = usePomodoro();
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const ref = useDialog<HTMLDivElement>(open, onClose);

  const commands = useMemo<Command[]>(() => {
    const go = (href: string) => () => router.push(href);
    const ask = query.trim();
    const list: Command[] = [
      ...PRIMARY_NAV.map((item) => ({ id: item.href, label: item.label, group: "Aller à" as const, icon: item.icon, keywords: item.hint, run: go(item.href) })),
      ...SECONDARY_NAV.map((item) => ({ id: item.href, label: item.label, group: "Aller à" as const, icon: item.icon, run: go(item.href) })),
      { id: "/account", label: "Compte et abonnement", group: "Aller à", icon: UserRound, keywords: "profil cursus offre", run: go("/account") },
      running
        ? { id: "focus-pause", label: "Mettre le Focus en pause", group: "Actions", icon: Pause, keywords: "pomodoro minuteur stop", run: () => pause() }
        : { id: "focus-start", label: "Lancer une séance de Focus", group: "Actions", icon: Play, keywords: "pomodoro minuteur concentration", run: () => { start(); router.push("/focus"); } },
      { id: "plan", label: "Générer ou refaire ma semaine", group: "Actions", icon: WandSparkles, keywords: "planning emploi du temps", run: go("/planning#generer") },
      { id: "coach", label: ask ? `Demander au coach : « ${ask} »` : "Poser une question au coach", group: "Actions", icon: Sparkles, keywords: "ia aide question", run: go(ask ? `/coaching?q=${encodeURIComponent(ask)}` : "/coaching") },
      { id: "perso", label: "Personnaliser l’apparence", group: "Actions", icon: Paintbrush, keywords: "theme couleur fond ecran sticker", run: () => window.dispatchEvent(new Event("menta:personnaliser")) },
    ];
    return list;
  }, [router, running, start, pause, query]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return commands;
    return commands.filter((command) => command.id === "coach" || normalize(`${command.label} ${command.keywords ?? ""}`).includes(q));
  }, [commands, query]);

  useEffect(() => { if (open) { setQuery(""); setIndex(0); } }, [open]);
  useEffect(() => { setIndex(0); }, [query]);
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  if (!open) return null;

  const run = (command: Command | undefined) => {
    if (!command) return;
    onClose();
    command.run();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") { event.preventDefault(); setIndex((i) => (i + 1) % Math.max(1, results.length)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setIndex((i) => (i - 1 + results.length) % Math.max(1, results.length)); }
    else if (event.key === "Enter") { event.preventDefault(); run(results[index]); }
  };

  let lastGroup = "";
  return (
    <div className="cmdk-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div ref={ref} className="cmdk" role="dialog" aria-modal="true" aria-label="Rechercher ou lancer une action">
        <div className="cmdk-field">
          <Search className="h-4 w-4 shrink-0 text-muted" />
          <input
            data-autofocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Aller à une page, lancer un Focus, demander au coach…"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmdk-list"
            aria-activedescendant={results[index] ? `cmdk-${results[index].id}` : undefined}
            aria-autocomplete="list"
            className="bg-transparent"
            spellCheck={false}
          />
          <kbd className="kbd">Échap</kbd>
        </div>
        <ul ref={listRef} id="cmdk-list" role="listbox" className="cmdk-list" aria-label="Résultats">
          {results.map((command, i) => {
            const header = command.group !== lastGroup ? command.group : null;
            lastGroup = command.group;
            const Icon = command.icon;
            return (
              <li key={command.id} role="presentation">
                {header ? <p className="cmdk-group" aria-hidden="true">{header}</p> : null}
                <div
                  id={`cmdk-${command.id}`}
                  role="option"
                  aria-selected={i === index}
                  data-index={i}
                  className="cmdk-item"
                  onMouseMove={() => setIndex(i)}
                  onClick={() => run(command)}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{command.label}</span>
                  {i === index ? <CornerDownLeft className="h-3.5 w-3.5 text-muted" /> : null}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
