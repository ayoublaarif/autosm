import { toPng } from "html-to-image";
import { viteAsset } from "./embed-instrument-sans";
import "./instrument-sans.css";
import "./style.css";
import "./story.css";

const W = 1080;
const H = 1920;

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function createStoryRoot(): HTMLDivElement {
  const root = document.createElement("div");
  root.id = "concli-story-root";
  root.className = "story-root";
  root.setAttribute("aria-label", "Instagram story preview");

  root.innerHTML = `
    <img class="story-chrome-img" src="" width="1080" height="1920" alt="" decoding="async" />
    <img class="story-product-photo" id="story-product-photo" width="451" height="560" alt="" decoding="async" />
    <div class="story-dynamic">
      <div class="story-product-name-wrap">
        <p class="story-product-name" id="story-product-name"></p>
      </div>
      <div class="story-new-price-wrap">
        <p class="story-new-price" id="story-new-price"></p>
      </div>
      <div class="story-old-price-wrap">
        <p class="story-old-price" id="story-old-price"></p>
      </div>
      <div class="story-store-wrap">
        <p class="story-store" id="story-store"></p>
      </div>
    </div>
  `;

  const chrome = root.querySelector(".story-chrome-img") as HTMLImageElement;
  chrome.src = viteAsset("story-chrome.svg");

  return root;
}

function decodeStoryImages(root: HTMLElement): Promise<void> {
  const imgs = [...root.querySelectorAll("img")];
  return Promise.all(
    imgs.map((img) =>
      img.decode().catch(() => {
        throw new Error(`Image failed to load: ${img.className || img.id || "img"}`);
      }),
    ),
  ).then(() => undefined);
}

function fillStory(
  root: HTMLDivElement,
  fields: {
    productName: string;
    oldPrice: string;
    newPrice: string;
    storeName: string;
    productImageDataUrl: string;
  },
): void {
  (root.querySelector("#story-product-name") as HTMLElement).textContent = fields.productName;
  (root.querySelector("#story-new-price") as HTMLElement).textContent = fields.newPrice;
  (root.querySelector("#story-old-price") as HTMLElement).textContent = fields.oldPrice;
  (root.querySelector("#story-store") as HTMLElement).textContent = fields.storeName;
  const ph = root.querySelector("#story-product-photo") as HTMLImageElement;
  ph.src = fields.productImageDataUrl;
}

async function flushFonts(): Promise<void> {
  await document.fonts.load('400 56px "Instrument Sans"');
  await document.fonts.load('400 64px "Instrument Sans"');
  await document.fonts.load('400 232px "Instrument Sans"');
  await document.fonts.ready;
  for (let i = 0; i < 4; i += 1) {
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
  }
}

async function rasterizeStoryHtmlToPng(root: HTMLElement): Promise<Blob> {
  const dataUrl = await toPng(root, {
    width: W,
    height: H,
    pixelRatio: 1,
    cacheBust: true,
    backgroundColor: "#ffffff",
  });
  const res = await fetch(dataUrl);
  return res.blob();
}

function downloadBlob(blob: Blob, filename: string): void {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <h1>Price update — Instagram story</h1>
  <p class="sub">1080×1920 · HTML/CSS template + <code>story-chrome.svg</code> (run <code>npm run gen</code> after Figma export)</p>
  <div class="layout">
    <div class="panel">
      <h2>Fields</h2>
      <div class="field">
        <label for="productName">Product name</label>
        <input type="text" id="productName" autocomplete="off" placeholder="e.g. Whey Protein 2kg" />
      </div>
      <div class="field">
        <label for="newPrice">Current price (large, center)</label>
        <input type="text" id="newPrice" autocomplete="off" placeholder="e.g. 16 970 DH" />
      </div>
      <div class="field">
        <label for="oldPrice">Old price (left column)</label>
        <input type="text" id="oldPrice" autocomplete="off" placeholder="e.g. 17 770 DH" />
      </div>
      <div class="field">
        <label for="storeName">Store name (left column)</label>
        <input type="text" id="storeName" autocomplete="off" placeholder="e.g. Nitro Phone" />
      </div>
      <div class="field">
        <label for="imageFile">Product image (file)</label>
        <input type="file" id="imageFile" accept="image/*" />
      </div>
      <div class="field">
        <label for="imageUrl">Or image URL (optional)</label>
        <input type="url" id="imageUrl" autocomplete="off" placeholder="https://…" />
      </div>
      <div class="actions">
        <button type="button" class="primary" id="btnGen">Generate preview</button>
        <button type="button" class="secondary" id="btnPng" disabled>Download PNG</button>
      </div>
      <p class="error" id="err" hidden></p>
    </div>
    <div class="panel preview-wrap">
      <h2>Preview</h2>
      <div class="preview-frame" id="previewBox">
        <span class="sub preview-placeholder">Generate to see preview</span>
      </div>
    </div>
  </div>
`;

const el = {
  productName: document.getElementById("productName") as HTMLInputElement,
  newPrice: document.getElementById("newPrice") as HTMLInputElement,
  oldPrice: document.getElementById("oldPrice") as HTMLInputElement,
  storeName: document.getElementById("storeName") as HTMLInputElement,
  imageFile: document.getElementById("imageFile") as HTMLInputElement,
  imageUrl: document.getElementById("imageUrl") as HTMLInputElement,
  btnGen: document.getElementById("btnGen") as HTMLButtonElement,
  btnPng: document.getElementById("btnPng") as HTMLButtonElement,
  err: document.getElementById("err") as HTMLParagraphElement,
  previewBox: document.getElementById("previewBox") as HTMLDivElement,
};

let lastPngBlob: Blob | null = null;

function showError(msg: string | null): void {
  if (!msg) {
    el.err.hidden = true;
    el.err.textContent = "";
    return;
  }
  el.err.hidden = false;
  el.err.textContent = msg;
}

async function resolveImageDataUrl(): Promise<string> {
  const file = el.imageFile.files?.[0];
  if (file) return fileToDataUrl(file);

  const url = el.imageUrl.value.trim();
  if (url) {
    const res = await fetch(url, { mode: "cors" });
    if (!res.ok) throw new Error("Could not fetch image URL");
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(r.error);
      r.readAsDataURL(blob);
    });
  }

  const transparent =
    "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  return transparent;
}

el.btnGen.addEventListener("click", async () => {
  showError(null);
  el.btnGen.disabled = true;
  lastPngBlob = null;
  el.btnPng.disabled = true;

  try {
    const productName = el.productName.value.trim() || "Product name";
    const newPrice = el.newPrice.value.trim() || "—";
    const oldPrice = el.oldPrice.value.trim() || "—";
    const storeName = el.storeName.value.trim() || "Store";

    const productImageDataUrl = await resolveImageDataUrl();

    el.previewBox.replaceChildren();
    const scaler = document.createElement("div");
    scaler.className = "preview-scale-inner";
    const story = createStoryRoot();
    fillStory(story, {
      productName,
      oldPrice,
      newPrice,
      storeName,
      productImageDataUrl,
    });
    scaler.appendChild(story);
    el.previewBox.appendChild(scaler);

    await decodeStoryImages(story);
    await flushFonts();

    lastPngBlob = await rasterizeStoryHtmlToPng(story);
    el.btnPng.disabled = false;
  } catch (e) {
    showError(e instanceof Error ? e.message : "Something went wrong");
    el.previewBox.innerHTML =
      '<span class="sub preview-placeholder" style="padding:1rem;">Generate to see preview</span>';
  } finally {
    el.btnGen.disabled = false;
  }
});

el.btnPng.addEventListener("click", () => {
  if (!lastPngBlob) return;
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  downloadBlob(lastPngBlob, `concli-story-${stamp}.png`);
});
