/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "var(--cw-shell-bg)",
        slate: {
          50: "rgb(var(--cw-slate-50) / <alpha-value>)",
          100: "rgb(var(--cw-slate-100) / <alpha-value>)",
          200: "rgb(var(--cw-slate-200) / <alpha-value>)",
          300: "rgb(var(--cw-slate-300) / <alpha-value>)",
          400: "rgb(var(--cw-slate-400) / <alpha-value>)",
          500: "rgb(var(--cw-slate-500) / <alpha-value>)",
          600: "rgb(var(--cw-slate-600) / <alpha-value>)",
          700: "rgb(var(--cw-slate-700) / <alpha-value>)",
          800: "rgb(var(--cw-slate-800) / <alpha-value>)",
          900: "rgb(var(--cw-slate-900) / <alpha-value>)",
          950: "rgb(var(--cw-slate-950) / <alpha-value>)",
        },
      },
    },
  },
  plugins: [],
};
