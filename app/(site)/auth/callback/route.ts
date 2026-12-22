import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  // Seuls les chemins internes sont acceptés : on construit l'URL puis on compare l'origine
  // (le test sur le texte laissait passer « /<tabulation>/site.com », que le navigateur lit comme //site.com).
  const rawNext = url.searchParams.get("next") ?? "/dashboard";
  let next = "/dashboard";
  if (rawNext.startsWith("/")) {
    try {
      const target = new URL(rawNext, url.origin);
      if (target.origin === url.origin) next = `${target.pathname}${target.search}`;
    } catch { /* chemin invalide : tableau de bord */ }
  }

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Lien « mot de passe oublié » : auth-js le signale à l'échange du code (champ absent de ses types).
      if ((data as { redirectType?: string | null }).redirectType === "recovery") {
        return NextResponse.redirect(new URL("/auth/nouveau-mot-de-passe", url.origin));
      }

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

  return NextResponse.redirect(new URL("/auth?error=callback_failed", url.origin));
}
