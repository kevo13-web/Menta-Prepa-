import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ["var(--font-display)", "Bricolage Grotesque", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      // Noms hérités du thème sombre : ink = fond papier, graphite/aurora = surfaces,
      // frost = texte principal, mint = accent vert sapin, steel = filets.
      colors: {
        ink: "#F8F7F4",
        graphite: "#FFFFFF",
        frost: "#181714",
        muted: "#696358",
        mint: "#1F6B56",
        sage: "#2943A2",
        steel: "#E4DED2",
        aurora: "#FCFBF9",
      },
      boxShadow: {
        glow: "0 18px 50px rgba(40, 34, 24, 0.10)",
        sage: "0 18px 55px rgba(31, 107, 86, 0.10)",
      },
      backgroundImage: {
        "radial-grid": "radial-gradient(circle at top left, rgba(31, 107, 86, 0.06), transparent 34%), linear-gradient(180deg, #F8F7F4 0%, #FAF9F7 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
