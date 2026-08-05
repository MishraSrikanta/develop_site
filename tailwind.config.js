import containerQueries from "@tailwindcss/container-queries";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // app-chrome surfaces — backed by CSS vars so the builder UI can switch
        // between a refined dark and a clean light (white) appearance.
        ink: {
          950: "var(--ink-950)",
          900: "var(--ink-900)",
          850: "var(--ink-850)",
          800: "var(--ink-800)",
          700: "var(--ink-700)",
          600: "var(--ink-600)",
        },
        // app-chrome text — overridden per theme too
        slate: {
          100: "var(--tx-100)",
          200: "var(--tx-200)",
          300: "var(--tx-300)",
          400: "var(--tx-400)",
          500: "var(--tx-500)",
          600: "var(--tx-600)",
        },
        brand: {
          DEFAULT: "#6366f1",
          400: "#818cf8",
          500: "#6366f1",
          600: "#4f46e5",
        },
        accent: "#a78bfa",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(109,94,252,.4), 0 8px 40px -8px rgba(109,94,252,.5)",
      },
      keyframes: {
        aurora: {
          "0%,100%": { transform: "translate(0,0) scale(1)" },
          "50%": { transform: "translate(-5%,5%) scale(1.2)" },
        },
      },
      animation: {
        aurora: "aurora 12s ease-in-out infinite",
      },
    },
  },
  plugins: [containerQueries],
};
