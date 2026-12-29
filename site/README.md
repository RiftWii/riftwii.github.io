<!-- SPDX-FileCopyrightText: 2026 RiftWii contributors -->
<!-- SPDX-License-Identifier: GPL-3.0-or-later -->

# RiftWii website

The GitHub Pages website is currently kept in the `site/` directory.

## Preview locally

The website can be previewed locally before publishing.

### Windows

From the repository root, run:

```text
open-site.bat
```

This starts the local web server and opens the website in your browser.

### Python

From the repository root, run:

```text
python serve.py
```

Then open the local address shown in the terminal, usually:

```text
http://localhost:8000
```

If port `8000` is already being used by another local server, stop the old server or change the port in `serve.py`.

To stop the local server, return to the terminal and press:

```text
Ctrl + C
```

## Tutorials

To add a tutorial, copy an existing page in `tutorials/`, change its text, and add a link to it in `tutorials/index.html`.
