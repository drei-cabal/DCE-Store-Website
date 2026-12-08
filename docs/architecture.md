# Source structure

| File | Responsibility |
| --- | --- |
| `index.html` | Navigation, hero and catalog structure, guide, FAQs, footer and share metadata |
| `catalog.js` | Officer-editable merchandise records and preview switch |
| `css/tokens.css`, `css/store.css` | Shared design values, component styles and responsiveness |
| `js/main.js` | Initialize navigation, choose hero artwork and start the catalog |
| `js/catalog-model.js` | Validate records, recognize responder URLs, format values, and determine whether ordering is open |
| `js/catalog-view.js` | Mount product cards once, filter them in place, announce the result count and refresh dated order states |
| `js/product-view.js` | Build product cards and dialog contents, handle image fallback and share order controls across both surfaces |
| `assets/`, `_headers` | Local media and static hosting response headers |
| `tests/` | Catalog rule tests and a browser regression check |

This storefront uses two style sheets and four small browser modules. The root catalog stays in its original location to make updates easy. Product cards and the shared details dialog live together because they use the same media, status and ordering controls. One stable slug-style `id` identifies each product. Native controls handle the FAQ disclosure and dialog behavior.

An item becomes orderable only when the catalog is live, the listing is open, its supplied deadline is valid and has yet to end, it has a valid PHP price and responder link, and its primary official image has loaded. Deadlines are optional and use Philippine time. Configuration normalization removes URLs from preview and non-open records before rendering. The source catalog file itself is public wherever it is hosted.

Order links open the official form in a separate tab with `noopener noreferrer`. The URL check validates syntax. Officers confirm the destination, access, and campaign ownership in Google Forms. Only the usual `usp` sharing-source parameter is accepted and it is removed before linking. The site uploads no data and uses no runtime third-party libraries, fonts, or trackers.
