import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#0A0A0A",
        soft: "#141414",
        ink: "#F5F5F5",
        muted: "#A3A3A3",
        noj: {
          black: "#080808",
          white: "#fafafa",
          line: "#2a2a2a",
          dim: "#888888"
        }
      },
      fontFamily: {
        noj: ["var(--font-syne)", "ui-sans-serif", "system-ui", "sans-serif"],
        "noj-mono": ["var(--font-dm-mono)", "ui-monospace", "monospace"]
      }
    }
  },
  plugins: []
};

export default config;
