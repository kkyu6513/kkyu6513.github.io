import * as esbuild from "esbuild";
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { dirname } from "path";

const watch = process.argv.includes("--watch");

mkdirSync("dist", { recursive: true });

/**
 * Figma loads the UI from a single self-contained HTML file. We bundle the UI
 * TypeScript, then inline it into ui.html (replacing the <script data-inline>
 * placeholder) so there are no external requests.
 */
async function buildUi() {
  const result = await esbuild.build({
    entryPoints: ["src/ui.ts"],
    bundle: true,
    format: "iife",
    write: false,
    target: ["chrome100"],
  });
  const js = result.outputFiles[0].text;
  const template = readFileSync("src/ui.html", "utf8");
  const html = template.replace(
    /<script data-inline><\/script>/,
    `<script>${js}</script>`
  );
  writeFileSync("dist/ui.html", html);
}

const codeCtx = {
  entryPoints: ["src/code.ts"],
  bundle: true,
  outfile: "dist/code.js",
  target: ["es2017"],
  format: "iife",
};

if (watch) {
  const ctx = await esbuild.context(codeCtx);
  await ctx.watch();
  await buildUi();
  console.log("watching… (restart to rebuild UI)");
} else {
  await esbuild.build(codeCtx);
  await buildUi();
  console.log("build complete → dist/code.js, dist/ui.html");
}
