/**
 * Figma plugin main thread.
 *
 * Receives a serialized `ImportResult` layer tree from the UI (which fetched it
 * from the rendering backend) and materializes it as Figma scene nodes:
 *   - LayerNode "FRAME" -> FrameNode (absolute-positioned children)
 *   - LayerNode "TEXT"  -> TextNode
 *   - IMAGE fills        -> figma.createImage() paints
 */

import type {
  ImportResult,
  LayerNode,
  Fill,
  RGBA,
  Shadow,
} from "../../shared/types";

figma.showUI(__html__, { width: 360, height: 460, themeColors: true });

figma.ui.onmessage = async (msg: { type: string; [k: string]: any }) => {
  if (msg.type === "import") {
    try {
      await importTree(msg.data as ImportResult);
      figma.ui.postMessage({ type: "done" });
    } catch (err: any) {
      figma.ui.postMessage({ type: "error", message: err?.message || String(err) });
    }
  } else if (msg.type === "cancel") {
    figma.closePlugin();
  }
};

// ---------------------------------------------------------------------------
// Fonts
// ---------------------------------------------------------------------------

const loadedFonts = new Set<string>();

function interStyle(weight: number, italic: boolean): string {
  let base: string;
  if (weight >= 800) base = "Extra Bold";
  else if (weight >= 700) base = "Bold";
  else if (weight >= 600) base = "Semi Bold";
  else if (weight >= 500) base = "Medium";
  else if (weight <= 300) base = "Light";
  else base = "Regular";

  if (!italic) return base;
  return base === "Regular" ? "Italic" : `${base} Italic`;
}

/** Load Inter with the closest matching style; returns the FontName to use. */
async function resolveFont(weight: number, italic: boolean): Promise<FontName> {
  const style = interStyle(weight, italic);
  const font: FontName = { family: "Inter", style };
  const key = `${font.family}::${font.style}`;
  if (!loadedFonts.has(key)) {
    try {
      await figma.loadFontAsync(font);
      loadedFonts.add(key);
    } catch {
      const fallback: FontName = { family: "Inter", style: "Regular" };
      const fk = "Inter::Regular";
      if (!loadedFonts.has(fk)) {
        await figma.loadFontAsync(fallback);
        loadedFonts.add(fk);
      }
      return fallback;
    }
  }
  return font;
}

// ---------------------------------------------------------------------------
// Conversion helpers
// ---------------------------------------------------------------------------

function toRGB(c: RGBA): RGB {
  return { r: c.r, g: c.g, b: c.b };
}

function decodeBase64(b64: string): Uint8Array {
  // Prefer the native helper when available (newer Figma runtimes).
  const anyFigma = figma as any;
  if (typeof anyFigma.base64Decode === "function") {
    return anyFigma.base64Decode(b64);
  }
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const lookup = new Uint8Array(256);
  for (let i = 0; i < chars.length; i++) lookup[chars.charCodeAt(i)] = i;
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, "");
  const len = clean.length;
  const pad = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
  const byteLen = (len * 3) / 4 - pad;
  const bytes = new Uint8Array(byteLen);
  let p = 0;
  for (let i = 0; i < len; i += 4) {
    const e1 = lookup[clean.charCodeAt(i)];
    const e2 = lookup[clean.charCodeAt(i + 1)];
    const e3 = lookup[clean.charCodeAt(i + 2)];
    const e4 = lookup[clean.charCodeAt(i + 3)];
    if (p < byteLen) bytes[p++] = (e1 << 2) | (e2 >> 4);
    if (p < byteLen) bytes[p++] = ((e2 & 15) << 4) | (e3 >> 2);
    if (p < byteLen) bytes[p++] = ((e3 & 3) << 6) | e4;
  }
  return bytes;
}

const imageCache = new Map<string, string>(); // base64 -> figma image hash

function toPaints(fills: Fill[] | undefined): Paint[] {
  if (!fills) return [];
  const paints: Paint[] = [];
  for (const fill of fills) {
    if (fill.type === "SOLID") {
      paints.push({
        type: "SOLID",
        color: toRGB(fill.color),
        opacity: fill.color.a,
      });
    } else if (fill.type === "IMAGE") {
      try {
        let hash = imageCache.get(fill.imageBase64);
        if (!hash) {
          const image = figma.createImage(decodeBase64(fill.imageBase64));
          hash = image.hash;
          imageCache.set(fill.imageBase64, hash);
        }
        paints.push({
          type: "IMAGE",
          scaleMode: fill.scaleMode === "FIT" ? "FIT" : "FILL",
          imageHash: hash,
        });
      } catch {
        /* skip broken image */
      }
    } else if (fill.type === "GRADIENT_LINEAR") {
      const angleRad = ((fill.angle - 90) * Math.PI) / 180;
      const cos = Math.cos(angleRad);
      const sin = Math.sin(angleRad);
      // Map CSS angle to a Figma gradient transform (unit-space).
      const transform: Transform = [
        [cos, sin, (1 - cos - sin) / 2],
        [-sin, cos, (1 + sin - cos) / 2],
      ];
      paints.push({
        type: "GRADIENT_LINEAR",
        gradientTransform: transform,
        gradientStops: fill.stops.map((s) => ({
          position: Math.max(0, Math.min(1, s.position)),
          color: { r: s.color.r, g: s.color.g, b: s.color.b, a: s.color.a },
        })),
      });
    }
  }
  return paints;
}

function toEffects(shadows: Shadow[] | undefined): Effect[] {
  if (!shadows) return [];
  return shadows.map((s) => ({
    type: s.type,
    color: { r: s.color.r, g: s.color.g, b: s.color.b, a: s.color.a },
    offset: { x: s.offsetX, y: s.offsetY },
    radius: Math.max(0, s.blur),
    spread: Math.max(0, s.spread),
    visible: true,
    blendMode: "NORMAL",
  })) as Effect[];
}

// ---------------------------------------------------------------------------
// Tree -> nodes
// ---------------------------------------------------------------------------

async function buildNode(
  layer: LayerNode,
  parentX: number,
  parentY: number
): Promise<SceneNode | null> {
  if (layer.type === "TEXT") {
    return buildText(layer, parentX, parentY);
  }
  return buildFrame(layer, parentX, parentY);
}

async function buildFrame(
  layer: LayerNode,
  parentX: number,
  parentY: number
): Promise<FrameNode> {
  const frame = figma.createFrame();
  frame.name = layer.name || "frame";
  frame.x = layer.x - parentX;
  frame.y = layer.y - parentY;
  frame.resize(Math.max(1, layer.width), Math.max(1, layer.height));

  frame.fills = toPaints(layer.fills);

  if (layer.strokes && layer.strokes.length) {
    frame.strokes = layer.strokes.map((s) => ({
      type: "SOLID" as const,
      color: toRGB(s.color),
      opacity: s.color.a,
    }));
    frame.strokeWeight = layer.strokes[0].weight;
    frame.strokeAlign = "INSIDE";
  } else {
    frame.strokes = [];
  }

  if (layer.cornerRadius) {
    const [tl, tr, br, bl] = layer.cornerRadius;
    frame.topLeftRadius = tl;
    frame.topRightRadius = tr;
    frame.bottomRightRadius = br;
    frame.bottomLeftRadius = bl;
  }

  frame.effects = toEffects(layer.effects);
  if (layer.opacity != null) frame.opacity = layer.opacity;
  frame.clipsContent = layer.clipsContent === true;

  if (layer.children) {
    for (const child of layer.children) {
      const node = await buildNode(child, layer.x, layer.y);
      if (node) frame.appendChild(node);
    }
  }
  return frame;
}

async function buildText(
  layer: LayerNode,
  parentX: number,
  parentY: number
): Promise<TextNode | null> {
  const characters = layer.characters || "";
  if (!characters.trim()) return null;

  const font = await resolveFont(layer.fontWeight || 400, layer.fontStyle === "italic");

  const text = figma.createText();
  text.fontName = font;
  text.characters = characters;
  text.fontSize = layer.fontSize || 16;

  text.x = layer.x - parentX;
  text.y = layer.y - parentY;

  text.textAutoResize = "NONE";
  text.resize(Math.max(1, layer.width), Math.max(1, layer.height));

  if (layer.textColor) {
    text.fills = [
      { type: "SOLID", color: toRGB(layer.textColor), opacity: layer.textColor.a },
    ];
  }
  if (layer.textAlign) text.textAlignHorizontal = layer.textAlign;
  text.textAlignVertical = "TOP";

  if (layer.letterSpacing) {
    text.letterSpacing = { value: layer.letterSpacing, unit: "PIXELS" };
  }
  if (layer.lineHeight && layer.lineHeight > 0) {
    text.lineHeight = { value: layer.lineHeight, unit: "PIXELS" };
  }
  text.name = layer.name || characters.slice(0, 40);
  return text;
}

async function importTree(result: ImportResult): Promise<void> {
  if (!result || !result.root) throw new Error("Empty import payload.");

  figma.ui.postMessage({ type: "status", message: "Building layers…" });

  const root = await buildFrame(result.root, result.root.x, result.root.y);
  root.name = result.title || "Imported page";

  // Place the imported page to the right of any existing content.
  const viewport = figma.viewport.center;
  root.x = Math.round(viewport.x - root.width / 2);
  root.y = Math.round(viewport.y - root.height / 2);

  figma.currentPage.appendChild(root);
  figma.currentPage.selection = [root];
  figma.viewport.scrollAndZoomIntoView([root]);
}
