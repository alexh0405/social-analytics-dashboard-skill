import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        paper: "#f6f7fb",
        accent: "#6757f5",
      },
    },
  },
  plugins: [],
} satisfies Config;
