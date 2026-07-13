/**
 * Browser-side DOM serializer.
 *
 * This function is stringified and injected into the page via
 * `page.evaluate`, so it MUST be fully self-contained: it may not reference
 * anything from the Node scope (no imports, no outer variables). It walks the
 * rendered DOM and produces a plain-object layer tree matching
 * `shared/types.ts` (image fills carry a URL here; the Node side replaces them
 * with base64 bytes afterwards).
 */

// The returned tree uses `imageUrl` placeholders on IMAGE fills; the server
// resolves those to base64 before sending to the plugin.
export function serializeDom(): any {
  const px = (v: string): number => {
    const n = parseFloat(v);
    return isNaN(n) ? 0 : n;
  };

  const parseColor = (input: string): any | null => {
    if (!input || input === "transparent" || input === "none") return null;
    const m = input.match(
      /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)/i
    );
    if (!m) return null;
    let a = 1;
    if (m[4] != null) {
      a = m[4].indexOf("%") >= 0 ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    }
    return {
      r: parseInt(m[1], 10) / 255,
      g: parseInt(m[2], 10) / 255,
      b: parseInt(m[3], 10) / 255,
      a,
    };
  };

  const isVisible = (el: Element, style: CSSStyleDeclaration, rect: DOMRect): boolean => {
    if (style.display === "none" || style.visibility === "hidden") return false;
    if (px(style.opacity) === 0) return false;
    if (rect.width <= 0 || rect.height <= 0) {
      // allow zero-size only if it has visible overflow children handled later
      return false;
    }
    // skip fully offscreen-negative elements
    if (rect.bottom < 0 || rect.right < 0) return false;
    return true;
  };

  const parseRadius = (style: CSSStyleDeclaration): [number, number, number, number] => {
    return [
      px(style.borderTopLeftRadius),
      px(style.borderTopRightRadius),
      px(style.borderBottomRightRadius),
      px(style.borderBottomLeftRadius),
    ];
  };

  const parseShadows = (value: string): any[] => {
    if (!value || value === "none") return [];
    const shadows: any[] = [];
    // split on commas that are not inside rgb()/rgba()
    const parts = value.split(/,(?![^(]*\))/);
    for (const raw of parts) {
      const part = raw.trim();
      const inset = part.indexOf("inset") >= 0;
      const cleaned = part.replace("inset", "").trim();
      const colorMatch = cleaned.match(/rgba?\([^)]*\)|#[0-9a-f]+/i);
      const color = parseColor(colorMatch ? colorMatch[0] : "");
      const nums = cleaned
        .replace(/rgba?\([^)]*\)/i, "")
        .match(/-?[\d.]+px/g);
      if (!nums || nums.length < 2) continue;
      shadows.push({
        type: inset ? "INNER_SHADOW" : "DROP_SHADOW",
        color: color || { r: 0, g: 0, b: 0, a: 0.25 },
        offsetX: px(nums[0]),
        offsetY: px(nums[1]),
        blur: nums[2] ? px(nums[2]) : 0,
        spread: nums[3] ? px(nums[3]) : 0,
      });
    }
    return shadows;
  };

  const parseLinearGradient = (value: string): any | null => {
    const m = value.match(/linear-gradient\((.*)\)$/i);
    if (!m) return null;
    let body = m[1];
    let angle = 180;
    const angleMatch = body.match(/^\s*([\d.]+)deg\s*,/);
    if (angleMatch) {
      angle = parseFloat(angleMatch[1]);
      body = body.slice(body.indexOf(",") + 1);
    } else if (/^\s*to\s+/i.test(body)) {
      body = body.slice(body.indexOf(",") + 1);
    }
    const stopParts = body.split(/,(?![^(]*\))/);
    const stops: any[] = [];
    stopParts.forEach((sp, i) => {
      const colorMatch = sp.match(/rgba?\([^)]*\)|#[0-9a-f]+/i);
      const color = parseColor(colorMatch ? colorMatch[0] : "");
      if (!color) return;
      const posMatch = sp.match(/([\d.]+)%/);
      const position = posMatch
        ? parseFloat(posMatch[1]) / 100
        : i / Math.max(1, stopParts.length - 1);
      stops.push({ position, color });
    });
    if (stops.length < 2) return null;
    return { type: "GRADIENT_LINEAR", stops, angle };
  };

  const getBackgroundFills = (style: CSSStyleDeclaration): any[] => {
    const fills: any[] = [];
    const bgColor = parseColor(style.backgroundColor);
    if (bgColor && bgColor.a > 0) {
      fills.push({ type: "SOLID", color: bgColor });
    }
    const bgImage = style.backgroundImage;
    if (bgImage && bgImage !== "none") {
      if (/^url\(/i.test(bgImage)) {
        const urlMatch = bgImage.match(/url\(["']?([^"')]+)["']?\)/i);
        if (urlMatch) {
          const scaleMode = style.backgroundSize === "cover" ? "FILL" : "FIT";
          fills.push({ type: "IMAGE", imageUrl: urlMatch[1], scaleMode });
        }
      } else if (/linear-gradient/i.test(bgImage)) {
        const grad = parseLinearGradient(bgImage);
        if (grad) fills.push(grad);
      }
    }
    return fills;
  };

  const getBorder = (style: CSSStyleDeclaration): any[] | undefined => {
    const w = px(style.borderTopWidth);
    const color = parseColor(style.borderTopColor);
    if (w > 0 && color && color.a > 0 && style.borderTopStyle !== "none") {
      return [{ color, weight: w }];
    }
    return undefined;
  };

  const FONT_WEIGHT_MAP: { [k: string]: number } = {
    normal: 400,
    bold: 700,
    lighter: 300,
    bolder: 700,
  };

  // Detect whether an element directly renders text (as opposed to only
  // containing child elements).
  const hasDirectText = (el: Element): string => {
    let text = "";
    el.childNodes.forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE) {
        text += n.textContent || "";
      }
    });
    return text.replace(/\s+/g, " ").trim();
  };

  const SKIP_TAGS = new Set([
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "META",
    "LINK",
    "HEAD",
    "TITLE",
    "SVG",
    "PATH",
    "BR",
  ]);

  let idCounter = 0;

  const walk = (el: Element): any | null => {
    if (SKIP_TAGS.has(el.tagName)) return null;
    const style = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    if (!isVisible(el, style, rect)) return null;

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;

    const node: any = {
      type: "FRAME",
      name: el.tagName.toLowerCase() + (el.id ? "#" + el.id : ""),
      x: rect.left + scrollX,
      y: rect.top + scrollY,
      width: rect.width,
      height: rect.height,
    };

    const opacity = px(style.opacity);
    if (opacity < 1) node.opacity = opacity;

    const fills = getBackgroundFills(style);
    if (fills.length) node.fills = fills;

    const border = getBorder(style);
    if (border) node.strokes = border;

    const radius = parseRadius(style);
    if (radius.some((r) => r > 0)) node.cornerRadius = radius;

    const shadows = parseShadows(style.boxShadow);
    if (shadows.length) node.effects = shadows;

    if (style.overflow === "hidden" || style.overflowX === "hidden" || style.overflowY === "hidden") {
      node.clipsContent = true;
    }

    // <img> elements become image-filled frames.
    if (el.tagName === "IMG") {
      const src = (el as HTMLImageElement).currentSrc || (el as HTMLImageElement).src;
      if (src) {
        node.fills = [
          ...(node.fills || []),
          { type: "IMAGE", imageUrl: src, scaleMode: "FILL" },
        ];
      }
    }

    // Direct text -> emit a TEXT child sized to the element's content box.
    const directText = hasDirectText(el);
    const children: any[] = [];

    if (directText) {
      const color = parseColor(style.color) || { r: 0, g: 0, b: 0, a: 1 };
      const alignMap: { [k: string]: string } = {
        left: "LEFT",
        center: "CENTER",
        right: "RIGHT",
        justify: "JUSTIFIED",
        start: "LEFT",
        end: "RIGHT",
      };
      const lh = style.lineHeight === "normal" ? 0 : px(style.lineHeight);
      const weight =
        FONT_WEIGHT_MAP[style.fontWeight] || parseInt(style.fontWeight, 10) || 400;
      children.push({
        type: "TEXT",
        name: directText.slice(0, 40),
        x: rect.left + scrollX + px(style.paddingLeft) + px(style.borderLeftWidth),
        y: rect.top + scrollY + px(style.paddingTop) + px(style.borderTopWidth),
        width: Math.max(
          1,
          rect.width - px(style.paddingLeft) - px(style.paddingRight) -
            px(style.borderLeftWidth) - px(style.borderRightWidth)
        ),
        height: Math.max(
          1,
          rect.height - px(style.paddingTop) - px(style.paddingBottom) -
            px(style.borderTopWidth) - px(style.borderBottomWidth)
        ),
        characters: directText,
        fontSize: px(style.fontSize) || 16,
        fontFamily: (style.fontFamily.split(",")[0] || "Inter").replace(/["']/g, "").trim(),
        fontWeight: weight,
        fontStyle: style.fontStyle === "italic" ? "italic" : "normal",
        letterSpacing: style.letterSpacing === "normal" ? 0 : px(style.letterSpacing),
        lineHeight: lh,
        textColor: color,
        textAlign: alignMap[style.textAlign] || "LEFT",
      });
    }

    for (let i = 0; i < el.children.length; i++) {
      const child = walk(el.children[i]);
      if (child) children.push(child);
    }

    if (children.length) node.children = children;
    idCounter++;
    return node;
  };

  const body = document.body;
  const bodyStyle = window.getComputedStyle(body);
  const docWidth = Math.max(
    document.documentElement.scrollWidth,
    document.body.scrollWidth,
    window.innerWidth
  );
  const docHeight = Math.max(
    document.documentElement.scrollHeight,
    document.body.scrollHeight,
    window.innerHeight
  );

  const rootFills = getBackgroundFills(bodyStyle);
  if (!rootFills.some((f) => f.type === "SOLID")) {
    const htmlBg = parseColor(window.getComputedStyle(document.documentElement).backgroundColor);
    rootFills.unshift({
      type: "SOLID",
      color: htmlBg && htmlBg.a > 0 ? htmlBg : { r: 1, g: 1, b: 1, a: 1 },
    });
  }

  const root: any = {
    type: "FRAME",
    name: "page",
    x: 0,
    y: 0,
    width: docWidth,
    height: docHeight,
    fills: rootFills,
    clipsContent: true,
    children: [],
  };

  for (let i = 0; i < body.children.length; i++) {
    const child = walk(body.children[i]);
    if (child) root.children.push(child);
  }

  return {
    title: document.title || location.hostname,
    width: docWidth,
    height: docHeight,
    root,
  };
}
