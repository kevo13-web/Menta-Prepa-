/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      // Page d'accueil immersive (template « Site Immersif », fichiers dans public/)
      beforeFiles: [{ source: "/", destination: "/immersif.html" }],
    };
  },
};

export default nextConfig;
