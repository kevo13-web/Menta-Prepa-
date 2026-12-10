"use client";

import { PremiumButton } from "@/components/PremiumButton";
import { useSignedIn } from "@/lib/useSignedIn";

/** Bouton de l'offre gratuite : inscription, ou accès à l'espace si l'élève est déjà connecté. */
export function FreePlanButton() {
  const signedIn = useSignedIn();
  return signedIn ? (
    <PremiumButton href="/dashboard" variant="secondary" className="mt-8 w-full">Ouvrir mon tableau de bord</PremiumButton>
  ) : (
    <PremiumButton href="/auth" variant="secondary" className="mt-8 w-full">Créer mon compte</PremiumButton>
  );
}
