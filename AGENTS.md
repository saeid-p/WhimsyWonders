# Whimsy Wonders Studio agent guide

## Project shape
- This repository publishes a static site from `docs/` with GitHub Pages.
- Keep the site client-only: HTML, CSS, JavaScript modules, JSON, and static assets. Do not add a server, API, build step, framework, or dependency unless explicitly requested.
- Start page work in `docs/index.html`; it is the small page shell. Styles live in `docs/styles.css`, Etsy listings in `docs/items.json`, portfolio examples in `docs/portfolio.json`, and behavior is split into `docs/js/catalog.js`, `docs/js/portfolio.js`, `docs/js/scroll-reveal.js`, `docs/js/render.js`, and `docs/js/app.js`.
- Read `docs/AGENTS.md` before changing anything in `docs/`.

## Efficient changes
- Change catalog copy, Etsy listing photos/videos, categories, prices, or shop links in `docs/items.json`; do not duplicate catalog records in JavaScript. Etsy-hosted media should remain referenced by URL, not downloaded.
- Portfolio examples and their local image paths live in `docs/portfolio.json`; keep them distinct from currently listed Etsy products.
- Change appearance in `docs/styles.css`. Keep page structure in the HTML and interactive behavior in the small JS modules.
- Keep edits scoped to the requested feature. Do not inspect or modify unrelated sibling projects.
- Preserve relative paths so GitHub Pages works when the repository is published below a user or organization URL.

## Verification
- Check catalog JSON with `python3 -m json.tool docs/items.json`.
- Check JavaScript module syntax with `node --input-type=module --check < path/to/file.js`.
- Preview the `docs/` directory using a local static file server (for example, `python3 -m http.server --directory docs 8000`) because browsers restrict JSON fetches from `file://`.
- No package installation or build is required.
