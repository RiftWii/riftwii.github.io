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

  It also warns, without failing, when a setup guide step that changes the console hasn't been checked by a person (see below).
- **publish** runs on every push to `main`. It runs the same check, then deploys `site/` to Pages.

## Site files

[DESIGN.md](DESIGN.md) says how the pages should look and what to keep. Read it before changing a style.

Each page loads the styles and scripts it needs from `site/css/` and `site/java/`. The shared files cover navigation, the sky, lists and picture previews. See the [site file guide](site/README.md) for the page files and data sources.

`site/java/pages.js` caches the latest GitHub release for ten minutes. `site/download.html` and `site/java/download.js` show its notes and start the full ZIP download after three seconds. The guide links straight to that ZIP. The setup instructions remain at `index.html#download`.

## The setup guide

`site/guide/index.html` is one page about setting up RiftWii. It doesn't explain how to hack a console: it links to the [Wii Hacks Guide](https://wii.hacks.guide/) for that, so players have one place for those steps and get help from the people who wrote them. Don't add hacking steps here. Suggest improvements to [their guide](https://github.com/hacks-guide/Guide_Wii) instead.

The other pages in `site/guide/` only lead old links to that page. Keep the step IDs, because other pages link to them.

- Take every button name, file name and number from RiftWii itself, link to its documentation in the step's "Checked on" line, and update the date.
- A step that changes the console has `data-review="pending"` and a visible "Draft" note until a person has followed it on a real console. Then put their name and the day there, like `data-review="Name, 2026-12-31"`, and take the note out. Any change to such a step sets it back to `pending`.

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
