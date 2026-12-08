# DCE Store

DCE Store is the department merchandise catalog of the University of Mindanao Department of Computing Education Student Government. Students browse merchandise here and use the campaign's official Google Form to order. The Forms, Sheets, and Drive files are managed by the department outside the storefront.

The supplied catalog contains three sample listings. Preview mode is enabled.

## Preview on your computer

Install Node.js 24 with npm. From the repository root, start Wrangler's local server.

```powershell
npx.cmd wrangler dev --port 8000
```

Use `npx` on macOS or Linux. Open the local storefront over HTTP to load the catalog. If you opened `public/shop.html` directly, start Wrangler and choose **Open local preview**. Stop the server with **Ctrl+C**. [Local home](http://127.0.0.1:8000/) · [Local shop](http://127.0.0.1:8000/shop)

## Deploy to Cloudflare Workers from GitHub

1. Commit and push the repository changes, including `public/` and `wrangler.jsonc`, to the GitHub `main` branch.
2. In the department's Cloudflare account on the Workers Free plan, open **Workers & Pages → Create application → GitHub**. Authorize the integration and select this repository. For an existing `dce-store-website` Worker, use **Settings → Builds → Connect**. [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
3. Enter the settings below and select **Save and Deploy**. Open the assigned `workers.dev` URL after deployment. Future pushes to `main` trigger a deployment.

| Setting | Value |
| --- | --- |
| Worker name | `dce-store-website` |
| Production branch | `main` |
| Root directory | Repository root (leave blank) |
| Build command | `exit 0` |
| Deploy command | `npx wrangler deploy` |
| Static assets directory (set in `wrangler.jsonc`) | `./public` |

The storefront uses browser-native HTML, CSS, and JavaScript, so `exit 0` is a no-op. Keep documentation, tests, secrets, and private configuration outside `public/`. Cloudflare applies `public/_headers` to static responses and serves the storefront files directly. [Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Asset configuration](https://developers.cloudflare.com/workers/static-assets/binding/)

## Officer handover

- [Catalog, artwork, branding, and release checklist](docs/maintenance.md)
- [Publish or update on Cloudflare](docs/deployment.md)
- [Design research and baseline](docs/design-research.md)
- [Design system](docs/design-system.md)
- [Source structure](docs/architecture.md)
- [Test results and screenshots](docs/testing.md)

## Run catalog tests

With Node.js 24, run `node --test tests/catalog-model.test.mjs` from the project folder. The [testing notes](docs/testing.md) include the browser checks and how to repeat them.
