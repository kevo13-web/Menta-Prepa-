"use client";

import Link from "next/link";
import { Menu, Timer, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navItems } from "@/data/siteData";
import { cn } from "@/lib/utils";
import { PremiumButton } from "@/components/PremiumButton";
import { formatPomodoroTime, usePomodoro } from "@/components/PomodoroProvider";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { running, secondsLeft, ready } = usePomodoro();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[#E7E9F0]/10 bg-[#12151B]/82 backdrop-blur-2xl">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-end gap-2" onClick={() => setOpen(false)}>
          <span className="display-serif text-2xl font-semibold italic text-[#C8CDD6]">Menta</span>
          <span className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.35em] text-[#929BAD]">Prépa</span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={cn("rounded-full px-3 py-2 text-sm text-[#9CA4B4] transition hover:-translate-y-0.5 hover:bg-[#15191F] hover:text-[#C3C8D1]", pathname === item.href && "bg-[#15191F] text-[#C3C8D1]")}>{item.label}</Link>
          ))}
          <Link href="/focus" className={cn("ml-1 inline-flex items-center gap-1.5 rounded-full border border-[#2A303C]/30 bg-gradient-to-r from-[#12151B] to-[#12161C] px-3 py-2 text-sm font-semibold text-[#AAB1BF] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md", pathname === "/focus" && "ring-2 ring-[#2A303C]/25")}>
            {ready && running ? (
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4CB396] opacity-60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#4DB295]" />
              </span>
            ) : (
              <Timer className="h-4 w-4" />
            )}
            {ready && running ? formatPomodoroTime(secondsLeft) : "Focus"}
          </Link>
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/account" className="text-sm font-medium text-[#9BA3B4] transition hover:text-[#C3C8D1]">Mon compte</Link>
          <PremiumButton href="/tarifs" className="min-h-10 px-4 py-2">Voir les offres</PremiumButton>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {ready && running ? (
            <Link
              href="/focus"
              onClick={() => setOpen(false)}
              aria-label={`Focus en cours, ${formatPomodoroTime(secondsLeft)} restantes`}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#2A303C]/55 bg-[#13171D]/90 px-3 text-xs font-bold tabular-nums text-[#B5BBC7]"
            >
              <span className="h-2 w-2 rounded-full bg-[#4DB295]" />
              {formatPomodoroTime(secondsLeft)}
            </Link>
          ) : null}
          <button type="button" aria-label="Ouvrir le menu" onClick={() => setOpen((value) => !value)} className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E9F0]/15 bg-[#161A22]/65 text-[#C3C8D1] shadow-sm">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open ? (
        <div className="border-t border-[#E7E9F0]/10 bg-[#12151B]/96 px-4 py-4 backdrop-blur-2xl lg:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {navItems.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={cn("rounded-xl px-3 py-3 text-sm text-[#9CA4B4] transition hover:bg-[#15191F] hover:text-[#C3C8D1]", pathname === item.href && "bg-[#15191F] text-[#C3C8D1]")}>{item.label}</Link>)}
            <Link href="/focus" onClick={() => setOpen(false)} className={cn("inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#12151B] to-[#12161C] px-3 py-3 text-sm font-semibold text-[#AAB1BF]", pathname === "/focus" && "ring-2 ring-[#2A303C]/25")}>
              <Timer className="h-4 w-4" /> {ready && running ? `Focus · ${formatPomodoroTime(secondsLeft)}` : "Focus Pomodoro"}
            </Link>
            <Link href="/account" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm text-[#9CA4B4] transition hover:bg-[#15191F] hover:text-[#C3C8D1]">Mon compte</Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
