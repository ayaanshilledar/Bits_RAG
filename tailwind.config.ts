import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-arimo)", "sans-serif"],
      },
      colors: {
        primary: "#1A365D", // Deep Blue for Text/Headers
        secondary: "#FDB813", // Professional Yellow for Accents
        background: "#FFFFFF", // Clean White
        surface: "#F7FAFC", // Light Gray for cards
        muted: "#718096", // Gray for secondary text
        border: "#E2E8F0", // Light border
      },
    },
  },
  plugins: [],
};
export default config;

