import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#0A0A0A",
        soft: "#141414",
        ink: "#F5F5F5",
        muted: "#A3A3A3"
      }
    }
  },
  plugins: []
};

export default config;
