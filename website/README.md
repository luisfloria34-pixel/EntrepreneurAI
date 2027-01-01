# Website overlay
`worker.js` runs in front of the static site (Cloudflare Worker `app`). It updates prices, texts and the "first 100" offer in all five languages.
The static files live elsewhere. A full upload of those files without this worker removes the offer and brings the old prices back.
Upload needs `run_worker_first: ["/*","!/assets/*"]` and the `_headers` rules (CSP and others). A version upload without `_headers` drops all security headers.
`pages.js` holds the guide pages, sitemap and other search files. `fresh.js` brings the static pages up to the state of the app (pictures, film, certificate, business, discount, terms). `en.js` holds the ten English model pages, `count.js` the cookie-free view counter, privacy text and short intro, `notes.js` the launch wording and phone number. Always upload all six files together (`worker.js`, `pages.js`, `fresh.js`, `en.js`, `count.js`, `notes.js`). `spots.js` is no longer used by the live site.
`media/` holds the app pictures and clips. They are served by a second Worker, `app-media` (path `/m/<file>`), bound to `app` as `MEDIA`. Upload them with 32-character hashes, shorter ones answer with error 500.
Bindings: `ASSETS`, `MEDIA` (service `app-media`), `VIEWS` (Analytics Engine, dataset `web_views`). Without `VIEWS` the site works but counts nothing.
The Pages projects `entrai` and `entrepreneurai-beta` only forward to the main address.
