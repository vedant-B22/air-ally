import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "media",
  theme: {
    extend: {
      colors: {
        aqi: {
          good: "#0d9488", // Teal 600
          moderate: "#d97706", // Amber 600
          sensitive: "#ea580c", // Orange 600
          unhealthy: "#dc2626", // Red 600
          veryUnhealthy: "#7c3aed", // Violet 600
          hazardous: "#7f1d1d", // Red 900 / Maroon
        },
      },
    },
  },
  plugins: [],
};
export default config;
