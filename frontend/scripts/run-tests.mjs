import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(rootDir, ".test-dist");
const entries = [
  "missions.test.tsx",
  "mathlab.test.tsx",
  "feynman.test.tsx",
  "decision.test.tsx",
  "distiller.test.tsx",
  "press.test.tsx",
  "inkwell.test.tsx",
  "provingShowMe.test.ts",
  "athenaDrawer.test.ts",
  "glassSurface.test.ts",
  "loreAthenaHelpers.test.ts",
  "videoStudioHelpers.test.ts",
  "playLabContext.test.ts",
  "conceptGlossary.test.ts",
  "srsHelpers.test.ts",
  "multimodalHelpers.test.ts",
  "wave3Helpers.test.ts",
  "standaloneCapabilities.test.ts",
  "labGuideHelpers.test.ts",
  "alife.test.ts",
  "signals.test.ts",
  "control.test.ts",
  "networks.test.ts",
  "bayesian.test.ts",
  "topology.test.ts",
  "qcomp.test.ts",
  "rlworld.test.ts",
  "zkcrypto.test.ts",
  "architecture.test.ts",
  "pharma.test.ts",
  "design.test.ts",
  "geometry.test.ts",
  "coding.test.ts",
  "geoscience.test.ts",
];

async function main() {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  try {
    const builtFiles = [];
    for (const file of entries) {
      const outFile = path.join(outDir, `${file.replace(/\.[a-z]+$/, "")}.mjs`);
      await build({
        entryPoints: [path.join(rootDir, "tests", file)],
        outfile: outFile,
        bundle: true,
        platform: "node",
        format: "esm",
        jsx: "automatic",
        packages: "external",
        loader: {
          ".png": "dataurl",
          ".jpg": "dataurl",
          ".jpeg": "dataurl",
          ".svg": "dataurl",
          ".webp": "dataurl",
        },
        logLevel: "silent",
      });
      builtFiles.push(outFile);
    }

    const code = await new Promise((resolve) => {
      const child = spawn(process.execPath, ["--test", ...builtFiles], {
        cwd: rootDir,
        stdio: "inherit",
      });
      child.on("close", (status) => resolve(status ?? 1));
    });
    process.exitCode = code;
  } finally {
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

main();