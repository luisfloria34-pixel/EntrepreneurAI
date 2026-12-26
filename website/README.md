# Website overlay
`worker.js` runs in front of the static site (Cloudflare Worker `app`). It updates prices, texts and the "first 100" offer in all five languages.
The static files live elsewhere. A full upload of those files without this worker removes the offer and brings the old prices back.
Upload needs `run_worker_first: ["/*","!/assets/*"]` and the `_headers` rules (CSP and others). A version upload without `_headers` drops all security headers.
