/**
 * Plugin UI (runs in the iframe). Collects the URL + viewport, calls the
 * rendering backend, and forwards the resulting layer tree to the plugin main
 * thread. The iframe is the only context that can perform network requests.
 */

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const urlInput = $("url") as HTMLInputElement;
const widthInput = $("width") as HTMLInputElement;
const heightInput = $("height") as HTMLInputElement;
const backendInput = $("backend") as HTMLInputElement;
const importBtn = $("import") as HTMLButtonElement;
const cancelBtn = $("cancel") as HTMLButtonElement;
const statusEl = $("status");

const LS_BACKEND = "h2f_backend";
const LS_URL = "h2f_last_url";

try {
  const savedBackend = localStorage.getItem(LS_BACKEND);
  if (savedBackend) backendInput.value = savedBackend;
  const savedUrl = localStorage.getItem(LS_URL);
  if (savedUrl) urlInput.value = savedUrl;
} catch {
  /* localStorage may be unavailable */
}

function setStatus(message: string, kind: "" | "error" | "ok" = "") {
  statusEl.textContent = message;
  statusEl.className = "status" + (kind ? " " + kind : "");
}

function normalizeUrl(raw: string): string {
  const v = raw.trim();
  if (!v) return "";
  if (!/^https?:\/\//i.test(v)) return "https://" + v;
  return v;
}

async function runImport() {
  const url = normalizeUrl(urlInput.value);
  const backend = backendInput.value.trim().replace(/\/$/, "");
  if (!url) {
    setStatus("Enter a URL to import.", "error");
    return;
  }
  if (!backend) {
    setStatus("Set the backend URL in Backend settings.", "error");
    return;
  }

  try {
    localStorage.setItem(LS_BACKEND, backend);
    localStorage.setItem(LS_URL, url);
  } catch {
    /* ignore */
  }

  importBtn.disabled = true;
  setStatus("Rendering page… this can take a few seconds.");

  try {
    const res = await fetch(backend + "/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url,
        width: Number(widthInput.value) || 1440,
        height: Number(heightInput.value) || 900,
      }),
    });

    if (!res.ok) {
      let detail = res.statusText;
      try {
        const body = await res.json();
        if (body && body.error) detail = body.error;
      } catch {
        /* non-json error */
      }
      throw new Error(`Backend error (${res.status}): ${detail}`);
    }

    const data = await res.json();
    setStatus("Rendered. Building Figma layers…");
    parent.postMessage({ pluginMessage: { type: "import", data } }, "*");
  } catch (err: any) {
    const msg =
      err && err.message
        ? err.message
        : "Request failed. Is the backend running and reachable?";
    setStatus(msg, "error");
    importBtn.disabled = false;
  }
}

importBtn.addEventListener("click", runImport);
cancelBtn.addEventListener("click", () => {
  parent.postMessage({ pluginMessage: { type: "cancel" } }, "*");
});
urlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") runImport();
});

// Messages back from the plugin main thread.
window.onmessage = (event: MessageEvent) => {
  const msg = event.data && event.data.pluginMessage;
  if (!msg) return;
  if (msg.type === "done") {
    setStatus("Import complete ✓", "ok");
    importBtn.disabled = false;
  } else if (msg.type === "error") {
    setStatus("Build error: " + msg.message, "error");
    importBtn.disabled = false;
  } else if (msg.type === "status") {
    setStatus(msg.message);
  }
};
