import type { Config } from "tailwindcss";

/**
 * Revolut-inspired NOJ UI — deep black canvas, bold sans type, hairline borders,
 * elevated cards. Semantic names match legacy usage (canvas, ink, surface-*, hairline).
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#000000",
          soft: "#070707",
          deep: "#000000"
        },
        ink: {
          DEFAULT: "#fafafa",
          primary: "#ffffff",
          active: "#e4e4e7",
          body: "#d4d4d8",
          muted: "#a1a1aa",
          "muted-soft": "#71717a"
        },
        surface: {
          card: "#0f0f0f",
          strong: "#171717",
          /** Featured / inverted panels (light on dark canvas) */
          dark: "#f5f5f5",
          "dark-elevated": "#ebebeb"
        },
        hairline: {
          DEFAULT: "#262626",
          soft: "#1a1a1a",
          strong: "#3f3f3f"
        },
        grade: {
          mint: "#525252",
          peach: "#525252",
          lavender: "#525252",
          sky: "#525252",
          rose: "#525252"
        },
        semantic: {
          error: "#f87171",
          success: "#4ade80"
        },
        "on-primary": "#000000",
        /** Text on light featured surfaces */
        "on-dark": "#0a0a0a",
        "on-dark-soft": "#52525b",
        /** Portal / investor onboarding chips */
        noj: {
          white: "#ffffff",
          black: "#000000",
          line: "#262626",
          dim: "#71717a"
        }
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      fontSize: {
        "display-mega": ["clamp(2.25rem,7vw,4.75rem)", { lineHeight: "1.02", letterSpacing: "-0.045em" }],
        "display-lg": ["clamp(1.875rem,4.5vw,2.75rem)", { lineHeight: "1.08", letterSpacing: "-0.035em" }]
      },
      boxShadow: {
        card: "0 1px 0 rgba(255,255,255,0.06)",
        "card-hover": "0 1px 0 rgba(255,255,255,0.1)",
        lift: "0 24px 80px rgba(0,0,0,0.55)"
      },
      maxWidth: {
        content: "1200px"
      }
    }
  },
  plugins: []
};

export default config;
