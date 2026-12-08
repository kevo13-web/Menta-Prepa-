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
        ink: "#0D0F14",
        graphite: "#161A22",
        frost: "#E7E9F0",
        muted: "#9AA3B5",
        mint: "#C6F36B",
        sage: "#8FB4FF",
        steel: "#2A303C",
        aurora: "#1D222C",
      },
      boxShadow: {
        glow: "0 18px 50px rgba(0, 0, 0, 0.35)",
        sage: "0 18px 55px rgba(198, 243, 107, 0.10)",
      },
      backgroundImage: {
        "radial-grid": "radial-gradient(circle at top left, rgba(198,243,107,0.06), transparent 34%), linear-gradient(180deg, #0D0F14 0%, #11141B 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
