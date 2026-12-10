"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** true si l'élève est connecté, false sinon, null tant qu'on ne sait pas encore. */
export function useSignedIn(): boolean | null {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  useEffect(() => {
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      setSignedIn(false);
      return;
    }
    let active = true;
    void supabase.auth.getSession().then(({ data }) => { if (active) setSignedIn(!!data.session); });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);
  return signedIn;
}
