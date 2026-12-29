// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

// The Themes page: fills the theme list from themes.json. The themes live in
// their own repository (RiftWii/themes), which GitHub serves under this same
// address, at /themes/, so the list and every picture and zip in it are
// same-origin. Every value from the file is put in with textContent or
// checked URLs, never as HTML.
(function () {
    "use strict";

    const list = document.getElementById("themeList");
    const count = document.getElementById("count");
    const search = document.getElementById("themeSearch");
    const music = document.getElementById("themeMusic");

    if (!list || !count || !search) {
        return;
    }

    // The themes repository's Pages are served under this same address
    // (riftwii.com/themes/), so the file is fetched from this origin. The
    // old riftwii.github.io address only redirects there, and that redirect has no
    // CORS header, so a browser refuses it. The same path also works on a local
    // copy of the site.
    const themesJsonUrl = "/themes/themes.json";

    let themes = [];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    // Only links into this site are used, so a bad entry can't point
    // a download or an image somewhere else.
    function ownUrl(value) {
        try {
            // Use an absolute base: themesJsonUrl is a site-relative path
            // ("/themes/themes.json"), which new URL() rejects as a base, so the
            // whole function threw and every asset came back null.
            const url = new URL(value, location.href);
            // themes.json bakes absolute riftwii.github.io URLs for the preview
            // images and the zips. Since the site moved to riftwii.com, that host
            // only redirects here, so point those at this origin instead (GitHub
            // serves the themes repo's Pages under this same address, so the path
            // is unchanged). Other cross-origin URLs are still refused.
            if (url.hostname === "riftwii.github.io") {
                return location.origin + url.pathname + url.search;
            }
            return url.origin === location.origin ? url.href : null;
        } catch (e) {
            return null;
        }
    }

    function formatSize(bytes) {
        if (!(bytes >= 0)) return "";
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    }

    function licenseLabel(id) {
        const names = { "CC0-1.0": "CC0", "CC-BY-4.0": "CC BY 4.0", "CC-BY-SA-4.0": "CC BY-SA 4.0" };
        return names[id] || id || "";
    }

    function card(theme) {
        const article = el("article", "theme-card");

        const preview = el("div", "theme-preview");
        const previewUrl = theme.preview ? ownUrl(theme.preview) : null;
        if (previewUrl) {
            const img = el("img");
            img.src = previewUrl;
            img.alt = "Preview of " + (theme.name || theme.folder);
            img.loading = "lazy";
            preview.appendChild(img);
        } else {
            preview.appendChild(el("span", "theme-no-preview", "No preview yet"));
        }
        article.appendChild(preview);

        const body = el("div", "theme-card-body");
        body.appendChild(el("h3", null, theme.name || theme.folder));
        if (theme.author) body.appendChild(el("p", "theme-by", "by " + theme.author));

        const tags = el("div", "theme-tags");
        if (theme.license) tags.appendChild(el("span", "theme-tag", licenseLabel(theme.license)));
        if (theme.has_music) tags.appendChild(el("span", "theme-tag", "Music"));
        if (theme.size) tags.appendChild(el("span", "theme-tag", "ZIP " + formatSize(theme.size)));
        body.appendChild(tags);

        const zipUrl = ownUrl(theme.zip);
        if (zipUrl) {
            const download = el("a", "download-button theme-download", "Download");
            download.href = zipUrl;
            download.setAttribute("aria-label", "Download " + (theme.name || theme.folder) + " (ZIP)");
            download.setAttribute("download", "");
            body.appendChild(download);
        }
        if (theme.sha256) {
            // Tucked away: only people checking a download by hand want it.
            const details = el("details", "theme-hash");
            details.appendChild(el("summary", null, "Checksum"));
            details.appendChild(el("p", null, "SHA-256 " + theme.sha256));
            body.appendChild(details);
        }

        article.appendChild(body);
        return article;
    }

    function emptyState() {
        const box = el("div", "theme-empty");
        box.appendChild(el("h3", null, "No themes yet"));
        box.appendChild(el("p", null, "This collection has only just opened. Make the first theme, and it will appear here as soon as it's merged."));
        const make = el("a", "download-button", "Make the first theme");
        make.href = "#make";
        box.appendChild(make);
        return box;
    }

    function render() {
        if (search.disabled) return;
        const query = search.value.trim().toLowerCase();
        const shown = themes.filter((theme) => {
            if (music.checked && !theme.has_music) return false;
            if (!query) return true;
            return ((theme.name || "") + " " + (theme.author || "") + " " + (theme.folder || ""))
                .toLowerCase().includes(query);
        });

        list.textContent = "";
        if (themes.length === 0) {
            count.textContent = "Themes appear here as soon as they're added.";
            list.appendChild(emptyState());
            return;
        }
        count.textContent = (query || music.checked ? shown.length + " of " : "") +
            themes.length + (themes.length === 1 ? " theme" : " themes");
        if (query || music.checked) addClearButton(count, search, () => { music.checked = false; });
        if (shown.length === 0) {
            list.appendChild(el("p", "theme-status", "No theme matches \u201c" + search.value.trim() + "\u201d."));
            return;
        }
        const grid = el("div", "theme-grid");
        shown.forEach((theme) => grid.appendChild(card(theme)));
        list.appendChild(grid);
    }

    function loadThemes() {
        return fetch(themesJsonUrl)
            .then((response) => {
                if (!response.ok) throw new Error(response.status);
                return response.json();
            })
            .then((index) => {
                if (!Array.isArray(index.themes)) throw new Error("Invalid list");
                themes = index.themes.slice();
                themes.sort((a, b) =>
                    (a.name || a.folder || "").localeCompare(b.name || b.folder || "")
                );
                music.disabled = false;
                search.hidden = themes.length < 2;
                search.disabled = false;
                render();
            })
            .catch(() => {
                count.textContent = "";
                showListError(list, "The theme list didn't load.", loadThemes);
            });
    }

    music.addEventListener("change", render);
    keepListAnchor(loadThemes(), ["#install", "#make"]);

    search.addEventListener("input", render);
})();
