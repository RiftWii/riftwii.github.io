<!-- SPDX-FileCopyrightText: 2026 RiftWii contributors -->
<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

# RiftWii website

GitHub Pages serves the files in this directory directly. There is no build step.

## Preview locally

Run `python -m http.server -d site 8000` from the repository root and open [the preview](http://localhost:8000/). Press Ctrl+C to stop it. Run `python scripts/check_site.py site` to check local links and guide review flags.

## Pages

The home page links to `features.html`, `tutorials.html` and `credits.html`. Keep the old section redirects in `index.html` working. The feature list comes from `features.md` and the credits come from `credits.md`.

The setup guide is `guide/index.html`. The other pages in `guide/` only lead old links to it. Hacking steps belong to the [Wii Hacks Guide](https://wii.hacks.guide/), not here. See the [notes on the setup guide](../README.md#the-setup-guide).

Copy header and footer edits to every page, including guide and tutorial pages. When changing a CSS or JavaScript file, update its `?v=` on every page that loads it.

## Styles and scripts

- `css/header.css` and `java/header.js` handle the bar, footer, sky and motion settings. `java/pages.js` prepares the next page and shares the latest release. Keep it in the head and keep `#pageEnd` last in the body.
- `pageswap` and `pagereveal` in `java/pages.js` identify the outgoing and incoming content. Keep the main content in a top-level `main` or the guide's `.layout`. The order of `.map-part` links determines which side the next guide part enters from. The shared variables in `css/header.css` set a 65 ms fade out followed by a 185 ms fade in over 18 px with ease-out.
- `css/style.css` holds common styles for the top-level pages. `css/home.css` also styles Features, Tutorials and Credits. The animated title uses `css/logo.css` and `java/home.js`.
- `java/features.js`, `java/tutorial-list.js` and `java/credits.js` load the three lists. The last two have matching stylesheets. `css/tutorials.css` styles the individual tutorials.
- Themes, Apps, Compatibility and Rooms share `css/catalogue.css`. Apps and Rooms have extra stylesheets. Their scripts use the page names. `java/script.js` contains shared list helpers. Themes and Compatibility read data under `/themes/` and `/compatibility/`. Apps reads the Rift Store list and its icons from `https://apps.riftwii.com/`. Browsers let only `https://riftwii.com` read that list, so it doesn't load in a local preview. RiftPlay tests use `riftplay.json`.
- `css/guide.css` and `java/guide.js` belong to the guide. `css/lightbox.css` and `java/lightbox.js` handle full-screen pictures. Shared pictures and fonts are in `resources/`. The guide and tutorials also have their own pictures.
- `download.html`, `css/download.css` and `java/download.js` show the latest release through the section before “What to test.” A new visit starts a three-second countdown once the page is visible. A reload or return visit through browser history leaves the manual link available. Without JavaScript the link opens GitHub.

## Tutorials

1. Add the tutorial HTML file to `tutorials/`.
2. Add its filename to `tutorials.json` and the fallback list `TUTORIAL_FALLBACK_FILES` in `java/tutorial-list.js`.
3. Check the list and search on `tutorials.html`.
