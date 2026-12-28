# riftwii.github.io

RiftWii's website: the home page, the Themes page (`site/themes.html`), tutorials and credits, served by GitHub Pages at **https://riftwii.github.io/**. The community themes live in their own repository, [RiftWii/themes](https://github.com/RiftWii/themes), and are served under the same address at https://riftwii.github.io/themes/ (just `themes.json`, previews and zips; the page people browse is this site's https://riftwii.github.io/themes.html, which reads `themes.json` from there).

The code is in [KakarottoCake/Riftwii](https://github.com/KakarottoCake/Riftwii).

## How it works

- Everything the site serves is in `site/`, as plain HTML, CSS, JavaScript and images. Nothing is built or generated.
- The bar at the top and the footer are the same on every page. There is no build step to share them, so a change to either goes into every page: the ones in `site/`, the guide and the tutorials. `site/css/header.css` styles them, together with the sky and the font, and `site/java/header.js` runs the sky, the Animations button and the menu on a phone.
- Pages fade into each other. `site/java/pages.js` comes first in every page's head and gets the next page ready early; the last element of every page is `<i id="pageEnd" hidden></i>`, which tells the browser the page is complete. A new page needs both, and the sky's markup from an existing page.
- **check** runs on every pull request, using `scripts/check_site.py`. It fails when:
  - a page links to a file in `site/` that doesn't exist;
  - a file is over 5 MB;
  - a file has a type the site doesn't serve.

  It also warns, without failing, when a Wii Hacking Guide step that changes the console hasn't been checked by a person (see below).
- **publish** runs on every push to `main`. It runs the same check, then deploys `site/` to Pages.

## The Wii Hacking Guide

`site/guide/index.html` holds every step, `site/java/guide.js` shows the ones for the reader's console, and `site/css/guide.css` is its look. The comment at the top of the page lists the attributes a step uses.

Wrong instructions can break someone's console, so:

- Take every button name, file name, version and number from the tool's own project, link to it in the step's "Checked on" line, and update the date.
- Never put Wii U or Wii mini instructions in a Wii step. Each console needs its own.
- A step that changes the console has `data-review="pending"` until a person has followed it on a real console. Then put their name and the day there, like `data-review="Name, 2026-12-31"`. While it's pending, the step shows readers a "Draft" note and the check warns. Any change to such a step sets it back to `pending`.
- When you add, remove or move a task, raise `STORE_VERSION` in `guide.js`, so readers' saved ticks don't land on the wrong task.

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
