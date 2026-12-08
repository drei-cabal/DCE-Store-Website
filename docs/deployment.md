# Deploy and update on Cloudflare

Cloudflare currently directs new static sites to **Workers Static Assets**. Requests served directly as static assets are free under Cloudflare's documented pricing. The storefront can also run on an existing **Cloudflare Pages Direct Upload** project. Use the department's Free account and the assigned hosting subdomain. [Cloudflare Pages overview](https://developers.cloudflare.com/pages/) · [Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)

## Prepare the upload folder

1. Follow the [catalog release checklist](maintenance.md) and keep a dated backup of the intended release.
2. Create a clean upload folder. Put `index.html`, `catalog.js`, `_headers` and the `assets/`, `css/`, and `js/` folders directly inside it. These are the public files. Leave repository metadata, docs, tests, forms records, credentials, backups and receipts outside it.
3. For the provided Wrangler configuration, name this folder `public` and put it in the repository root. In PowerShell, run the following from the project folder when preparing a fresh `public` folder.

   ```powershell
   New-Item -ItemType Directory -Path public
   Copy-Item -LiteralPath index.html,catalog.js,_headers,assets,css,js -Destination public -Recurse
   ```

   For each release, start with a fresh staging folder or archive the previous staging folder first. That keeps retired images and stale catalog files out of the next upload.

## New project using Workers Static Assets

1. Install Node.js and npm, and prepare `public` as above. The repository's `wrangler.jsonc` points to `./public` and gives the static-only Cloudflare project a name. Confirm the name under the approved department account.
2. From the repository folder, run these commands and sign in with your authorized Cloudflare account. On a shell that uses `npx` directly, omit `.cmd`.

   ```powershell
   npx.cmd wrangler login
   npx.cmd wrangler deploy
   ```

   Wrangler uploads the files and reports the assigned HTTPS address. Future updates use the same configuration, rebuilt upload folder and `wrangler deploy`. Check the dashboard's deployment history and confirm the new version at the assigned URL. [Cloudflare Workers static deployment](https://developers.cloudflare.com/workers/static-assets/get-started/) · [Wrangler configuration](https://developers.cloudflare.com/workers/static-assets/binding/)

## Existing Pages Direct Upload project

Open **Workers & Pages**, select the department's existing Direct Upload project, and choose **Create a new deployment**. Choose the environment, then upload the assets folder or a ZIP containing its contents. Check the preview or production URL shown in the dashboard and confirm the correct project before sharing. Pages Git-integrated projects follow their connected repository workflow. [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## Verify the hosted release

- Open the HTTPS address on a phone and desktop. Check the catalog, links, artwork, and preview or live status. For a live item, verify the responder access with an eligible student account and follow the department's own test-submission procedure.
- In `index.html`, set `og:image` to the actual absolute HTTPS URL for `assets/store-social.jpg` and add `<meta property="og:url" content="ACTUAL_HTTPS_URL">` using the actual storefront URL. Publish the updated files. Check the result in Meta Sharing Debugger once the image is public. The repository includes a relative image path for local preview. [Open Graph protocol](https://ogp.me/) · [Meta Sharing Debugger](https://developers.facebook.com/tools/debug/)
- Check that Cloudflare applies the response headers from `_headers`. The static policy limits asset execution and loading to the site, blocks embedding, and disables browser permissions the storefront does not use. [Workers headers](https://developers.cloudflare.com/workers/static-assets/headers/) · [Pages headers](https://developers.cloudflare.com/pages/configuration/headers/)
- In Cloudflare, give successor officers the access they need on the department-controlled account. Have them check the project and release history before transferring responsibilities. Retain a known-good release package and its deployment information under department control. [Cloudflare account members and permissions](https://developers.cloudflare.com/fundamentals/manage-members/)
