export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Brand palette — Electric Blue / Sky / Sale-Orange (ElectroHub-style). Swap these values to re-theme the whole app.
        primary: {
          50: "#eef3ff",
          100: "#dce7ff",
          200: "#b9cfff",
          300: "#8cadff",
          400: "#5484fa",
          500: "#2f66ec",
          600: "#1057e0",
          700: "#0b41b0",
          800: "#0f3488",
          900: "#122c6c",
          950: "#0a1b41",
        },
        secondary: {
          50: "#eff9ff",
          100: "#def2ff",
          200: "#b6e6ff",
          300: "#75d3ff",
          400: "#2cbbff",
          500: "#00a0f0",
          600: "#007ecc",
          700: "#0064a5",
          800: "#065487",
          900: "#0b4670",
          950: "#072c4a",
        },
        accent: {
          50: "#fff4ed",
          100: "#ffe4d3",
          200: "#ffc7a6",
          300: "#ffa36d",
          400: "#ff7a3d",
          500: "#fe5a16",
          600: "#ea4709",
          700: "#c23806",
          800: "#9a2e08",
          900: "#7c280c",
        },
        background: "#F8FAFC",
        surface: "#FFFFFF",
        ink: "#111827",
        },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      animation: {
        "fade-in-up": "fadeInUp 0.5s ease-out",
        "fade-in": "fadeIn 0.5s ease-out",
      },
      keyframes: {
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
        soft: "0 10px 40px -10px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
}
