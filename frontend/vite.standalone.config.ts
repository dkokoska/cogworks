import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

const singleApp = (process.env.VITE_SINGLE_APP || "").trim();

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: "./",
  define: {
    "import.meta.env.VITE_STANDALONE": JSON.stringify("true"),
    "import.meta.env.VITE_SINGLE_APP": JSON.stringify(singleApp),
  },
  build: {
    outDir: "../exports/portable_build",
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
  },
});
