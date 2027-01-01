# Tenuma website

GitHub Pages publishes the static HTML in the root of main at tenuma.ai. Keep CNAME intact. Each product has its own HTML page, with shared styling in style.css and illustrations in assets. The home and database pages summarize supported PostgreSQL clients and link to the products built on Tenuma DBMS. Keep the language summaries in sync with the source image in _checks. Leave the test count out of the site.

The cloud overview describes six core features in static HTML. Keep it focused on product design and consistent with the home and database pages.

Preview with `python3 -m http.server 8384 --bind 127.0.0.1`. Run `node _checks/catalog.cjs` with Playwright and Chromium installed, or pass an HTTPS base URL to check the published site. The _checks directory stays out of the Pages build.
