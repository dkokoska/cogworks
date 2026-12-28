import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/",
  define: {
    "import.meta.env.VITE_STANDALONE": JSON.stringify("true"),
    "import.meta.env.VITE_SINGLE_APP": JSON.stringify(""),
    "import.meta.env.VITE_WEB_APP": JSON.stringify("true"),
  },
  build: {
    outDir: "dist-vercel",
    emptyOutDir: true,
  },
});
