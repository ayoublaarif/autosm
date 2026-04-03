/**
 * From public/priceupdate-base.svg, produce story-chrome.svg: decoration, Arabic,
 * orange pill, footer, rules — no dynamic <text>, no product image rect/pattern.
 * Run after: npm run gen:template
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const src = join(root, "public", "priceupdate-base.svg");
const out = join(root, "public", "story-chrome.svg");

function main() {
  let svg = readFileSync(src, "utf8");

  svg = svg.replace(/<g id="autosm-dynamic"[\s\S]*?<\/g>\s*/m, "");

  svg = svg.replace(
    /<rect x="314" y="232" width="451" height="560" fill="url\(#pattern0_7647_304411\)"\s*\/?>\s*/,
    "",
  );

  svg = svg.replace(/<pattern id="pattern0_7647_304411"[\s\S]*?<\/pattern>\s*/m, "");

  svg = svg.replace(
    /<image id="image0_7647_304411"[^/]*\/?>\s*/,
    "",
  );

  svg = svg.replace(/\s+id="concli-story-root"/, "");

  writeFileSync(out, svg, "utf8");
  console.log("Wrote", out, `(${Math.round(svg.length / 1024)} KB)`);
}

main();
