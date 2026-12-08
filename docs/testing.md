# Verification

Tested locally on Windows on December 8, 2026. Browser automation used Chrome 158, Playwright Core 1.65.2 and axe-core 4.14.1.

The CyberWolves palette, Home and Shop routes, and sticky header were verified against Wrangler’s local preview. The screenshots show the current layout.

## Results

| Check | Result |
| --- | --- |
| Catalog rules | Six Node tests passed for responder paths, editor and invalid URLs, strict preview mode, opening prerequisites, Manila deadlines, invalid data, and PHP prices. |
| Responsive layout | Chromium passed at 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px with no page-level horizontal overflow. The grid showed one, two or three columns at the expected widths. Filters measured at least 44 px high. |
| Home and Shop navigation | Browse merchandise opened the separate Shop page. The header stayed pinned while the page scrolled with the viewport scrollbar hidden. The About anchor remained visible below the header. |
| Phone safe areas | Chromium simulated a 59 px top cutout in portrait and 47 px side insets in landscape. On Home and Shop, the sticky header, Menu, and skip link stayed inside the safe area. The About anchor and product dialog also stayed clear of the cutouts. |
| Delayed catalog | The Merchandise heading stayed in place while the catalog module response was held on a 390 px screen. The footer started below the first viewport during loading. |
| Catalog recovery | Opening the HTML directly showed the local preview link. Following it opened all three sample products. An HTTP catalog failure showed a reload button and the catalog rendered after retrying. |
| Navigation and accessibility | Keyboard checks covered the skip link, mobile menu, Escape, fragment focus, filter selection and reset, dialog focus and return, native FAQ disclosure, and reduced motion. The dialog's accessibility tree exposed its name, heading and price. Axe reported zero selected WCAG violations on the 390 px catalog, 1440 px catalog, and 390 px product dialog. |
| Functional catalog | Verified three supplied previews, all five availability labels, empty catalog, category filters and counts, product detail fields, multiple images, missing and broken images, unknown prices, invalid and missing order URLs, guarded preview, and short and long allowed responder URLs. The test exercised opening a new tab via a local simulated Google Forms response. |
| Console, network and fallback | No unexpected browser console errors or third-party requests on the supplied preview across tested widths. With scripting disabled, the navigation and catalog fallback remained visible. |
| Static hosting | Cloudflare’s local runtime served Home, Shop and the shared assets with the expected headers. Documentation, the README, and the raw `_headers` file returned 404 in the earlier static asset check. Wrangler 4.171.1 read 24 public files and completed a deployment dry run. |

At 320 CSS px, the collection section began at page offset 874 px on the original site, 535 px after the initial redesign, and 462 px after the performance update.

## Lighthouse laboratory results

Lighthouse 13.7.0 ran three cold navigations per preset and revision on the local Wrangler site before Home and Shop were separated. The table shows medians from that earlier single-page comparison. LCP measures when the largest visible content finishes rendering. [web.dev Core Web Vitals](https://web.dev/articles/vitals)

| Metric | Mobile before | Mobile after | Desktop before | Desktop after |
| --- | ---: | ---: | ---: | ---: |
| Performance | 100 | 100 | 100 | 100 |
| Accessibility | 100 | 100 | 100 | 100 |
| Best practices | 100 | 100 | 100 | 100 |
| SEO | 100 | 100 | 100 | 100 |
| Largest Contentful Paint | 1.66 s | 1.36 s | 0.50 s | 0.48 s |
| Cumulative Layout Shift | 0 | 0 | 0 | 0 |
| Total blocking time | 10 ms | 14 ms | 0 ms | 0 ms |

Total transferred bytes were about 84 KiB in both versions. The homepage preloads its catalog modules through an HTTP Link header, so the browser can fetch them in parallel. The LCP image still depends on the catalog’s choice of preview or featured artwork. Real-user Core Web Vitals, device testing, testing with assistive technology, public hosting and real official form access remain pending. [MDN module preload](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/modulepreload)

## Simulated mobile shopping

Before Home and Shop were separated, Chromium ran three cold visits at 390 × 720 CSS px with 4× CPU slowdown, 150 ms simulated latency, and 1.6 Mbps download throughput. A separate 390 × 600 scenario used a long product description to test scrolling and Close.

| Check | Before | After |
| --- | --- | --- |
| First card added to the page, median | 1.70 s | 1.38 s |
| Catalog request start, median | 1.33 s | 0.24 s |
| First product photo visible before scrolling | No, photo starts at 753 px | Yes, photo starts at 685 px |
| Browse merchandise reaches the catalog | Pass | Pass |
| Category filter and reset update the result count | Pass | Pass |
| Preview details open and close | Pass | Pass |
| Close remains visible after scrolling long details | Fail | Pass |

The five usability checks scored **3/5 before and 5/5 after**. The rating is task-based and comes from the simulation.

## Screenshots

- [Desktop home, 1440 px](screenshots/desktop.jpg)
- [Mobile home, 390 px](screenshots/mobile.jpg)
- [Desktop shop, 1440 px](screenshots/shop-desktop.jpg)
- [Mobile shop, 390 px](screenshots/shop-mobile.jpg)
- [Mobile product details, 390 px](screenshots/mobile-details.jpg)

## Repeat the browser checks

Start the [local preview](../README.md#preview-on-your-computer) with port 8000. In a second PowerShell window, use Node.js 24 and a locally installed Google Chrome. The tools below install into the ignored `.local-qa` folder for testing. The hosted site needs none of these packages.

```powershell
npm.cmd install --prefix .local-qa --cache .local-qa/npm-cache playwright-core@1.65.2 axe-core@4.14.1
$env:NODE_PATH = (Resolve-Path .local-qa/node_modules).Path
$env:DCE_TEST_URL = 'http://127.0.0.1:8000/'
node tests/browser-check.cjs
```

Set `DCE_SCREENSHOTS` to an output folder before running the browser check if you want fresh screenshots. Run `node --test tests/catalog-model.test.mjs` for the dependency-free catalog checks.
