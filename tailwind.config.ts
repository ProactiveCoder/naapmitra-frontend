import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#16171B", soft: "#3B4049", mute: "#666D7A" },
        paper: { DEFAULT: "#F6F7F9", card: "#FFFFFF", line: "#E1E4EA" },
        brand: { DEFAULT: "#22306B", deep: "#182350", soft: "#EDF0F8" },
        // Measuring-tape yellow: precision accent for primary actions & focus
        tape: { DEFAULT: "#F4C430", deep: "#D4A314", wash: "#FFF6D6" },
        verified: { DEFAULT: "#2F6B4F", wash: "#E3F1EA" },
        danger: { DEFAULT: "#A3293D", wash: "#F9E6EA" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Inter Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: { card: "12px" },
    },
  },
  plugins: [],
};
export default config;
