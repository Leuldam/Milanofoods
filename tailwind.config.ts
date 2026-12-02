import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forest: "#073D2E",
        forestdark: "#03291F",
        ivory: "#FAF7F0",
        gold: "#C99A4A",
      },
      fontFamily: {
        sans: ["Montserrat", "var(--font-inter)", "Inter", "sans-serif"],
        display: [
          "Montserrat",
          "var(--font-outfit)",
          "Outfit",
          "var(--font-inter)",
          "Inter",
          "sans-serif",
        ],
      },
    },
  },
  plugins: []
};
export default config;