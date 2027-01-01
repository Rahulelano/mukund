# Mukund Tours & Travels website

- `site.config.mjs` holds the phone numbers, address, email and domain.
- `src/` holds the page content, styles and photos. `dist/` is the finished website: upload its contents to the host.
- Build: `node build.mjs`. Check: `node check.mjs`. No packages to install.

## Before publishing
1. Put the real domain in `siteUrl` in `site.config.mjs`, then run `node build.mjs`. Canonical links, sitemap, structured data and share previews all depend on it.
2. Upload everything inside `dist/`.

## After publishing
1. Create or claim the Google Business Profile with exactly the same name, address and phone as the site. Add its link to `social` in the config.
2. Add the site to Google Search Console and Bing Webmaster Tools, and submit `/sitemap.xml`.
3. Ask real customers for Google reviews.
4. Replace the vehicle photos (`dzire`, `innova`, `traveller` in `src/img`) with photos of your own vehicles.

Destination photos are from Wikimedia Commons. Their licences require the credits page, so keep `/photo-credits/`.
