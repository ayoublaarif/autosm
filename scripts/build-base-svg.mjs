/**
 * Reads Figma-exported priceupdate.svg, removes outlined placeholder copy we replace
 * with live <text>, swaps the embedded product raster for a placeholder href, and
 * injects the dynamic text layer. Output: public/priceupdate-base.svg
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const src = join(root, "..", "priceupdate.svg");
const out = join(root, "public", "priceupdate-base.svg");

/**
 * Outlined paths to strip — only the red-circle value copy. Keep paths for Arabic
 * labels (right column), orange pill CTA, footer (concli.com + Arabic), and decor.
 * Left column values: old price (M61…), store name (M53…). Hero price: M97…
 */
const REMOVE_PATH_D_PREFIXES = [
  "M145.517 911.64",
  "M97.3936 1336",
  "M61.3169 1532",
  "M53.5051 1692",
];

/** All dynamic copy: Instrument Sans regular, −4% tracking, fill #002008 */
const DYNAMIC_TEXT_G = `
<g id="autosm-dynamic" font-family="'Instrument Sans',sans-serif" font-weight="400" style="letter-spacing: -0.04em; font-variation-settings: 'wght' 400, 'wdth' 100">
  <text id="autosm-product-name" x="540" y="938" text-anchor="middle" font-size="64" font-weight="400" fill="#002008">{{PRODUCT_NAME}}</text>
  <text id="autosm-new-price" x="540" y="1340" text-anchor="middle" font-size="232" font-weight="400" fill="#002008" style="font-variant-numeric: tabular-nums">{{NEW_PRICE}}</text>
  <text id="autosm-old-price" x="56" y="1532" text-anchor="start" font-size="56" font-weight="400" fill="#002008" style="font-variant-numeric: tabular-nums">{{OLD_PRICE}}</text>
  <text id="autosm-store" x="56" y="1696" text-anchor="start" font-size="56" font-weight="400" fill="#002008">{{STORE_NAME}}</text>
</g>
`;

function main() {
  let svg = readFileSync(src, "utf8");

  for (const prefix of REMOVE_PATH_D_PREFIXES) {
    const esc = prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`<path d="${esc}[^"]*"[^/]*/>`, "g");
    const before = svg.length;
    svg = svg.replace(re, "");
    if (svg.length === before) {
      console.warn(`build-base-svg: no path removed for prefix ${prefix.slice(0, 24)}…`);
    }
  }

  svg = svg.replace(
    /xlink:href="data:image\/png;base64,[^"]+"/,
    'xlink:href="{{PRODUCT_IMAGE}}"',
  );

  /* Root id for CSS + PNG capture (fonts come from the app’s /fonts/, not <img> blobs). */
  svg = svg.replace(/^<svg\b/, '<svg id="concli-story-root"');

  const insertAt = svg.lastIndexOf("</g>\n<defs>");
  if (insertAt === -1) throw new Error("Could not find anchor </g>\\n<defs>");
  svg = svg.slice(0, insertAt) + DYNAMIC_TEXT_G + "\n" + svg.slice(insertAt);

  writeFileSync(out, svg, "utf8");
  console.log("Wrote", out, `(${Math.round(svg.length / 1024)} KB)`);
  console.log("Tip: run npm run gen:chrome to refresh public/story-chrome.svg for the HTML template.");
}
 
main();
