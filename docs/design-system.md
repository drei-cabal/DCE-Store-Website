# Design system

The storefront palette is based on the supplied DCE CyberWolves logo. Graphite, silver, and cool white form the base, with cyan and gold drawn from the two eyes. The gold is softened for larger surfaces such as the main button.

| Role | Token or value | Use |
| --- | --- | --- |
| Graphite and silver | `--graphite` / `#222222`, `--silver` / `#c7c6c9` | Hero, ordering guide, footer and filled controls, with silver supporting text |
| Gold | `--gold` / `#f4c430` | Hero heading accent, Browse merchandise and Order Now |
| Cyan | `--cyan` / `#00c7d0` | Storefront mark, guide icons and keyboard focus on dark surfaces |
| Dark cyan | `--focus` / `#00696e` | Keyboard focus and preview notice rule on light surfaces |
| Surfaces and text | `--paper`, `--surface`, `--soft`, `--ink`, `--muted` | Neutral page and cards with graphite text |
| Availability | Preview, open, coming-soon, closed and unavailable color pairs | Each badge displays its full text label alongside color |
| Type | System sans and system monospace, 550/700/800 weights | Body at 1 rem, labels at .75 rem, fluid product, section and hero headings |
| Spacing and size | 4 px increments at a 16 px base, 82 rem maximum content width, fluid gutters | Shared container edges and spacing across sections |
| Corners, borders and shadow | 4 px corner radius, 1 px borders and one modal shadow | Squared cards, clear control edges and dialog separation |
| Controls | Filled, accent and outline variants, a 3 px focus ring, 44 px preferred targets | Hover and pressed feedback, visible keyboard focus and usable touch controls. The selected category has an underline. |
| Motion | 160 ms feedback, disabled under `prefers-reduced-motion` | Short button transitions and modest product-image hover on pointer devices |

Update palette, type, spacing, radii and motion in [tokens.css](../public/css/tokens.css). Layout changes use native CSS media queries in [store.css](../public/css/store.css). At 38 rem the catalog becomes two columns, at 48 rem the navigation and hero switch to desktop layouts, and at 58 rem the catalog becomes three columns. The navigation threshold matches the media query in [main.js](../public/js/main.js). Native media queries require literal breakpoint values.

The main button label measures 10.70:1 against gold. Silver text measures 9.36:1 against graphite. Keyboard focus measures 7.64:1 on graphite and 5.99:1 on the light page. Availability uses visible labels alongside colors, and the selected category adds an underline. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Nielsen Norman Group usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/)

## Preview imagery

The shirt, jersey, lanyard and hero flat lay were edited with the built-in ImageGen tool to reflect the CyberWolves palette and exported as WebP files. These images illustrate product types. Use approved artwork in `public/assets/products/` for real listings.

- Hero flat lay in [small](../public/assets/preview/collection-small.webp), [medium](../public/assets/preview/collection-medium.webp) and [large](../public/assets/preview/collection.webp)
- [Shirt](../public/assets/preview/shirt.webp), [jersey](../public/assets/preview/jersey.webp) and [lanyard](../public/assets/preview/lanyard.webp)
- [Storefront share card](../public/assets/store-social.jpg) and [favicon](../public/assets/store-icon.svg)

The [production prompts](image-prompts.md) record the mockup briefs. The share card uses the storefront wordmark and institutional text so it can accompany either a preview or a live release.
