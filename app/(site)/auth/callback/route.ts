import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  // Seuls les chemins internes sont acceptés (évite une redirection vers un site externe via ?next=//site.com).
  const rawNext = url.searchParams.get("next") ?? "/dashboard";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") && !rawNext.startsWith("/\\") ? rawNext : "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("study_type")
          .eq("id", user.id)
          .maybeSingle();

        if (!profile?.study_type) {
          return NextResponse.redirect(new URL("/account/cursus", url.origin));
        }

        const { data: learner, error: learnerError } = await supabase
          .from("learner_profiles")
          .select("user_id")
          .eq("user_id", user.id)
          .maybeSingle();

        if (!learner && !learnerError) {
          return NextResponse.redirect(new URL("/account/profil-menta?welcome=1", url.origin));
        }
      }
      return NextResponse.redirect(new URL(next, url.origin));
    }
  }

  return NextResponse.redirect(new URL("/auth?error=Impossible de confirmer la connexion", url.origin));
}
