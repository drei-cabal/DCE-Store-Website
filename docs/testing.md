# Verification

Tested locally on Windows on December 8, 2026. Browser automation used Chrome 158, Playwright Core 1.65.2 and axe-core 4.14.1.

The CyberWolves palette was verified with the browser suite against Wrangler's local preview. Additional checks confirmed the selected filter underline, visible keyboard focus on light and dark surfaces, gold Browse merchandise and Order Now controls, and delivery of all six updated WebP assets. The screenshots show the current palette. The Lighthouse table records the earlier modernization audit.

## Results

| Check | Result |
| --- | --- |
| Catalog rules | Six Node tests passed for responder paths, editor and invalid URLs, strict preview mode, opening prerequisites, Manila deadlines, invalid data, and PHP prices. |
| Responsive layout | Chromium passed at 320, 360, 390, 430, 768, 1024, 1440 and 1920 CSS px with no page-level horizontal overflow. The grid showed one, two or three columns at the expected widths. Filters measured at least 44 px high. |
| Delayed catalog | The hero stayed in place while the catalog module response was held on a 390 px screen. The guide started below the first viewport before and after catalog initialization. |
| Catalog recovery | Opening the HTML directly showed the local preview link. Following it opened all three sample products. An HTTP catalog failure showed a reload button and the catalog rendered after retrying. |
| Navigation and accessibility | Keyboard checks covered the skip link, mobile menu, Escape, fragment focus, filter selection and reset, dialog focus and return, native FAQ disclosure, and reduced motion. The dialog's accessibility tree exposed its name, heading and price. Axe reported zero selected WCAG violations on the 390 px catalog, 1440 px catalog, and 390 px product dialog. |
| Functional catalog | Verified three supplied previews, all five availability labels, empty catalog, category filters and counts, product detail fields, multiple images, missing and broken images, unknown prices, invalid and missing order URLs, guarded preview, and short and long allowed responder URLs. The test exercised opening a new tab via a local simulated Google Forms response. |
| Console, network and fallback | No unexpected browser console errors or third-party requests on the supplied preview across tested widths. With scripting disabled, the navigation and catalog fallback remained visible. |
| Static hosting | Cloudflare Miniflare served the staged HTML, modules, CSS, WebP and social JPEG with the expected MIME types and security headers. Documentation, the README, and the raw `_headers` file returned 404. Wrangler 4.171.1 dry-run was blocked when the bundler could not read an ancestor directory in this Windows sandbox. |

The original collection section began at page offset 874 px at 320 px wide. The redesigned section began at 535 px in the same-width check. The original hero was 644 px tall, compared with 454 px after the redesign.

## Lighthouse laboratory results

Lighthouse 13.7.0 audited the staged local HTTP site using the mobile and desktop presets. Scores are out of 100.

| Preset | Performance | Accessibility | Best practices | SEO | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | 100 | 100 | 100 | 100 | 1.6 s | 0 | 10 ms |
| Desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 | 0 ms |

These scores are from controlled local tests. Both presets transferred about 123 KiB. Total blocking time is a lab diagnostic. Real-user Core Web Vitals, including INP, require field measurements. Device testing, testing with assistive technology such as NVDA or VoiceOver, public hosting, Facebook or Messenger preview verification, and real official form access remain pending. Automated scans and tested interactions cover a subset of WCAG conformance.

## Screenshots

- [Desktop storefront, 1440 px](screenshots/desktop.jpg)
- [Mobile storefront, 390 px](screenshots/mobile.jpg)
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
