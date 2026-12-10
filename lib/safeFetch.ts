import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/** Adresse privée, locale, de lien local (métadonnées cloud) ou réservée. */
export function isPrivateAddress(address: string): boolean {
  const ip = address.toLowerCase().replace(/^\[|\]$/g, "");
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateAddress(mapped[1]);
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224
      || (a === 100 && b >= 64 && b <= 127)
      || (a === 169 && b === 254)
      || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168)
      || (a === 192 && b === 0)
      || (a === 198 && (b === 18 || b === 19));
  }
  if (isIP(ip) === 6) {
    return ip === "::" || ip === "::1" || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80") || ip.startsWith("ff");
  }
  return true;
}

async function assertPublicUrl(url: URL) {
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("URL_NOT_ALLOWED");
  if (url.username || url.password) throw new Error("URL_NOT_ALLOWED");
  if (url.port && !["80", "443"].includes(url.port)) throw new Error("URL_NOT_ALLOWED");
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("URL_NOT_ALLOWED");
  const addresses = isIP(host.replace(/^\[|\]$/g, "")) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addresses.length || addresses.some((entry) => isPrivateAddress(entry.address))) throw new Error("URL_NOT_ALLOWED");
}

/**
 * fetch d'une URL fournie par l'élève, sans accès au réseau interne :
 * chaque saut de redirection est revérifié (avant : redirect « follow » sans contrôle).
 */
export async function fetchPublicUrl(rawUrl: string, init: RequestInit = {}, maxRedirects = 4): Promise<{ response: Response; url: URL }> {
  let url = new URL(rawUrl);
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    await assertPublicUrl(url);
    const response = await fetch(url.toString(), { ...init, redirect: "manual" });
    if (response.status >= 300 && response.status < 400 && response.headers.get("location")) {
      url = new URL(response.headers.get("location")!, url);
      continue;
    }
    return { response, url };
  }
  throw new Error("TOO_MANY_REDIRECTS");
}
