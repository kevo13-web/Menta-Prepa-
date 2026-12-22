import type { Metadata } from "next";
import { requestPasswordReset } from "@/app/(site)/auth/actions";
import { AuthCard } from "@/components/AuthCard";
import { EmailField } from "@/components/AuthFields";
import { Turnstile } from "@/components/Turnstile";
import { noticeText } from "@/lib/notices";

export const metadata: Metadata = {
  title: "Mot de passe oublié | Menta Prépa",
  robots: { index: false },
};

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string; message?: string }> }) {
  const params = await searchParams;
  return (
    <AuthCard
      title="Mot de passe oublié"
      intro="Indique l’adresse de ton compte : tu recevras un lien pour choisir un nouveau mot de passe."
      error={noticeText(params.error, "L’envoi a échoué. Vérifie l’adresse et réessaie.")}
      message={noticeText(params.message)}
    >
      <form action={requestPasswordReset} className="grid gap-4">
        <EmailField />
        <Turnstile />
        <button type="submit" className="mt-1 min-h-11 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-strong">
          Recevoir le lien
        </button>
        {/* lien classique : le contrôle anti-robot de la page de connexion se recharge */}
        <a href="/auth" className="justify-self-center py-1 text-sm text-muted underline underline-offset-2 hover:text-frost">Retour à la connexion</a>
      </form>
    </AuthCard>
  );
}
