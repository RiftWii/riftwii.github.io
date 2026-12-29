# riftwii.github.io

GitHub Pages serves [RiftWii](https://riftwii.com/) from `site/`. The home page covers setup and community links. Download buttons lead to [the latest ZIP and release notes](https://riftwii.com/download.html). Features, tutorials and credits each have their own page. The Themes page reads previews, ZIP files and `themes.json` from [RiftWii/themes](https://github.com/RiftWii/themes) at [riftwii.com/themes/](https://riftwii.com/themes/).

The code is in [KakarottoCake/Riftwii](https://github.com/KakarottoCake/Riftwii).

## How it works

- Everything the site serves is in `site/`, as plain HTML, CSS, JavaScript and images. Nothing is built or generated.
- The bar at the top and the footer are the same on every page. There is no build step to share them, so a change to either goes into every page: the ones in `site/`, the guide and the tutorials. `site/css/header.css` styles them, together with the sky and the font, and `site/java/header.js` runs the sky, the Animations button and the menu on a phone.
- Each page is a separate document. Put `site/java/pages.js` first in the head to prepare linked pages early. Keep `<i id="pageEnd" hidden></i>` last in the body so the browser knows when the page is complete. Copy the sky markup from an existing page.
- A tap changes the link color immediately. A thin line appears after 300 ms if the visitor is still waiting. Browsers with cross-document view transitions fade the old content out before bringing the new content in. The bar and sky stay in place. Reduced motion and the footer's Animations setting can each turn the transition off.
- **check** runs on every pull request, using `scripts/check_site.py`. It fails when:
  - a page links to a file in `site/` that doesn't exist;
  - a file is over 5 MB;
  - a file has a type the site doesn't serve.

  It also warns, without failing, when a Wii Hacking Guide step that changes the console hasn't been checked by a person (see below).
- **publish** runs on every push to `main`. It runs the same check, then deploys `site/` to Pages.

## Site files

Each page loads the styles and scripts it needs from `site/css/` and `site/java/`. The shared files cover navigation, the sky, lists and picture previews. See the [site file guide](site/README.md) for the page files and data sources.

`site/java/pages.js` caches the latest GitHub release for ten minutes. `site/download.html` and `site/java/download.js` show its notes and start the full ZIP download after three seconds. The guide links straight to that ZIP. The setup instructions remain at `index.html#download`.

## The Wii Hacking Guide

Start at `site/guide/index.html`. The console links lead to the Wii and Wii Family Edition introduction or the separate Wii U and Wii mini pages. The five parts are `sd-card.html`, `homebrew-channel.html`, `backup.html`, `cios.html` and `riftwii.html`. Only the last part also applies to the Wii U.

The Wii U guide starts at `wii-u.html` and goes on in the pages that begin with `wii-u-`. The Wii mini guide starts at `wii-mini.html` and goes on in the pages that begin with `wii-mini-`. RiftWii needs an SD card slot, so it does not run on a Wii mini, and that guide says so first. Never let a file name, version or slot number of one console into the pages of another. `wii-u-sd-card.html` links to version 2.1.1 of vWii Compat Installer on purpose: the steps describe the menu of that version.

The instructions and navigation work without JavaScript. Keep step IDs and the old link redirects in the start page together when moving steps. `site/css/guide.css` styles the guide. `site/java/guide.js` handles the theme button and the latest RiftWii ZIP link.

Wrong instructions can break someone's console, so:

- Take every button name, file name, version and number from the tool's own project, link to it in the step's "Checked on" line, and update the date.
- Never put Wii U or Wii mini instructions in a Wii step. Each console needs its own.
- A step that changes the console has `data-review="pending"` until a person has followed it on a real console. Then put their name and the day there, like `data-review="Name, 2026-12-31"`. While it's pending, the step shows readers a "Draft" note and the check warns. Any change to such a step sets it back to `pending`.
- Keep the visible Draft note with each pending step. Update the part links and the previous and next links by hand.

## Working on it

Open `site/index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server -d site 8000
```

Then open http://localhost:8000/. The Themes page reads `/themes/themes.json` from the same server when opened on localhost, so to see cards locally put a copy of the published `themes.json` (with its previews and zips) in a folder and serve it at `/themes/`. Run the check before you push:

```bash
python3 scripts/check_site.py site
```

Changes go to `main` through a pull request, and `check` has to pass.
