import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0F1B33",
        inksoft: "#5A6478",
        cobalt: "#1F4E9C",
        cobaltdark: "#153B79",
        cobaltsoft: "#E8EFFB",
        gold: "#D9A441",
        golddark: "#7D5B13",
        goldsoft: "#FBF1DD",
        green: "#12734A",
        greensoft: "#E7F5EE",
        danger: "#B04730",
        dangersoft: "#FBEAE5",
        appbg: "#F4F6FB",
        appborder: "#E1E6F0",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        xl: "14px",
      },
    },
  },
  plugins: [],
};
export default config;
