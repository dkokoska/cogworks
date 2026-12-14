import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const outDir = path.join(rootDir, ".test-dist");
const outFile = path.join(outDir, "press.test.mjs");

async function main() {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  try {
    await build({
      entryPoints: [path.join(rootDir, "tests", "press.test.tsx")],
      outfile: outFile,
      bundle: true,
      platform: "node",
      format: "esm",
      jsx: "automatic",
      packages: "external",
      logLevel: "silent",
    });

    const code = await new Promise((resolve) => {
      const child = spawn(process.execPath, ["--test", outFile], {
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
