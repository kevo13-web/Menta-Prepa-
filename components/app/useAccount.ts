"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type AccountInfo = { status: "loading" } | { status: "anonymous" } | { status: "signed"; name: string; email: string };

/* Lecture locale de la session (aucun appel réseau) : sert à l'affichage de la coquille. */
export function useAccount(): AccountInfo {
  const [info, setInfo] = useState<AccountInfo>({ status: "loading" });
  useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      setInfo({ status: "anonymous" });
      return;
    }
    const apply = (user: { email?: string; user_metadata?: Record<string, unknown> } | null | undefined) => {
      if (!user) return setInfo({ status: "anonymous" });
      const full = typeof user.user_metadata?.full_name === "string" ? (user.user_metadata.full_name as string) : "";
      const email = user.email ?? "";
      setInfo({ status: "signed", name: full.trim() || email.split("@")[0] || "Mon compte", email });
    };
    let active = true;
    void supabase.auth.getSession().then(({ data }) => { if (active) apply(data.session?.user); });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => apply(session?.user));
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);
  return info;
}
