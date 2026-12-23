/**
 * Clés de stockage navigateur propres à chaque compte.
 *
 * Plusieurs comptes peuvent se succéder sur le même navigateur (ordinateur
 * partagé, comptes de test). Toute donnée personnelle gardée en localStorage
 * ou sessionStorage doit donc être rangée sous une clé qui contient l'id du
 * compte connecté, ou « visiteur » sans compte, et ne jamais passer d'un
 * compte à l'autre.
 *
 * L'id est lu de façon synchrone dans le cookie de session Supabase
 * (sb-<projet>-auth-token, éventuellement découpé en .0, .1…). Ce n'est
 * qu'une clé de rangement local : les droits d'accès restent vérifiés par
 * Supabase côté serveur.
 */

export const VISITOR_OWNER = "visiteur";

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function readSignedInUserId(): string | null {
  if (typeof document === "undefined") return null;
  try {
    const chunks = new Map<string, string[]>();
    for (const part of document.cookie.split(";")) {
      const index = part.indexOf("=");
      if (index < 0) continue;
      const name = part.slice(0, index).trim();
      const match = /^(sb-[^=]+-auth-token)(?:\.(\d+))?$/.exec(name);
      if (!match) continue;
      const list = chunks.get(match[1]) || [];
      list[Number(match[2] ?? 0)] = decodeURIComponent(part.slice(index + 1).trim());
      chunks.set(match[1], list);
    }
    for (const list of Array.from(chunks.values())) {
      let raw = list.join("");
      if (!raw) continue;
      if (raw.startsWith("base64-")) raw = decodeBase64Url(raw.slice(7));
      const session = JSON.parse(raw) as { user?: { id?: unknown } } | null;
      const id = session?.user?.id;
      if (typeof id === "string" && id) return id;
    }
  } catch {
    // Cookie illisible : on se comporte comme un visiteur.
  }
  return null;
}

export function currentOwner(): string {
  return readSignedInUserId() || VISITOR_OWNER;
}

/** `${base}:${id du compte}` ou `${base}:visiteur`. */
export function accountKey(base: string, owner: string = currentOwner()) {
  return `${base}:${owner}`;
}

/**
 * Supprime les anciennes clés partagées entre comptes. On ne les recopie
 * dans aucun compte : impossible de savoir à qui elles appartenaient.
 */
export function dropLegacyKeys(keys: string[], storage: "local" | "session" = "local") {
  if (typeof window === "undefined") return;
  try {
    const target = storage === "local" ? window.localStorage : window.sessionStorage;
    for (const key of keys) target.removeItem(key);
  } catch {
    // Stockage indisponible.
  }
}

/**
 * Anciennes clés de progression des quiz, à effacer : v1 sans compte, v2 sans
 * fiche (deux quiz de même longueur partageaient leurs réponses, impossible de
 * savoir à quelle fiche elles appartenaient).
 */
export function dropLegacyQuizKeys() {
  if (typeof window === "undefined") return;
  try {
    const stale: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key && /^menta-active-recall-v[12]:/.test(key)) stale.push(key);
    }
    stale.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Stockage indisponible.
  }
}

/**
 * Clé de progression du quiz d'une fiche pour le compte connecté. L'id de la
 * fiche est indispensable : les ids de questions (q1, q2…) sont les mêmes d'une
 * fiche à l'autre.
 */
export function quizProgressKey(sheetId: string, questionIds: string[], owner: string = currentOwner()) {
  return `menta-active-recall-v3:${owner}:${sheetId}:${questionIds.join("|")}`;
}

/** Efface du navigateur toutes les données rangées sous l'id de ce compte (suppression du compte). */
export function clearAccountStorage(owner: string) {
  if (typeof window === "undefined" || !owner || owner === VISITOR_OWNER) return;
  for (const storage of [window.localStorage, window.sessionStorage]) {
    const keys: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key && key.includes(owner)) keys.push(key);
    }
    keys.forEach((key) => storage.removeItem(key));
  }
}
