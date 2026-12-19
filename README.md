# Portfolio — Raihani Salsabila Azzahra

Soft Blue Dreamy portfolio. Static site: open `index.html` (no build step).

- `index.html` — all content (Indonesian), semantic sections, inline SVG sprite for icons/decor
- `styles/main.css` — design tokens (colour palette in `:root`), then sections 1–12 in order
- `scripts/main.js` — reveal-on-scroll, nav highlight, project filter, lightbox, hero sparkles
- `images/optimized/` — WebP versions actually used by the page (thumbnails + large preview)
- `images/` — original photos/screenshots (kept untouched; not loaded by the page)
- `css/bootstrap.min.css`, `js/core/*` — Bootstrap 4 grid + mobile menu (jQuery is only needed for that)

Every card has a photo slider (`.slider` > `.slider-track` > one `<button class="project-media">` per photo). A card with one photo looks as before; add more `project-media` buttons and it becomes a swipeable gallery automatically (arrows, dots, counter, lightbox arrows). To add a project: copy one `<article class="project-card">` in `index.html`, put a ~800px WebP thumbnail
and a ~1600px WebP preview in `images/optimized/`, and set `data-cat="design"` or `"web"`.
