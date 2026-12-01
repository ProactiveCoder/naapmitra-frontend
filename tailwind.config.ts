import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#111827", soft: "#374151", mute: "#6b7280" },
        paper: { DEFAULT: "#f6f7f9", card: "#ffffff", line: "#e3e6ec" },
        // measuring-tape yellow: the one loud colour, used for primary actions and focus
        tape: { DEFAULT: "#f2c200", deep: "#c79e00", wash: "#fff7d1" },
        verified: { DEFAULT: "#0f766e", wash: "#d9f2ee" },
        danger: { DEFAULT: "#b42318", wash: "#fde8e6" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"Inter Variable"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: { card: "10px" },
    },
  },
  plugins: [],
};
export default config;
