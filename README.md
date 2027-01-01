# Tenuma website

GitHub Pages publishes the static HTML in the root of main at tenuma.ai. Keep CNAME intact. Each product has its own HTML page, with shared styling in style.css and illustrations in assets. The home and database pages each contain a readable client compatibility table. Keep both in sync with the original report.

The cloud catalog is HTML with native disclosure controls. The optional catalog.js script adds filtering, counters and bulk controls. Only product scope is documented.

Preview with `python3 -m http.server 8384 --bind 127.0.0.1`. Run `node _checks/catalog.cjs` with Playwright and Chromium installed, or pass an HTTPS base URL to check the published site. The _checks directory stays out of the Pages build.
