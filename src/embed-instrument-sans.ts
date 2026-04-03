/** Fetch once; embed as data URL inside the story SVG so <img> + canvas rasterization see the face. */

const ROMAN = "InstrumentSans-Variable-Roman.ttf";

let romanBase64Promise: Promise<string> | null = null;

export function viteAsset(relativePath: string): string {
  const trimmed = relativePath.replace(/^\//, "");
  const base = import.meta.env.BASE_URL;
  const prefix = base.endsWith("/") ? base : `${base}/`;
  return `${prefix}${trimmed}`;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode.apply(
      null,
      bytes.subarray(i, i + chunk) as unknown as number[],
    );
  }
  return btoa(binary);
}

export function getInstrumentSansRomanBase64(): Promise<string> {
  if (!romanBase64Promise) {
    romanBase64Promise = fetch(viteAsset(`fonts/${ROMAN}`))
      .then((r) => {
        if (!r.ok)
          throw new Error(
            `Missing font ${ROMAN} under public/fonts (got ${r.status}).`,
          );
        return r.arrayBuffer();
      })
      .then((buf) => uint8ToBase64(new Uint8Array(buf)));
  }
  return romanBase64Promise;
}

/**
 * Injects @font-face (roman variable TTF) right after the root <svg> so every
 * consumer of the string is self-contained.
 */
export async function injectInstrumentSansDataUrl(svgMarkup: string): Promise<string> {
  const b64 = await getInstrumentSansRomanBase64();
  const block = `<defs><style type="text/css"><![CDATA[
@font-face{font-family:"Instrument Sans";src:url("data:font/ttf;base64,${b64}") format("truetype");font-weight:400 700;font-style:normal;font-display:swap;}
]]></style></defs>`;
  return svgMarkup.replace(/^<svg\b([^>]*)>/, `<svg$1>${block}`);
}
