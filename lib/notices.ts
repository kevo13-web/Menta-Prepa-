import { getCpgePrograms } from "@/data/cpgePrograms";

/*
 * Messages affichés en haut des pages à partir de l'URL (?error=, ?message=).
 * Seuls des textes écrits ici (ou produits par la validation du cursus) sont affichés :
 * un lien piégé ne peut plus faire apparaître un texte quelconque sur le vrai site.
 */

export const NOTICES: Record<string, string> = {
  // connexion et inscription
  invalid_credentials: "Email ou mot de passe incorrect.",
  email_not_confirmed: "Confirme d’abord ton adresse email : le lien t’a été envoyé à l’inscription.",
  user_already_exists: "Un compte existe déjà avec cet email. Connecte-toi.",
  weak_password: "Mot de passe trop faible : au moins 8 caractères, avec des lettres et des chiffres.",
  rate_limited: "Trop de tentatives. Patiente quelques minutes avant de réessayer.",
  captcha_failed: "La vérification anti-robot a échoué. Recharge la page et réessaie.",
  signup_disabled: "Les inscriptions sont momentanément fermées.",
  callback_failed: "Impossible de confirmer la connexion. Le lien a peut-être expiré : reconnecte-toi.",
  google_failed: "Connexion Google impossible pour le moment.",
  auth_failed: "Connexion impossible. Vérifie tes informations et réessaie.",
  same_password: "Choisis un mot de passe différent de l’ancien.",
  reset_link_expired: "Ce lien n’est plus valable. Demande un nouveau lien, puis ouvre-le dans le même navigateur.",
  reset_failed: "L’envoi a échoué. Vérifie l’adresse et réessaie.",
  // messages d'information
  reset_sent: "Si un compte existe avec cette adresse, un email vient de partir. Ouvre le lien dans ce même navigateur, et pense à regarder dans les indésirables.",
  signup_ok: "Compte créé. Vérifie ton email pour confirmer ton inscription.",
  login_required: "Connecte-toi avant de choisir ton abonnement.",
  account_deleted: "Ton compte et toutes tes données ont été supprimés.",
  // cursus et mémoire
  curriculum_save_failed: "Impossible d’enregistrer le cursus.",
  deadline_invalid: "Indique un intitulé et une date à venir.",
};

/** Messages fixes de la validation du cursus (app/(site)/auth/actions.ts). */
const CURRICULUM_MESSAGES = new Set([
  "Choisis ton type d’études.",
  "Choisis ta classe au lycée.",
  "Précise ta voie ou ta filière au lycée.",
  "Une spécialité sélectionnée n’est pas reconnue.",
  "En première générale, sélectionne exactement 3 spécialités.",
  "En terminale générale, sélectionne exactement 2 spécialités.",
  "En seconde, tu peux indiquer au maximum 3 spécialités envisagées.",
  "Choisis précisément ta classe préparatoire.",
  "Une option CPGE sélectionnée n’est pas reconnue pour cette filière.",
  "Précise ta filière et ton année.",
  "Cursus invalide",
]);

let groupLabels: Set<string> | null = null;
function knownGroupLabel(label: string) {
  if (!groupLabels) groupLabels = new Set(getCpgePrograms().flatMap((program) => (program.optionGroups || []).map((group) => group.label)));
  return groupLabels.has(label);
}

function isCurriculumMessage(text: string) {
  if (CURRICULUM_MESSAGES.has(text)) return true;
  const match = text.match(/^(?:Complète|Trop de choix ont été sélectionnés dans|Choisis une seule réponse dans) « (.{1,120}) »/);
  return Boolean(match && knownGroupLabel(match[1]));
}

/** Texte à afficher pour un paramètre d'URL, ou null s'il n'est pas reconnu. */
export function noticeText(value: string | undefined | null, fallback: string | null = null): string | null {
  if (!value) return null;
  if (Object.hasOwn(NOTICES, value)) return NOTICES[value];
  if (isCurriculumMessage(value)) return value;
  return fallback;
}

/** Code d'erreur Supabase Auth → clé de NOTICES. */
export function authErrorCode(error: { code?: string; status?: number; message?: string } | null | undefined): string {
  const code = error?.code || "";
  if (code === "invalid_credentials") return "invalid_credentials";
  if (code === "email_not_confirmed") return "email_not_confirmed";
  if (code === "user_already_exists" || code === "email_exists") return "user_already_exists";
  if (code === "weak_password") return "weak_password";
  if (code === "same_password") return "same_password";
  if (code.startsWith("over_") || error?.status === 429) return "rate_limited";
  if (code === "captcha_failed") return "captcha_failed";
  if (code === "signup_disabled") return "signup_disabled";
  return "auth_failed";
}
