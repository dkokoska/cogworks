import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  define: {
    "import.meta.env.VITE_STANDALONE": JSON.stringify("true"),
    "import.meta.env.VITE_SINGLE_APP": JSON.stringify(""),
    "import.meta.env.VITE_PAGES_DEMO": JSON.stringify("true"),
  },
  build: {
    outDir: "../exports/pages_build",
    emptyOutDir: true,
  },
});
