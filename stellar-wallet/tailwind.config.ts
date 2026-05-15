import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        graphite: "#374151",
        mist: "#eef2f7",
        stellar: "#2f6fed",
        aqua: "#00a7a7",
        ember: "#d97706",
      },
      boxShadow: {
        soft: "0 18px 55px rgba(17, 24, 39, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
