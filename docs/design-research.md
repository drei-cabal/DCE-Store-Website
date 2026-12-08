# Design research

Reviewed on December 8, 2026, before implementation.

## Starting point

The original repository contained `index.html`, `catalog.js`, and `README.txt`. The homepage mixed markup, CSS, illustration templates, filtering and card rendering. It already offered home and section navigation, two useful product categories, a Google Forms handoff, basic order guidance and four FAQ disclosures.

A Chromium baseline run at 320 CSS px showed three cards, no horizontal overflow and one result when Accessories was selected. The hero measured 644 px tall and the collection section started at page offset 874 px. Filter buttons measured 37 px tall. Source review found no skip link, announced result count, or product detail view. The filter logic rebuilt the controls and cards on every selection. Catalog prices were raw strings. The preview flag controlled the notice alone, and the old validator accepted any HTTPS path beginning with `/forms/` on `docs.google.com`, including editor paths.

The original illustrations and UI had no remote asset dependencies. The rebuild preserves local assets and continues to serve the original product names, categories and descriptions as previews.

## Standards and usability

| Source | Finding applied to DCE Store |
| --- | --- |
| [MDN Web Standards](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/The_web_standards_model) and [Responsive Design](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design) | Start with semantic HTML and flexible layouts. Keep the guide, native FAQ disclosures and fallback navigation in HTML. Let grids and spacing respond to available width. |
| [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/) and [Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) | Target AA with text equivalents, visible and unobscured keyboard focus, reflow, and a live result count. Normal text targets 4.5:1 contrast. Large text and relevant non-text UI indicators target 3:1. WCAG 2.2 AA criterion 2.5.8 generally requires 24 × 24 CSS px or one of its exceptions. DCE Store prefers 44 × 44 px controls for touch usability. |
| [MDN HTML dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog) | Use the browser's modal dialog, with a named heading, a visible Close button, Escape dismissal and return focus to the product's View Details button. |
| [Nielsen Norman Group usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) | Show plain-language status and clear feedback. Let students return to the whole catalog with All products. Name Google Forms at the point where students leave the site. |
| [Baymard Product Lists and Filtering](https://baymard.com/research/ecommerce-product-lists) and [Mobile Ecommerce UX](https://baymard.com/research/mcommerce-usability) | Make product images and key item attributes visible while browsing. Use the two useful categories and a count for the three supplied items. Group product specifics in a detail view and keep mobile controls within the viewport. |
| [web.dev Core Web Vitals](https://web.dev/articles/vitals) | Keep the primary image eager and responsive, size images before they load, and defer below-the-fold product media. The field targets are LCP ≤ 2.5 s, INP ≤ 200 ms and CLS ≤ 0.1 at the 75th percentile. Local Lighthouse results describe laboratory runs. |
| [Google Forms responder sharing](https://support.google.com/docs/answer/2839588) | Use the published responder link. Validate the recognized responder paths and verify the department-owned form with an eligible account as part of release. |
| [Cloudflare Pages](https://developers.cloudflare.com/pages/), [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/), and [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) | Cloudflare currently points new static sites to Workers Static Assets. Existing Pages Direct Upload projects can continue uploading static folders. Both paths can serve these files without server code. |
| [Open Graph protocol](https://ogp.me/) | Store page metadata and a 1200 × 630 identity card in the project. Fill in URL fields with the actual hosted HTTPS address before checking the public preview. |

## Visual references

Desktop and mobile browser captures supplemented the public page markup where pages loaded. Some reference pages showed region prompts or partially loaded media. The observations below describe the accessible page elements.

| Reference | Observation and application |
| --- | --- |
| [Apple](https://www.apple.com/) | The campaign headline, short supporting line and one prominent action establish a clear reading order. The mobile header puts most navigation behind a compact trigger. DCE Store uses a short headline and one catalog action in its own split hero. |
| [Nike Philippines](https://www.nike.com/ph/) | Apparel campaigns use bold type, image-led introductions and direct shopping actions. Desktop exposes more categories, while the small header keeps quick actions together. DCE Store carries that emphasis into the preview photography and keeps the action label explicit. |
| [UNIQLO Philippines](https://www.uniqlo.com/ph/en/) | Public page markup exposes clothing categories in familiar shopping language. The direct browser capture returned 403, so responsive layout, visual styling and interactions were unverified. DCE Store uses plain category names and a short filter row. |
| [Linear](https://linear.app/) | The captured header collapses its dense desktop navigation at small widths. Public page content pairs concise headings with text and visual demonstrations. DCE Store uses a compact header, aligned edges and a restrained monospace label in its own palette. |
| [Nothing](https://nothing.tech/) | Product media and short editorial copy lead the public page, with distinct paths to categories. The region prompt remained visible in the visual captures. DCE Store uses a product-led image and simple category controls, and keeps all student information on the same page until the Google Forms handoff. |

The storefront's current palette follows the DCE CyberWolves logo across the interface, preview artwork, favicon and share card. Gold leads the shopping action, while cyan identifies focus on dark surfaces. The [design system](design-system.md) records the color roles and contrast checks.
