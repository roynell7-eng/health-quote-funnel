import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17202a",
        moss: "#4d6b53",
        mint: "#d9ede0",
        clay: "#b45f45",
        paper: "#f8f6f1"
      },
      boxShadow: {
        panel: "0 18px 48px rgba(23, 32, 42, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
