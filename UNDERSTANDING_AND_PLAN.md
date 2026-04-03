# Concli auto-social: understanding & plan

## What we understood

### Today

- You publish on social media **daily**, mostly **image carousels**, built **manually**.

### North-star vision

- **Automate** creation of those visuals.
- Longer term, something **SaaS-like**: different flows (“this post type”, “that post type”) behind clear actions.
- **First milestone is intentionally narrow**: **one** automated asset — an **Instagram Story**.

### First product: “offer change” Instagram Story

- Content reflects **real offers** from **[concli.com](https://concli.com)**.
- **When** to post: whenever there is a **meaningful change** in a product’s price driven by **offer updates** — creation, change, or removal of an offer — you want to surface the **current offer** and/or the **change** on Stories.
- **Template**: you will supply an **SVG** that defines layout, typography, and branding.
- **Variable fields** (everything else stays as designed in the SVG):

  | Field           | Role                                      |
  |-----------------|-------------------------------------------|
  | Product image   | Hero / product photo                      |
  | Product name    | Text                                      |
  | Current price   | Text (post-change)                        |
  | Old price       | Text (pre-change; e.g. strikethrough)     |
  | Store name      | Text (retailer / channel)                 |

- **Input**: data reaches the system either via an **API** (for automation from your backend / jobs) or via a **form** you fill manually (for one-offs or before full integration).
- **Action**: **Generate** applies the data to the template.
- **Output**: you **download** the result as a **PNG** (ready for Instagram).

### Implicit requirements (inferred)

- **Correct Story dimensions** for Instagram (typically **1080×1920**); the SVG should either match that artboard or be scaled consistently on export.
- **Readable text** when names or prices are long (truncation, max lines, or dynamic font sizing — to be decided when the template exists).
- **Trustworthy images**: product photos may come from URLs or uploads; the pipeline should handle **CORS**, **caching**, and **invalid/missing** assets gracefully.
- **Two audiences for the same engine**: **humans** (form) and **systems** (API) should hit the same generation logic so behavior stays consistent.

---

## Recommended plan (phased)

### Phase 0 — Lock the template contract

1. Receive the **SVG template** and list every **placeholder** (IDs, `data-*` attributes, or named groups).
2. Agree on **exact semantics** for “old vs new price” and how **strikethrough** is represented in the design.
3. Freeze **export size** (e.g. 1080×1920) and **safe zones** (Instagram UI overlays).

### Phase 1 — Single Story generator (form + PNG)

**Goal:** Click **Generate**, get a **PNG** download. No API required to ship value.

1. **Templating strategy** (pick one and stick to it):

   - **Option A — SVG as source of truth:** Replace text nodes / `tspan`s and swap `<image href="…">` (or embedded raster) for the product photo. Export PNG with a **server-side** renderer (**Resvg**, **Sharp** + SVG, or a **headless** pass) so WYSIWYG matches Instagram.
   - **Option B — HTML/CSS mirror:** Rebuild the layout in HTML for easier text wrapping; still export at fixed pixel size to PNG. More flexible for long text; slightly more drift from “designer SVG” unless tightly aligned.

   *Recommendation:* Start with **Option A** if the SVG is clean and stable; move to B only if text/layout in SVG becomes painful.

2. **Minimal UI**: form fields for the five variables + optional image **URL** or **file upload**; **Generate**; **Download PNG**.

3. **Validation**: required fields, numeric/price formatting rules, max string lengths aligned with the template.

### Phase 2 — API + automation hook

1. Expose a **POST** endpoint with the same payload the form uses (JSON), returning **PNG** bytes or a **short-lived download URL**.
2. From your **offer/price pipeline** (when you detect a “significant” change), call the API or enqueue a job. Define **“significant”** as data rules (threshold %, absolute delta, or business flags) — outside the image tool, but the API should accept the **final** strings you want on the Story.

### Phase 3 — SaaS-style expansion

1. **Template registry**: multiple SVGs / post types, each with its own field schema.
2. **Auth, orgs, rate limits** if external users or multiple brands ever use it.
3. Reuse the same **core**: schema → fill template → rasterize → deliver.

---

## Technical risks & how to mitigate them

| Risk | Mitigation |
|------|------------|
| Fonts in SVG don’t match export | Embed fonts / subset WOFF in pipeline or outline text in the template for pixel-perfect output |
| External product image blocked by CORS | Server-side fetch for URL-based images; or upload-only in v1 |
| Long product names break layout | Template rules + optional auto-shrink or ellipsis in generation step |
| “Old price” missing for new products | Allow optional field; template branch or hide strikethrough group |

---

## Open decisions (for you / next session)

1. **Who defines “significant” price change?** (product/backend rules vs. manual only in v1)
2. **Image source of truth:** URL from Concli vs. upload vs. both
3. **Hosting:** internal tool only vs. eventual multi-tenant SaaS (affects auth and infra)
4. **Language / locale** for prices (symbol, decimal separator, currency)

---

## Summary

You want to **stop hand-building** recurring social assets by **parameterizing a designer SVG** for an **Instagram Story** that announces **Concli offer/price updates**, with **form and/or API** input and **PNG** output — starting with **one** Story type, with room to grow into a **multi-template SaaS** later. The plan above prioritizes **template contract → form-based PNG → API → multi-template productization**.
