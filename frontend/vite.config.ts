import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const offlineStubPath = fileURLToPath(new URL("./src/standalone/offlineStoreStub.ts", import.meta.url));
const apiPort = process.env.COGWORKS_PORT || process.env.PORT || (process.platform === "win32" ? "8050" : "8001");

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
        target: `http://127.0.0.1:${apiPort}`,
        changeOrigin: true,
      },
    },
  },
});
