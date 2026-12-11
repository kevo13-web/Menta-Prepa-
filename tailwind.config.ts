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
        serif: ["var(--font-serif)", "Source Serif 4", "Georgia", "serif"],
        sans: ["var(--font-sans)", "Schibsted Grotesk", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      // Jetons de couleur (voir app/globals.css). Les derniers sont des noms hérités du thème sombre.
      colors: {
        paper: "rgba(var(--c-paper), <alpha-value>)",
        surface: "rgba(var(--c-surface), <alpha-value>)",
        surface2: "rgba(var(--c-surface2), <alpha-value>)",
        line: "rgba(var(--c-line), <alpha-value>)",
        fg: "rgba(var(--c-fg), <alpha-value>)",
        fg2: "rgba(var(--c-fg2), <alpha-value>)",
        muted: "rgba(var(--c-muted), <alpha-value>)",
        accent: "rgba(var(--c-accent), <alpha-value>)",
        "accent-strong": "rgba(var(--c-accent-strong), <alpha-value>)",
        "on-accent": "rgba(var(--c-on-accent), <alpha-value>)",
        info: "rgba(var(--c-info), <alpha-value>)",
        success: "rgba(var(--c-success), <alpha-value>)",
        warn: "rgba(var(--c-warn), <alpha-value>)",
        sun: "rgba(var(--c-sun), <alpha-value>)",
        shade: "rgba(var(--c-shade), <alpha-value>)",
        ink: "rgba(var(--c-paper), <alpha-value>)",
        graphite: "rgba(var(--c-surface), <alpha-value>)",
        frost: "rgba(var(--c-fg), <alpha-value>)",
        mint: "rgba(var(--c-accent), <alpha-value>)",
        sage: "rgba(var(--c-info), <alpha-value>)",
        steel: "rgba(var(--c-line), <alpha-value>)",
        aurora: "rgba(var(--c-surface2), <alpha-value>)",
      },
      boxShadow: {
        glow: "0 18px 50px rgba(var(--c-shade), 0.12)",
        sage: "0 18px 55px rgba(var(--c-accent), 0.10)",
      },
      backgroundImage: {
        "radial-grid": "radial-gradient(circle at top left, rgba(var(--c-accent), 0.06), transparent 34%), linear-gradient(180deg, rgb(var(--c-paper)) 0%, rgb(var(--c-paper)) 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
