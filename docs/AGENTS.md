# Static showcase guide

## File map
- `index.html`: semantic page sections, metadata, and local font/style/script references.
- `styles.css`: all layout, responsive rules, typography, and interaction states.
- `items.json`: the single source of truth for gallery products and portfolio concepts.
- `portfolio.json`: images and captions for portfolio examples; these are separate from Etsy listings.
- `js/catalog.js`: fetches and validates the JSON catalog.
- `js/portfolio.js`: loads, filters, and previews local portfolio images.
- `js/render.js`: renders collection controls, results, item cards, and error/empty states.
- `js/app.js`: owns UI state and connects user input to the renderer.
- `js/scroll-reveal.js`: reveals selected content as it enters the viewport and respects reduced-motion preferences.
- `images/`: static fallback or locally maintained artwork.

## Catalog records
Each item record represents a currently listed Etsy item and uses `id`, `name`, `listingTitle`, `category`, `description`, `price`, `image`, `alt`, `shopUrl`, and `tags`; `videoUrl` is optional. Reference Etsy-hosted image/video URLs directly—do not copy media into this repository. `shopUrl` must link to the matching listing, never a placeholder. The Etsy listing remains authoritative for current price, options, availability, shipping, and media. Do not invent reviews or product claims.

Portfolio records in `portfolio.json` use local image paths and descriptive `title`, `category`, and `alt` text; `videoUrls` may contain one or more local video paths, with `image` used as the poster. Multiple videos on one record render as an in-card carousel; do not combine videos belonging to different projects. Records are shown in one image slideshow only when they share an explicit `groupId` within a category; records without one remain separate, even when their titles match. Use the same `groupId` only for examples that belong together, and retain a consistent, unnumbered title for each group. They are inspiration examples and must not be presented as active Etsy listings or linked to a shop listing. Keep faith-related designs accurately named and respectful. Category filters are independently toggleable; with no category selected, show all projects grouped under their category headings. The native media dialog must stay centered without moving the page, offer previous/next buttons and Left/Right arrow-key navigation, autoplay selected videos, and stop playback when closed or switched. Scroll reveals must respect reduced-motion preferences.

## Constraints and checks
- GitHub Pages serves this directory as static files. Use relative asset/fetch paths for local files and direct external URLs for Etsy-hosted listing media. Keep client-side only: no API endpoints, secrets, customer uploads, or server-dependent features.
- Keep each file focused; avoid embedding catalog data, styles, or renderer logic in `index.html`.
- After catalog edits, run `python3 -m json.tool items.json`. After JS edits, run `node --input-type=module --check < path/to/file.js`. A static local server is needed to preview the JSON fetch.
