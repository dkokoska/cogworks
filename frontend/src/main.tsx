import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
    {import.meta.env.VITE_WEB_APP === "true" && <Analytics mode="production" />}
  </StrictMode>
);

if (
  (import.meta.env.VITE_STANDALONE !== "true" || import.meta.env.VITE_WEB_APP === "true") &&
  import.meta.env.VITE_PAGES_DEMO !== "true" &&
  "serviceWorker" in navigator &&
  window.isSecureContext
) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      /* ignore registration failures in restricted contexts */
    });
  });
}
