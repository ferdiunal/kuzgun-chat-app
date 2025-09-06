/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#137fec",
        background: "rgb(var(--background))",
        foreground: "rgb(var(--foreground))",
        card: "rgb(var(--card))",
        border: "rgb(var(--border))",
        muted: "rgb(var(--muted))",
        "muted-foreground": "rgb(var(--muted-foreground))",
        "deep-charcoal": {
          DEFAULT: "#0a0a0b",
          register: "#121212",
        },
        "dark-field": "#1a1a1c",
        "subtle-border": "#2d2d30",
        "light-gray": "#a1a1aa",
        "soft-gray": "#a1a1aa", // index.tsx için eklendi
        "input-bg": "#1e1e1e",
        "input-border": "#2c2c2c",
      },
      fontFamily: {
        display: ["Plus Jakarta Sans", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};
