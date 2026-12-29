# riftwii.github.io

RiftWii's website, served by GitHub Pages at **https://riftwii.com/**. The community themes live in their own repository, [RiftWii/themes](https://github.com/RiftWii/themes), and are served under the same address at https://riftwii.github.io/themes/ (just `themes.json`, previews and zips; the page people browse is this site's https://riftwii.github.io/themes.html, which reads `themes.json` from there).

The code is in [KakarottoCake/Riftwii](https://github.com/KakarottoCake/Riftwii).

## How it works

- Everything the site serves is in `site/`, as plain HTML, CSS, JavaScript and images. Nothing is built or generated.
- The look is plain on purpose: `site/css/site.css` is the only style sheet, light or dark follows the reader's device, and nothing glows, floats or fades in. Keep pages short, with normal headings, numbered steps and pictures.
- The links at the top and the footer are the same on every page. There is no build step to share them, so a change to either goes into every page: the ones in `site/`, `site/guide/` and `site/tutorials/`. To make a new page, copy an existing one.
- `site/java/pages.js` comes first in every page's head and gets the next page ready early. The last element of every page is `<i id="pageEnd" hidden></i>`, which tells the browser the page is complete.
- `site/java/lists.js` fills the Themes, Compatibility and Apps lists, and `site/java/rooms.js` the public rooms. Everything else on the site is written in the pages themselves and works without JavaScript.
- A new tutorial goes in `site/tutorials/`, with a link in `site/tutorials/index.html`. People go in `site/credits.html`, features in `site/features.html`.
- **check** runs on every pull request, using `scripts/check_site.py`. It fails when:
  - a page links to a file in `site/` that doesn't exist;
  - a file is over 5 MB;
  - a file has a type the site doesn't serve.

  It also warns, without failing, when a Wii Hacking Guide step that changes the console hasn't been checked by a person (see below).
- **publish** runs on every push to `main`. It runs the same check, then deploys `site/` to Pages.

## The Wii Hacking Guide

`site/guide/index.html` asks which console the reader has. The five parts for the Wii and Wii Family Edition are one page each, and the Wii U and Wii mini have a page of their own.

Wrong instructions can break someone's console, so:

- Take every button name, file name, version and number from the tool's own project, link to it in the step's "Checked on" line, and update the date.
- Never put Wii U or Wii mini instructions in a Wii step. Each console needs its own.
- A step that changes the console is a `<section>` with `data-review="pending"` until a person has followed it on a real console. Then put their name and the day there, like `data-review="Name, 2026-12-31"`. While it's pending, its heading has a "Draft" mark for readers and the check warns. Take the mark out together with the `pending`. Any change to such a step sets it back to `pending`.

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
