import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        "background-alt": "var(--background-alt)",
        foreground: "var(--foreground)",
        border: "var(--border)",
        "border-glow": "var(--border-glow)",
        card: "var(--card)",
        "card-foreground": "var(--card-foreground)",
        muted: "var(--muted)",
        "muted-background": "var(--muted-background)",
        primary: {
          DEFAULT: "#0066FF", // Electric Blue primary actions
          hover: "#0052CC",
          glow: "rgba(0, 102, 255, 0.35)",
          50: "#EBF3FF",
          100: "#D6E7FF",
          400: "#3385FF",
          500: "#0066FF",
          600: "#0052CC",
          700: "#003D99",
        },
        accent: {
          DEFAULT: "#00E5FF", // Neon Cyan accents
          hover: "#00C8E0",
          glow: "rgba(0, 229, 255, 0.25)",
        },
        brand: {
          black: "#000000",
          alt: "#05070A",
          card: "#0D1117",
          blue: "#0066FF",
          cyan: "#00E5FF",
          white: "#FFFFFF",
          muted: "#8B949E",
        },
        surface: {
          50: "#F6F8FA",
          100: "#EEF2F6",
          200: "#D0D7DE",
          800: "#161B22",
          900: "#0D1117",
          950: "#05070A",
          black: "#000000",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out forwards",
        "pulse-subtle": "pulseSubtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSubtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
      },
    },
  },
  plugins: [],
};

export default config;

