# Phase 0 — Template contract: price update story

## Canvas

- **Export size:** `1080 × 1920` (Instagram story), matching `viewBox="0 0 1080 1920"` on the root SVG.

## Source file

- **Authoring file:** `../priceupdate.svg` (repo root / Concli folder), Figma export.
- **Runtime file:** `public/priceupdate-base.svg`, produced by `npm run gen:template` (`scripts/build-base-svg.mjs`).

## What we change vs keep

Figma exports **outlined type** (paths), not `<text>`. The build script **removes only four path groups** whose `d` attributes start with known prefixes — these correspond to the **red-circle** placeholders in the design reference:

1. Product title under the frame  
2. Large **current** price (center, under the orange “ثمن جديد” pill)  
3. **Old price** value (left column of the first detail row)  
4. **Store name** (left column of the second detail row)

**Left on the SVG as static paths (not removed):**

- Green pixel frame, white background, horizontal rules  
- Orange pill and its Arabic label (“ثمن جديد”)  
- Arabic labels on the **right** of the two detail rows (“ثمن القديم”, “المتجر”)  
- Footer: “concli.com” and “المزيد من المعلومات على”  
- Any other non-placeholder artwork  

## Dynamic fields (placeholders)

| Token | Element | Layout |
|--------|---------|--------|
| `{{PRODUCT_IMAGE}}` | `#image0_7647_304411` `xlink:href` | Pattern fill in product frame |
| `{{PRODUCT_NAME}}` | `#autosm-product-name` | Centered, under image (`x=540`, `text-anchor=middle`) |
| `{{NEW_PRICE}}` | `#autosm-new-price` | Large centered hero price below the orange pill |
| `{{OLD_PRICE}}` | `#autosm-old-price` | Left column (`x=72`, `text-anchor=start`), first row between dividers |
| `{{STORE_NAME}}` | `#autosm-store` | Left column, second row |

### Typography (design spec)

- **Family:** **Instrument Sans** variable TTFs in `public/fonts/` (roman + italic from the official package; see `OFL.txt`).
- **Font files** live in `public/fonts/` as **`InstrumentSans-Variable-Roman.ttf`** and **`InstrumentSans-Variable-Italic.ttf`** (no commas in filenames — commas break some `url()` parsing).
- **App chrome** loads them via `src/instrument-sans.css`.
- **Story SVG** gets an **`@font-face` with a `data:font/ttf;base64,…` payload** injected at runtime (`src/embed-instrument-sans.ts`) so the same string works for **inline preview**, **canvas `drawImage`**, and avoids relying on broken `<img>`+external font combos.
- **PNG** = blob URL + `Image` + canvas (no `html-to-image`).
- **Weight:** Regular **400** for all dynamic lines.
- **Colour:** **#002008** on each dynamic `<text>`.
- **Letter spacing:** **−4%** → `letter-spacing: -0.04em` on `#autosm-dynamic`.
- **Sizes:** product **64px**, current price **232px**, old price & store **56px**.

Baselines (`y`) are in `scripts/build-base-svg.mjs` (`DYNAMIC_TEXT_G`).

## Semantics

- **Current price** = the big centered line (e.g. `16 970 DH`).  
- **Old price** = smaller line on the **left** only; Arabic “old price” label stays from the template.  
- Empty fields still get a fallback character (e.g. `—`) in the UI.

## Regenerating the base SVG

```bash
npm run gen:template
```

If Figma re-exports change the outlined paths, update **`REMOVE_PATH_D_PREFIXES`** in `scripts/build-base-svg.mjs` (only remove **value** paths, not Arabic/footer paths).
