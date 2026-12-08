# DCE Store

DCE Store is the department merchandise catalog of the University of Mindanao Department of Computing Education Student Government. Students browse merchandise here and use the campaign's official Google Form to order. The Forms, Sheets, and Drive files are managed by the department outside the storefront.

The supplied catalog contains three sample listings. Preview mode is enabled.

## Preview on your computer

1. Install Python 3 if needed. Open a terminal in the project folder.
2. Start the local file server.

   ```powershell
   python -m http.server 8000 --bind 127.0.0.1
   ```

   Use `python3` if that is the Python command on your computer. If port 8000 is busy, use 8001 in the command and URL.
3. Open [the local storefront](http://127.0.0.1:8000/) and refresh the page after editing. Stop the server with **Ctrl+C**. Open the HTTP address because browsers generally block JavaScript module imports when opening `index.html` directly.

The website uses browser-native HTML, CSS, and JavaScript. Serving the site requires only a static file host.

## Officer handover

- [Catalog, artwork, branding, and release checklist](docs/maintenance.md)
- [Publish or update on Cloudflare](docs/deployment.md)
- [Design research and baseline](docs/design-research.md)
- [Design system](docs/design-system.md)
- [Source structure](docs/architecture.md)
- [Test results and screenshots](docs/testing.md)

## Run catalog tests

With Node.js 24, run `node --test tests/catalog-model.test.mjs` from the project folder. The [testing notes](docs/testing.md) include the browser checks and how to repeat them.
