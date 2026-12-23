import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { updatePassword } from "@/app/(site)/auth/actions";
import { AuthCard } from "@/components/AuthCard";
import { PasswordField } from "@/components/AuthFields";
import { noticeText } from "@/lib/notices";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Nouveau mot de passe | Menta Prépa",
  robots: { index: false },
};

export default async function NewPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/mot-de-passe-oublie?error=reset_link_expired");

  return (
    <AuthCard
      title="Nouveau mot de passe"
      intro={`Il remplacera l’ancien pour le compte ${user.email ?? "connecté"}.`}
      error={noticeText(params.error, "Le mot de passe n’a pas pu être modifié. Réessaie.")}
    >
      <form action={updatePassword} className="grid gap-4">
        <PasswordField autoComplete="new-password" label="Nouveau mot de passe" />
        <button type="submit" className="mt-1 min-h-11 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-strong">
          Enregistrer
        </button>
      </form>
    </AuthCard>
  );
}
