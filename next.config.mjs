/** En-têtes de sécurité appliqués à toutes les pages et routes. */
const securityHeaders = [
  // Interdit d'afficher le site dans un cadre d'un autre site (clickjacking).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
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
