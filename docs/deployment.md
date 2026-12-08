# Deploy and update on Cloudflare

The storefront uses **Workers Static Assets** on the Workers Free plan. Requests served directly as static assets are free, and the plan includes a monthly Workers Builds allowance. [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Build limits and pricing](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/)

## Publish a release from GitHub

1. Follow the [catalog release checklist](maintenance.md) and preview the site locally. Edit the files directly in `public/` and keep repository documentation, tests, credentials, and order records outside it.
2. Follow the [GitHub setup and deployment settings](../README.md#deploy-to-cloudflare-workers-from-github) for the first release. After setup, push the approved changes to `main` and check the deployment status in the Cloudflare dashboard.

## Existing Pages Direct Upload project

Open **Workers & Pages**, select the department's existing Direct Upload project, and choose **Create a new deployment**. Choose the environment, then upload `public/` or a ZIP containing its contents. Check the preview or production URL shown in the dashboard and confirm the correct project before sharing. Pages Git-integrated projects follow their connected repository workflow. [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## Verify the hosted release

- Open the HTTPS address on a phone and desktop. Check the catalog, links, artwork, and preview or live status. For a live item, verify the responder access with an eligible student account and follow the department's own test-submission procedure.
- In `public/index.html`, set `og:image` to the actual absolute HTTPS URL for `/assets/store-social.jpg` and add `<meta property="og:url" content="ACTUAL_HTTPS_URL">` using the actual storefront URL. Publish the updated files. Check the result in Meta Sharing Debugger once the image is public. The repository includes a relative image path for local preview. [Open Graph protocol](https://ogp.me/) · [Meta Sharing Debugger](https://developers.facebook.com/tools/debug/)
- Check that Cloudflare applies the response headers from `_headers`. The static policy limits asset execution and loading to the site, blocks embedding, and disables browser permissions the storefront does not use. [Workers headers](https://developers.cloudflare.com/workers/static-assets/headers/) · [Pages headers](https://developers.cloudflare.com/pages/configuration/headers/)
- In Cloudflare, give successor officers the access they need on the department-controlled account. Have them check the project and release history before transferring responsibilities. Retain a known-good release package and its deployment information under department control. [Cloudflare account members and permissions](https://developers.cloudflare.com/fundamentals/manage-members/)
