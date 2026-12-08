# Design system

The storefront uses a provisional forest, lime and cream palette. The type treatment and slash symbol identify the storefront. Use department-provided branding assets when approved.

| Role | Token or value | Use |
| --- | --- | --- |
| Primary | `--forest` / `#152a23` | Hero, ordering guide, footer, filled controls |
| Secondary | `--soft` / `#eef0e8` | Soft surfaces and image placeholders |
| Accent | `--accent` / `#d8fa78` | Primary hero action and accent on dark surfaces |
| Surfaces and text | `--paper`, `--surface`, `--ink`, `--muted`, `--on-dark` | Cream background, white cards, and corresponding text colors |
| Availability | Preview, open, coming-soon, closed and unavailable color pairs | Each badge displays its full text label alongside color |
| Type | System sans and system monospace, 550/700/800 weights | Body at 1 rem, labels at .75 rem, fluid product, section and hero headings |
| Spacing and size | 4 px increments at a 16 px base, 82 rem maximum content width, fluid gutters | Shared container edges and spacing across sections |
| Corners, borders and shadow | 4 px corner radius, 1 px borders and one modal shadow | Squared cards, clear control edges and dialog separation |
| Controls | Filled, accent and outline variants, a 3 px focus ring, 44 px preferred targets | Hover and pressed feedback, visible keyboard focus and usable touch controls |
| Motion | 160 ms feedback, disabled under `prefers-reduced-motion` | Short button transitions and modest product-image hover on pointer devices |

Update palette, type, spacing, radii and motion in [tokens.css](../public/css/tokens.css). Layout changes use native CSS media queries in [store.css](../public/css/store.css). At 38 rem the catalog becomes two columns, at 48 rem the navigation and hero switch to desktop layouts, and at 58 rem the catalog becomes three columns. The navigation threshold matches the media query in [main.js](../public/js/main.js). Native media queries require literal breakpoint values.

## Preview imagery

The shirt, jersey, lanyard and hero flat lay were generated with the built-in ImageGen tool and exported as small WebP files. These images illustrate product types. Use approved artwork in `public/assets/products/` for real listings.

- Hero flat lay in [small](../public/assets/preview/collection-small.webp), [medium](../public/assets/preview/collection-medium.webp) and [large](../public/assets/preview/collection.webp)
- [Shirt](../public/assets/preview/shirt.webp), [jersey](../public/assets/preview/jersey.webp) and [lanyard](../public/assets/preview/lanyard.webp)
- [Storefront share card](../public/assets/store-social.jpg) and [favicon](../public/assets/store-icon.svg)

The [production prompts](image-prompts.md) record the mockup briefs. The share card uses the storefront wordmark and institutional text so it can accompany either a preview or a live release.
