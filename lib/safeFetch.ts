import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

/* Plages interdites : réseau privé, local, lien local (métadonnées cloud), réservées,
   et les écritures IPv6 qui désignent en réalité une adresse IPv4
   (::ffff:7f00:1 = 127.0.0.1, NAT64 64:ff9b::, 6to4 2002::, ancienne forme ::a.b.c.d). */
// Deux listes séparées : Node compare une IPv4 aux plages IPv6 sous sa forme ::ffff:a.b.c.d,
// donc une liste commune contenant ::ffff:0:0/96 bloquerait toutes les adresses IPv4.
const blocked4 = new BlockList();
const blocked6 = new BlockList();
const ipv4Ranges: Array<[string, number]> = [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15],
  ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 3],
];
const ipv6Ranges: Array<[string, number]> = [
  ["::", 96], ["::1", 128], ["::ffff:0:0", 96], ["64:ff9b::", 96], ["64:ff9b:1::", 48], ["100::", 64],
  ["2001:db8::", 32], ["2002::", 16], ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8],
];
for (const [net, prefix] of ipv4Ranges) blocked4.addSubnet(net, prefix, "ipv4");
for (const [net, prefix] of ipv6Ranges) blocked6.addSubnet(net, prefix, "ipv6");

/** Adresse privée, locale, de lien local (métadonnées cloud) ou réservée. Toute valeur non IP est refusée. */
export function isPrivateAddress(address: string): boolean {
  const ip = address.toLowerCase().replace(/^\[|\]$/g, "").replace(/%.*$/, "");
  const version = isIP(ip);
  if (version === 4) return blocked4.check(ip, "ipv4");
  if (version === 6) return blocked6.check(ip, "ipv6");
  return true;
}

async function assertPublicUrl(url: URL) {
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("URL_NOT_ALLOWED");
  if (url.username || url.password) throw new Error("URL_NOT_ALLOWED");
  if (url.port && !["80", "443"].includes(url.port)) throw new Error("URL_NOT_ALLOWED");
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("URL_NOT_ALLOWED");
  const bare = host.replace(/^\[|\]$/g, "");
  const addresses = isIP(bare) ? [{ address: bare }] : await lookup(host, { all: true, verbatim: true });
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
      await response.body?.cancel().catch(() => undefined);
      url = new URL(response.headers.get("location")!, url);
      continue;
    }
    return { response, url };
  }
  throw new Error("TOO_MANY_REDIRECTS");
}

/** Lit au plus maxBytes octets du corps ; au-delà, coupe la connexion et lève BODY_TOO_LARGE. */
export async function readLimitedBytes(response: Response, maxBytes: number): Promise<Uint8Array> {
  const declared = Number(response.headers.get("content-length") || 0);
  if (declared && declared > maxBytes) {
    await response.body?.cancel().catch(() => undefined);
    throw new Error("BODY_TOO_LARGE");
  }
  if (!response.body) return new Uint8Array();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => undefined);
      throw new Error("BODY_TOO_LARGE");
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.byteLength; }
  return out;
}
