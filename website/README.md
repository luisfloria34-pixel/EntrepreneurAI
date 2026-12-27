# Website overlay
`worker.js` runs in front of the static site (Cloudflare Worker `app`). It updates prices, texts and the "first 100" offer in all five languages.
The static files live elsewhere. A full upload of those files without this worker removes the offer and brings the old prices back.
Upload needs `run_worker_first: ["/*","!/assets/*"]` and the `_headers` rules (CSP and others). A version upload without `_headers` drops all security headers.
`pages.js` holds the guide pages, sitemap and other search files. `fresh.js` brings the static pages up to the state of the app (pictures, film, certificate, business, discount, terms). `worker.js` imports both: always upload all three files together. `spots.js` is no longer used by the live site.
`media/` holds the app pictures and clips. They are served by a second Worker, `app-media` (path `/m/<file>`), bound to `app` as `MEDIA`. Upload them with 32-character hashes, shorter ones answer with error 500.
