# prod. alfi

One-page site for alfi, an underground producer from germany (dark rage / experimental / melodic rage).

Plain HTML, CSS and JS. No build step, no trackers. The one display font (Pirata One) is self-hosted, everything else is Arial.

- `index.html` – content (beats, about, links, contact)
- `style.css` – dark mode and light mode (photocopy look), picked from the device setting
- `main.js` – follows the device theme, audio player (play/pause, seek, one beat at a time), effects, copy email
- `assets/` – photos, cover art, fonts

## Add a new beat

Copy a `<li class="beat" ...>` block in `index.html`, change `data-title`, the labels, the cover
(square, 300×300, in `assets/`) and the `<audio src>`. Put the MP3 in `assets/audio/`.

Expected audio files right now:

- `assets/audio/error404.mp3`
- `assets/audio/u-were-the-problem.mp3`

Without them the player shows the beat as "not available".

## Run locally

```sh
python3 -m http.server
```

## Deploy

Works on any static host: GitHub Pages, Netlify, Cloudflare Pages.

When the site has a domain, add `<meta property="og:image" content="https://YOUR-DOMAIN/assets/alfi.jpg">` (must be an absolute URL) so link previews show the photo.
