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
      colors: {
        ink: "#141311",
        graphite: "#201F1C",
        frost: "#F2F1EC",
        muted: "#8F938F",
        mint: "#C6F36B",
        sage: "#8FB4FF",
        steel: "#34312B",
        aurora: "#262420",
      },
      boxShadow: {
        glow: "0 18px 50px rgba(0, 0, 0, 0.35)",
        sage: "0 18px 55px rgba(198, 243, 107, 0.10)",
      },
      backgroundImage: {
        "radial-grid": "radial-gradient(circle at top left, rgba(198,243,107,0.06), transparent 34%), linear-gradient(180deg, #141311 0%, #171715 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
