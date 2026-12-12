const supabaseOrigin = (() => {
  try { return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "").origin; } catch { return "https://*.supabase.co"; }
})();
const isDev = process.env.NODE_ENV === "development";
// Barre d'outils Vercel, présente seulement sur les aperçus.
const vercelLive = process.env.VERCEL_ENV === "preview" ? " https://vercel.live" : "";

/* Politique de sécurité du contenu : le navigateur refuse tout script, image, police
   ou connexion vers un domaine non listé. Une injection de script ne pourrait donc
   ni charger de code externe ni envoyer la session de l'élève ailleurs.
   'unsafe-inline' reste nécessaire pour les scripts que Next.js insère dans la page. */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com${vercelLive}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  `img-src 'self' data: blob: https://images.unsplash.com ${supabaseOrigin}${vercelLive}`,
  `connect-src 'self' ${supabaseOrigin} ${supabaseOrigin.replace("https://", "wss://")}${vercelLive}`,
  `frame-src https://challenges.cloudflare.com${vercelLive}`,
  "media-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

/** En-têtes de sécurité appliqués à toutes les pages et routes. */
const securityHeaders = [
  // Interdit d'afficher le site dans un cadre d'un autre site (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=(self)" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    return {
      // Page d'accueil immersive (template « Site Immersif », fichiers dans public/)
      beforeFiles: [{ source: "/", destination: "/immersif.html" }],
    };
  },
};

export default nextConfig;
