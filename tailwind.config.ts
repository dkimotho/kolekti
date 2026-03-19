import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary — Deep Forest Green
        forest: {
          50: "#E8F5EE",
          100: "#C5E6D3",
          200: "#9FD4B5",
          300: "#78C297",
          400: "#5AB47F",
          500: "#3DA668",
          600: "#2D8A53",
          700: "#1E6B3E",
          800: "#144D2D",
          900: "#0D3D2B",
          950: "#082A1D",
        },
        // Accent — Warm Gold
        gold: {
          50: "#FBF6E9",
          100: "#F5EAC8",
          200: "#EEDCA3",
          300: "#E4CA78",
          400: "#D9B84F",
          500: "#C9A84C",
          600: "#B8933A",
          700: "#9A7A2E",
          800: "#7C6224",
          900: "#5E4A1B",
        },
        // Background — Cream/Off-white
        cream: {
          50: "#FDFCFA",
          100: "#FAF7F2",
          200: "#F5F0E8",
          300: "#EDE5D8",
          400: "#E2D6C4",
          500: "#D4C4AC",
        },
        // Semantic — Asset colors
        asset: {
          gold: "#C9A84C",
          btc: "#F7931A",
          eth: "#627EEA",
        },
        // Semantic — Status
        status: {
          success: "#22C55E",
          error: "#EF4444",
          warning: "#F59E0B",
        },
      },
      fontFamily: {
        serif: ["DM Serif Display", "Georgia", "serif"],
        sans: ["DM Sans", "system-ui", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        soft: "0 2px 16px rgba(13, 61, 43, 0.08)",
        card: "0 4px 24px rgba(13, 61, 43, 0.06)",
        elevated: "0 8px 32px rgba(13, 61, 43, 0.12)",
      },
      backgroundImage: {
        "african-pattern":
          "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%230D3D2B' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        "count-up": "countUp 1s ease-out",
        "ring-fill": "ringFill 1.5s ease-out",
        "draw-line": "drawLine 2s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        countUp: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        ringFill: {
          "0%": { strokeDashoffset: "283" },
          "100%": { strokeDashoffset: "0" },
        },
        drawLine: {
          "0%": { strokeDashoffset: "1000" },
          "100%": { strokeDashoffset: "0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
