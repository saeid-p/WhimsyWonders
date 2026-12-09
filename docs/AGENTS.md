# Static showcase guide

## File map
- `index.html`: semantic page sections, metadata, and links to local assets only.
- `styles.css`: all layout, responsive rules, typography, and interaction states.
- `items.json`: the single source of truth for gallery products and portfolio concepts.
- `js/catalog.js`: fetches and validates the JSON catalog.
- `js/render.js`: renders collection controls, results, item cards, and error/empty states.
- `js/app.js`: owns UI state and connects user input to the renderer.
- `images/`: static fallback or locally maintained artwork.

## Catalog records
Each record represents a currently listed Etsy item and uses `id`, `name`, `listingTitle`, `category`, `description`, `price`, `image`, `alt`, `shopUrl`, and `tags`; `videoUrl` is optional. Reference Etsy-hosted image/video URLs directly—do not copy media into this repository. `shopUrl` must link to the matching listing, never a placeholder. Prices are snapshots and the Etsy listing remains authoritative for current price, options, availability, shipping, and media. Do not invent reviews or product claims. Keep faith-related designs accurately named and respectful.

## Constraints and checks
- GitHub Pages serves this directory as static files. Use relative asset/fetch paths for local files and direct external URLs for Etsy-hosted listing media. Keep client-side only: no API endpoints, secrets, customer uploads, or server-dependent features.
- Keep each file focused; avoid embedding catalog data, styles, or renderer logic in `index.html`.
- After catalog edits, run `python3 -m json.tool items.json`. After JS edits, run `node --input-type=module --check < path/to/file.js`. A static local server is needed to preview the JSON fetch.
