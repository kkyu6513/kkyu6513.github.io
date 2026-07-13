# HTML to Figma

Import any rendered web page into Figma as **editable layers** — a self-hosted
clone of the core "html.to.design" workflow.

Like the original, rendering happens in a **server-side headless browser** so the
plugin can import arbitrary URLs without being blocked by browser CORS/sandbox
restrictions. The pipeline is:

```
URL ──▶ Backend (Playwright/Chromium)
          renders the page, walks the DOM,
          reads computed styles + geometry,
          embeds images as base64
       ──▶ Layer tree (JSON, see shared/types.ts)
       ──▶ Figma plugin UI (fetch)
       ──▶ Figma plugin main thread
             creates Frames / Text / image fills
```

## Repository layout

| Path        | What it is                                                        |
| ----------- | ----------------------------------------------------------------- |
| `shared/`   | The layer-tree schema (`types.ts`) shared by backend and plugin.  |
| `backend/`  | Express + Playwright service that renders a URL into a layer tree.|
| `plugin/`   | The Figma plugin (UI + main thread).                              |

## What it captures

- Layout & absolute positioning (via `getBoundingClientRect`)
- Background colors, linear gradients, and background images
- `<img>` elements (embedded as image fills)
- Borders, border-radius (per-corner), box-shadow (drop & inner), opacity
- `overflow: hidden` → clipped frames
- Text: content, font size/weight/style, color, letter-spacing, line-height,
  and horizontal alignment

> **Fonts:** text is rendered with **Inter**, mapped to the closest weight/style.
> Swap in exact font matching by extending `resolveFont()` in
> `plugin/src/code.ts` (e.g. via `figma.listAvailableFontsAsync`).

## Quick start

### 1. Run the backend

```bash
cd backend
npm install            # also downloads Chromium via Playwright
npm run dev            # http://localhost:4000  (or: npm run build && npm start)
```

Health check: `curl http://localhost:4000/health` → `{"ok":true}`

Docker alternative:

```bash
cd backend
docker build -t html-to-figma-backend .
docker run -p 4000:4000 html-to-figma-backend
```

### 2. Build the plugin

```bash
cd plugin
npm install
npm run build          # → dist/code.js, dist/ui.html
```

### 3. Load it in Figma

1. Figma desktop → **Plugins → Development → Import plugin from manifest…**
2. Select `plugin/manifest.json`.
3. Run **HTML to Figma**, paste a URL, set the viewport, and click **Import**.
   (The default backend URL is `http://localhost:4000`; change it under
   *Backend settings* if you deploy the backend elsewhere.)

## API

`POST /import`

```jsonc
// request
{ "url": "https://example.com", "width": 1440, "height": 900 }
// response  (see shared/types.ts → ImportResult)
{ "title": "...", "width": 1440, "height": 3200, "root": { /* LayerNode */ } }
```

## Limitations vs. html.to.design

This is an MVP of the same architecture, not a feature-complete replica. Notable
gaps: SVG/vector rendering, CSS transforms/rotation, radial/conic gradients,
Auto Layout inference, pseudo-elements, and multi-style rich text runs within a
single text node. Each maps to a well-scoped extension point in the serializer
(`backend/src/serialize.ts`) and node builder (`plugin/src/code.ts`).

## Legal note

Only import pages you own or have permission to reproduce. Rendering a site
copies its content; respect the source site's copyright and terms of service.

## License

MIT — see [LICENSE](./LICENSE).
