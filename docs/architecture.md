# Source structure

| File | Responsibility |
| --- | --- |
| `public/index.html` | Homepage with hero, ordering guide, FAQs and About with the scope disclaimer |
| `public/shop.html` | Merchandise catalog and product details dialog |
| `public/catalog.js` | Officer-editable merchandise records and preview switch |
| `public/css/tokens.css`, `public/css/store.css` | Shared design values, component styles and responsiveness |
| `public/js/load-storefront.js` | Initialize navigation, load the storefront modules and offer recovery when loading fails |
| `public/js/main.js` | Choose and render hero artwork on the homepage |
| `public/js/shop.js` | Start the catalog on the Shop page |
| `public/js/catalog-model.js` | Validate records, recognize responder URLs, format values, and determine whether ordering is open |
| `public/js/catalog-view.js` | Mount product cards once, filter them in place, announce the result count and refresh dated order states |
| `public/js/product-view.js` | Build product cards and dialog contents, handle image fallback and share order controls across both surfaces |
| `public/assets/`, `public/_headers` | Local media and static hosting response headers |
| `wrangler.jsonc` | Cloudflare Worker name and static asset configuration |
| `tests/` | Catalog rule tests and a browser regression check |

Cloudflare serves `public/` as the website root. The homepage and Shop share navigation behavior, styles and merchandise data. Each page loads and preloads the modules used by its own content. Product cards and the details dialog share media, status and ordering controls. One stable slug-style `id` identifies each product. Native controls handle the FAQ disclosure and dialog behavior.

An item becomes orderable only when the catalog is live, the listing is open, its supplied deadline is valid and has yet to end, it has a valid PHP price and responder link, and its primary official image has loaded. Deadlines are optional and use Philippine time. Configuration normalization removes URLs from preview and non-open records before rendering. The source catalog file itself is public wherever it is hosted.

Order links open the official form in a separate tab with `noopener noreferrer`. The URL check validates syntax. Officers confirm the destination, access, and campaign ownership in Google Forms. Only the usual `usp` sharing-source parameter is accepted and it is removed before linking. The site uploads no data and uses no runtime third-party libraries, fonts, or trackers.
