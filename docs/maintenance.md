# Maintain the storefront

## Add or update merchandise

Open [catalog.js](../public/catalog.js). Copy an existing product object, place it in the `products` array and use a unique lowercase `id` with hyphens. Keep the commas and quotes in place.

| To update | What to edit |
| --- | --- |
| Name, category or collection | Set `name` and `category`. Add `campaign` when an official collection name is available. |
| Price | Enter a positive peso amount as a number such as `350` or `350.50`. Use `null` if the price is pending. Currency defaults to PHP. |
| Description and options | Set `description`. Add `sizes` or `variants` as lists of strings. Add `material`, `orderInstructions`, `paymentInstructions`, and `policies` when approved for publication. |
| Photos | Create `public/assets/products/` and copy the authorized photos into it. Use WebP or AVIF where practical, and use filenames with letters, numbers, hyphens or underscores. In `images`, use paths relative to `public/` and provide meaningful `alt` text, plus the pixel `width` and `height`. Put the main image first. An optional `caption` can identify Front or Back. |
| Size chart | Provide `sizeChart` as plain text with sizes and measurements, or an image record in the same shape as a product photo. For a chart image, provide its key measurements as a text alternative. |
| Deadline | Use an optional `orderDeadline` in `YYYY-MM-DD` format. Ordering ends at midnight Philippine time after that date. |
| Catalog placement | Set `displayOrder` to a number. Lower values appear first. |
| Featured merchandise | Set `featured: true` on one live listing with authorized artwork. If several are marked, the first eligible item by display order supplies the hero. |

An official image record looks like this. Use the filename and dimensions of your approved photo.

```js
{ src: 'assets/products/shirt-front.webp', alt: 'Front of the department shirt', width: 900, height: 600, caption: 'Front' }
```

## Open and close ordering

1. In the department-owned Google Form, publish the correct campaign and copy the **responder link**. Use the long published `viewform` address or the official `forms.gle` short link. Verify that an eligible UMindanao account can access it and that it matches the merchandise, deadline, payment instructions and applicable policies. [Google Forms publishing help](https://support.google.com/docs/answer/2839588)
2. Paste that link into `orderUrl`. Enter the official PHP price and add approved primary art under `public/assets/products/`, then set the item's `status` to `'open'`. Preview assets under `public/assets/preview/` and images marked `illustrative: true` cannot unlock ordering.
3. Set the global `previewMode` to `false` only after you have checked the release. Keep `orderUrl` empty in publicly hosted preview catalogs because the catalog file can be downloaded.
4. On the local site, confirm status, price, image, and both Order Now links. Open the link from a phone or desktop and verify the official form with the school's chosen release procedure.
5. Use `'coming-soon'` for announced merchandise awaiting its launch, `'closed'` when ordering has ended, `'unavailable'` for temporarily unavailable merchandise, and `'preview'` for samples. For a close, update and republish the catalog and manage responses directly in Google Forms.

## Update branding and help

Use `public/css/tokens.css` for authorized color changes. The current palette and type usage are recorded in the [design system](design-system.md). The favicon and social share image are in `public/assets/`. Update storefront wording, FAQs and approved official contact details in `public/index.html`. Check edits on a narrow phone and desktop, and review the FAQ language against each campaign's actual policies.

## Hand over and back up

Keep the source, published release folder or ZIP, approved artwork, and a dated release note in department-controlled storage. Keep Google Forms, order records, and receipts in restricted department Google Workspace locations. Review the successor's repository, Cloudflare and Google Workspace access with the department before the outgoing officer leaves. Use individual access and test the successor's ability to preview, prepare an update and locate the backup. The [deployment guide](deployment.md) covers the hosting handoff.
