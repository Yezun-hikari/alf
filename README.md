# prod. alfi

One-page site for alfi, an underground producer from germany (dark rage / experimental / melodic rage).

Plain HTML, CSS and JS. No build step, no trackers, fonts are self-hosted (no Google Fonts request).

- `index.html` – content (beats, about, links, contact)
- `style.css` – dark mode ("flash off") and light mode ("flash on", photocopy look)
- `main.js` – theme toggle, click-to-load YouTube player, cover preview, copy email
- `assets/` – photos, cover art, fonts

## Add a new beat

Copy a `<li class="track" ...>` block in `index.html`, set `data-video` to the YouTube video id,
put a square cover in `assets/` and point `data-cover` at it.

## Run locally

```sh
python3 -m http.server
```

## Deploy

Works on any static host: GitHub Pages, Netlify, Cloudflare Pages.
