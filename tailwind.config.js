/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx}"],
  mode: "jit",
  theme: {
    extend: {
      colors: {
        primary: "#050505",
        secondary: "#a1a1aa",
        tertiary: "#0b0b0c",
        accent: "#dfe6ee",
        "accent-purple": "#9aa3ad",
        "accent-pink": "#7d858f",
        "black-100": "#0d0d0e",
        "black-200": "#080808",
        "white-100": "#f4f3f0",
      },
      boxShadow: {
        card: "0px 35px 120px -15px rgba(223,230,238, 0.15)",
        glow: "0 0 20px rgba(223,230,238, 0.3)",
        "glow-purple": "0 0 20px rgba(154,163,173, 0.3)",
        "glow-pink": "0 0 20px rgba(125,133,143, 0.3)",
      },
      screens: {
        xs: "450px",
      },
      backgroundImage: {
        "hero-pattern": "none",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "gradient-shift": "gradient-shift 8s ease infinite",
        "slide-up": "slide-up 0.5s ease-out",
        "typing": "typing 3.5s steps(40, end), blink-caret .75s step-end infinite",
      },
      keyframes: {
        "float": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(223,230,238, 0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(223,230,238, 0.5)" },
        },
        "gradient-shift": {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        "slide-up": {
          "0%": { transform: "translateY(30px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      fontFamily: {
        sans: ["'Inter'", "sans-serif"],
        display: ["'Space Grotesk'", "sans-serif"],
        heromono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
