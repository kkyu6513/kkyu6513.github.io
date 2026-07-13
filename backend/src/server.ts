/**
 * Rendering backend.
 *
 * Exposes POST /import { url, width?, height? } which renders the page in a
 * headless Chromium (Playwright), serializes the DOM into a layer tree, embeds
 * referenced images as base64, and returns the tree to the Figma plugin.
 *
 * This mirrors how html.to.design works: a server-side browser does the actual
 * rendering so the plugin can import arbitrary URLs without being blocked by
 * browser CORS/sandbox restrictions.
 */

import express from "express";
import cors from "cors";
import { chromium, Browser } from "playwright";
import { serializeDom } from "./serialize";

const PORT = Number(process.env.PORT) || 4000;
const NAV_TIMEOUT = Number(process.env.NAV_TIMEOUT) || 45000;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // skip images larger than 4MB

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

let browser: Browser | null = null;

async function getBrowser(): Promise<Browser> {
  if (browser && browser.isConnected()) return browser;
  browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  return browser;
}

/** Fetch an image URL and return base64 (no data: prefix), or null on failure. */
async function fetchImageBase64(url: string): Promise<string | null> {
  try {
    if (url.startsWith("data:")) {
      const comma = url.indexOf(",");
      if (comma < 0) return null;
      const meta = url.slice(0, comma);
      const data = url.slice(comma + 1);
      if (meta.indexOf("base64") >= 0) return data;
      return Buffer.from(decodeURIComponent(data)).toString("base64");
    }
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length === 0 || buf.length > MAX_IMAGE_BYTES) return null;
    return buf.toString("base64");
  } catch {
    return null;
  }
}

/**
 * Walk the tree, replacing every IMAGE fill's `imageUrl` with `imageBase64`.
 * Fills that fail to resolve are dropped so the plugin never sees a bad url.
 */
async function embedImages(node: any, baseUrl: string, cache: Map<string, string | null>): Promise<void> {
  if (node.fills) {
    const resolved: any[] = [];
    for (const fill of node.fills) {
      if (fill.type === "IMAGE" && fill.imageUrl) {
        let abs = fill.imageUrl;
        try {
          abs = new URL(fill.imageUrl, baseUrl).href;
        } catch {
          /* keep as-is */
        }
        if (!cache.has(abs)) {
          cache.set(abs, await fetchImageBase64(abs));
        }
        const b64 = cache.get(abs);
        if (b64) {
          resolved.push({ type: "IMAGE", imageBase64: b64, scaleMode: fill.scaleMode || "FILL" });
        }
        // else: drop the unusable image fill
      } else {
        resolved.push(fill);
      }
    }
    node.fills = resolved;
  }
  if (node.children) {
    for (const child of node.children) {
      await embedImages(child, baseUrl, cache);
    }
  }
}

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/import", async (req, res) => {
  const { url, width, height } = req.body || {};
  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Missing 'url' in request body." });
  }
  let target: string;
  try {
    target = new URL(url).href;
  } catch {
    return res.status(400).json({ error: "Invalid URL." });
  }

  const vw = Number(width) || 1440;
  const vh = Number(height) || 900;

  let context;
  try {
    const b = await getBrowser();
    context = await b.newContext({
      viewport: { width: vw, height: vh },
      userAgent:
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/120.0 Safari/537.36",
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto(target, { waitUntil: "networkidle", timeout: NAV_TIMEOUT }).catch(async () => {
      // networkidle can hang on some pages; fall back to domcontentloaded
      await page.goto(target, { waitUntil: "domcontentloaded", timeout: NAV_TIMEOUT });
    });
    // let lazy content settle
    await page.waitForTimeout(1200);

    const result = await page.evaluate(serializeDom);

    const cache = new Map<string, string | null>();
    await embedImages(result.root, target, cache);

    await context.close();
    return res.json(result);
  } catch (err: any) {
    if (context) await context.close().catch(() => {});
    console.error("import error:", err);
    return res.status(500).json({ error: err?.message || "Render failed." });
  }
});

const server = app.listen(PORT, () => {
  console.log(`html-to-figma backend listening on http://localhost:${PORT}`);
});

async function shutdown() {
  console.log("shutting down...");
  server.close();
  if (browser) await browser.close().catch(() => {});
  process.exit(0);
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
