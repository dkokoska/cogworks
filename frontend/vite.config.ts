import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const offlineStubPath = fileURLToPath(new URL("./src/standalone/offlineStoreStub.ts", import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [
      {
        find: /.*standalone[\\/]offlineStore(?:\.ts)?$/,
        replacement: offlineStubPath,
      },
    ],
  },
  server: {
    port: 5150,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8050",
        changeOrigin: true,
      },
    },
  },
});
