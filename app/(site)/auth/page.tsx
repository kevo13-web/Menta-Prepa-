import type { Metadata } from "next";
import Link from "next/link";
import { BrainCircuit, Chrome, Lock, Mail } from "lucide-react";
import { signIn, signInWithGoogle, signUp } from "@/app/(site)/auth/actions";
import { CurriculumFields } from "@/components/CurriculumFields";
import { PasswordInput } from "@/components/PasswordInput";
import { Turnstile } from "@/components/Turnstile";
import { noticeText } from "@/lib/notices";

export const metadata: Metadata = {
  title: "Connexion | Menta Prépa",
};

type AuthPageProps = {
  searchParams: Promise<{ error?: string; message?: string }>;
};

function EmailField({ name = "email", autoComplete = "email" }: { name?: string; autoComplete?: string }) {
  return (
    <label className="grid gap-2 text-sm text-frost">
      Email
      <span className="flex items-center gap-2 rounded-[4px] border border-line bg-paper px-3 focus-within:border-mint/60">
        <Mail className="h-4 w-4 text-muted" />
        <input name={name} type="email" required autoComplete={autoComplete} spellCheck={false} autoCapitalize="none" inputMode="email" placeholder="toi@ecole.fr" className="min-h-12 flex-1 bg-transparent text-sm text-frost outline-none placeholder:text-muted" />
      </span>
    </label>
  );
}

function PasswordField({ autoComplete }: { autoComplete: string }) {
  return (
    <div className="grid gap-2 text-sm text-frost">
      <label htmlFor={`password-${autoComplete}`}>Mot de passe</label>
      <span className="flex items-center gap-2 rounded-[4px] border border-line bg-paper px-3 focus-within:border-mint/60">
        <Lock className="h-4 w-4 text-muted" />
        <PasswordInput id={`password-${autoComplete}`} autoComplete={autoComplete} />
      </span>
    </div>
  );
}

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const params = await searchParams;
  const error = noticeText(params.error, "Connexion impossible. Vérifie tes informations et réessaie.");
  const message = noticeText(params.message);

  return (
    <section className="relative min-h-screen overflow-hidden px-4 pb-20 pt-32 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-20 bg-paper" />
      <div className="absolute left-1/2 top-24 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-line blur-3xl" />

      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.88fr_1.12fr] lg:items-start">
        <div className="lg:sticky lg:top-32">
          <Link href="/" className="mb-8 inline-flex items-center gap-2 text-frost">
            <span className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-line bg-surface/70 text-mint">
              <BrainCircuit className="h-5 w-5" />
            </span>
            <span className="font-semibold">Menta Prépa</span>
          </Link>
          <h1 className="display-serif text-balance text-5xl font-medium leading-tight text-frost sm:text-6xl">
            Ton espace de travail, vraiment personnel dès l’inscription.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-muted">
            Menta connaît ton cursus une seule fois, puis l’utilise partout : Planning IA, fiches, quiz, Focus et recommandations.
          </p>
          <div className="mt-8 grid max-w-xl gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {["Progression sauvegardée", "Cursus mémorisé", "Planning personnel"].map((item) => (
              <div key={item} className="rounded-[4px] border border-line bg-surface/65 p-4 text-sm text-frost shadow-sm">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          {error ? (
            <p role="alert" className="rounded-[4px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          ) : null}
          {message ? (
            <p role="status" className="rounded-[4px] border border-line bg-surface px-4 py-3 text-sm text-fg2">{message}</p>
          ) : null}

          <div className="rounded-[4px] border border-line bg-surface/75 p-5 shadow-[0_24px_70px_rgba(var(--c-shade),0.12)] backdrop-blur-xl sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-mint">Déjà inscrit</p>
              <h2 className="display-serif mt-3 text-3xl font-medium text-frost">Se connecter</h2>
            </div>
            <form action={signIn} className="grid gap-4">
              <EmailField />
              <PasswordField autoComplete="current-password" />
              <Turnstile />
              <button type="submit" className="mt-1 min-h-11 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition hover:bg-accent-strong">
                Connexion
              </button>
            </form>
          </div>

          <div className="rounded-[4px] border border-line/14 bg-surface/82 p-5 shadow-[0_24px_70px_rgba(var(--c-shade),0.12)] backdrop-blur-xl sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-info">Nouveau sur Menta</p>
              <h2 className="display-serif mt-3 text-3xl font-medium text-frost">Créer mon compte</h2>
              <p className="mt-2 text-sm leading-6 text-muted">Indique ton cursus maintenant : Menta ne te le redemandera pas dans le Planning IA.</p>
            </div>

            <form action={signUp} className="grid gap-4">
              <EmailField autoComplete="email" />
              <PasswordField autoComplete="new-password" />
              <CurriculumFields />
              <Turnstile />
              <button type="submit" className="min-h-12 rounded-full bg-accent px-5 py-3 text-sm font-bold text-on-accent shadow-[0_12px_30px_rgba(var(--c-info),.23)] transition hover:-translate-y-0.5 hover:bg-accent-strong">
                Créer mon compte Menta
              </button>
            </form>

            <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-muted">
              <span className="h-px flex-1 bg-surface" /> ou <span className="h-px flex-1 bg-surface" />
            </div>

            <form action={signInWithGoogle}>
              <button type="submit" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-line bg-surface/75 text-sm font-semibold text-frost transition hover:bg-surface">
                <Chrome className="h-4 w-4" />
                Continuer avec Google
              </button>
            </form>
            <p className="mt-2 text-center text-[11px] leading-5 text-muted">Lors d’une première connexion Google, Menta te demandera ton cursus juste après l’authentification.</p>

            <p className="mt-6 text-center text-xs leading-5 text-muted">
              En créant un compte, tu acceptes les <Link href="/conditions" className="underline hover:text-frost">conditions d’utilisation</Link> et la <Link href="/confidentialite" className="underline hover:text-frost">politique de confidentialité</Link> de Menta Prépa.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
