// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

// The Apps page: fills the app list from apps.json. The list is published by
// the RiftWii/store repository, which GitHub serves under this same address, at
// /store/, and is the same list the Rift Store inside RiftWii installs from.
// Every value from the file goes in with textContent or a checked URL, never
// as HTML. #<id> in the address opens that app's page.
(function () {
    "use strict";

    const listEl = document.getElementById("appsList");
    const detailEl = document.getElementById("appsDetail");
    const listView = document.getElementById("appsListView");
    const countEl = document.getElementById("appsCount");
    const browser = document.getElementById("appsBrowser");
    const searchEl = document.getElementById("appsSearch");
    const tabsEl = document.getElementById("appsTabs");
    const platformEl = document.getElementById("appsPlatform");
    const controlsEl = document.getElementById("appsControls");
    const sortEl = document.getElementById("appsSort");

    if (!listEl || !detailEl || !listView || !countEl || !searchEl) {
        return;
    }

    // Fetched from this origin, like the themes and compatibility lists: the
    // old riftwii.github.io address only redirects here without a CORS header.
    const appsJsonUrl = "/store/apps.json";
    const pageAnchors = ["top", "apps", "install"];

    const CATEGORIES = {
        games: "Games", emulators: "Emulators", system: "System tools", toys: "Toys",
        gametools: "Game tools", creative: "Creative", wiimenu: "Wii Menu",
        controllers: "Controllers", online: "Online", loaders: "Loaders",
        media: "Media", internet: "Internet"
    };
    const PLATFORMS = { wii: "Wii", vwii: "Wii U vWii", mini: "Wii mini" };
    const CONTROLLERS = {
        wiimote: "Wii Remote", nunchuk: "Nunchuk", classic: "Classic Controller",
        gamecube: "GameCube pad", keyboard: "Keyboard"
    };

    let apps = [];
    let category = "all";
    let loadedOk = false;
    let lastCard = null;

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function label(map, key) {
        if (map[key]) return map[key];
        const s = String(key || "");
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // Icons are on riftwii.github.io (a redirect to this site): use this origin.
    function ownUrl(value) {
        try {
            const url = new URL(value, location.href);
            if (url.hostname === "riftwii.github.io") {
                return location.origin + url.pathname + url.search;
            }
            return url.origin === location.origin ? url.href : null;
        } catch (e) {
            return null;
        }
    }

    // Author pages and downloads are on other sites: only https links are used.
    function httpsUrl(value) {
        try {
            const url = new URL(value);
            return url.protocol === "https:" ? url.href : null;
        } catch (e) {
            return null;
        }
    }

    function formatSize(bytes) {
        if (!Number.isFinite(bytes) || bytes <= 0) return "";
        if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
        return (bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0) + " MB";
    }

    function formatDate(value) {
        const d = new Date(value + "T00:00:00");
        if (Number.isNaN(d.getTime())) return value ? String(value) : "";
        return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    }

    function icon(app, big) {
        const box = el("span", "app-icon" + (big ? " app-icon-big" : ""));
        box.setAttribute("aria-hidden", "true");
        const url = app.icon ? ownUrl(app.icon) : null;
        const letter = el("span", "app-icon-letter", (app.name || "?").trim().charAt(0).toUpperCase());
        box.appendChild(letter);
        if (url) {
            const img = document.createElement("img");
            img.alt = "";
            img.loading = big ? "eager" : "lazy";
            img.decoding = "async";
            img.addEventListener("load", () => letter.remove());
            img.addEventListener("error", () => img.remove());
            img.src = url;
            box.appendChild(img);
        }
        return box;
    }

    function badges(app) {
        const row = el("div", "app-badges");
        (app.platforms || []).forEach((p) => row.appendChild(el("span", "app-badge", label(PLATFORMS, p))));
        return row;
    }

    function controllerRow(app) {
        const row = el("div", "app-controllers");
        (app.controllers || []).forEach((c) => row.appendChild(el("span", "app-chip", label(CONTROLLERS, c))));
        return row;
    }

    function card(app) {
        const a = el("a", "app-card");
        a.href = "#" + encodeURIComponent(app.id);
        // Offscreen cards skip layout, so their children may not supply a link name.
        a.setAttribute("aria-label", app.name + " by " + (app.author || "unknown"));
        a.appendChild(icon(app, false));
        const body = el("span", "app-card-body");
        body.appendChild(el("span", "app-name", app.name));
        body.appendChild(el("span", "app-by", "by " + (app.author || "unknown")));
        body.appendChild(el("span", "app-desc", app.description || ""));
        body.appendChild(badges(app));
        a.appendChild(body);
        return a;
    }

    function matches(app, q) {
        if (category !== "all" && app.category !== category) return false;
        if (platformEl.value !== "all" && !(app.platforms || []).includes(platformEl.value)) return false;
        if (controlsEl.value !== "all" && !(app.controllers || []).includes(controlsEl.value)) return false;
        if (!q) return true;
        return [app.name, app.author, app.description, app.id]
            .some((v) => String(v || "").toLowerCase().includes(q));
    }

    function renderTabs() {
        tabsEl.textContent = "";
        const counts = {};
        apps.forEach((a) => { counts[a.category] = (counts[a.category] || 0) + 1; });
        const keys = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
        [["all", "All", apps.length]].concat(keys.map((k) => [k, label(CATEGORIES, k), counts[k]]))
            .forEach(([key, name, n]) => {
                const b = el("button", "apps-tab", name + " ");
                b.type = "button";
                b.appendChild(el("span", "apps-tab-n", String(n)));
                b.setAttribute("aria-pressed", String(key === category));
                b.addEventListener("click", () => {
                    category = key;
                    for (const tab of tabsEl.children) {
                        tab.setAttribute("aria-pressed", String(tab === b));
                    }
                    renderList();
                });
                tabsEl.appendChild(b);
            });
    }

    function renderList() {
        const q = searchEl.value.trim().toLowerCase();
        const found = apps.filter((a) => matches(a, q));
        found.sort(sortEl.value === "new"
            ? (a, b) => String(b.released || "").localeCompare(String(a.released || "")) || a.name.localeCompare(b.name)
            : (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

        listEl.textContent = "";
        countEl.textContent = found.length === apps.length
            ? apps.length + (apps.length === 1 ? " app" : " apps")
            : found.length + " of " + apps.length + " apps";

        if (searchEl.value || category !== "all" || platformEl.value !== "all" || controlsEl.value !== "all") {
            addClearButton(countEl, searchEl, () => {
                category = "all";
                platformEl.value = "all";
                controlsEl.value = "all";
                renderTabs();
            });
        }

        if (!found.length) {
            const empty = el("p", "compat-empty", "No app matches that. Try a different search or clear a filter.");
            listEl.appendChild(empty);
            return;
        }
        const grid = el("div", "app-grid");
        found.forEach((a) => grid.appendChild(card(a)));
        listEl.appendChild(grid);
    }

    function fact(name, value) {
        const wrap = el("div", "app-fact");
        wrap.appendChild(el("dt", null, name));
        const dd = el("dd");
        if (value instanceof Node) dd.appendChild(value); else dd.textContent = value;
        wrap.appendChild(dd);
        return wrap;
    }

    function renderDetail(id) {
        detailEl.textContent = "";
        const back = el("a", "app-back", "‹ All apps");
        back.href = "#apps";
        back.addEventListener("click", () => { lastCard = null; });
        detailEl.appendChild(back);

        const app = apps.find((a) => a.id === id);
        if (!app) {
            detailEl.appendChild(el("h2", null, "App not found"));
            detailEl.appendChild(el("p", null, "There is no app called “" + id + "” in the list. It may have been renamed or removed."));
            return;
        }

        const head = el("div", "app-head");
        head.appendChild(icon(app, true));
        const titles = el("div", "app-head-text");
        titles.appendChild(el("h2", null, app.name));
        titles.appendChild(el("p", "app-by", "by " + (app.author || "unknown")));
        head.appendChild(titles);
        detailEl.appendChild(head);

        detailEl.appendChild(badges(app));
        detailEl.appendChild(el("p", "app-long", app.description || ""));

        const dl = app.download || {};
        const facts = el("dl", "app-facts");
        if (app.category) {
            facts.appendChild(fact("Category", label(CATEGORIES, app.category)));
        }
        if (app.version) facts.appendChild(fact("Version", app.version));
        if (app.released) facts.appendChild(fact("Released", formatDate(app.released)));
        const size = formatSize(dl.size);
        if (size) {
            const unpacked = formatSize(dl.unpacked_size);
            facts.appendChild(fact("Download size", size + (unpacked ? " (" + unpacked + " unpacked)" : "")));
        }
        if (dl.format) facts.appendChild(fact("File type", String(dl.format).toUpperCase()));
        if (app.license) facts.appendChild(fact("License", app.license));
        if ((app.controllers || []).length) facts.appendChild(fact("Controllers", controllerRow(app)));
        detailEl.appendChild(facts);

        const actions = el("div", "themes-actions");
        const dlUrl = httpsUrl(dl.url);
        if (dlUrl) {
            const a = el("a", "download-button hero-primary", "Download");
            a.href = dlUrl;
            a.rel = "noopener noreferrer";
            actions.appendChild(a);
        }
        const pageUrl = httpsUrl(app.page);
        if (pageUrl) {
            const a = el("a", "download-button", "Author's page");
            a.href = pageUrl;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            actions.appendChild(a);
        }
        detailEl.appendChild(actions);
        if (dlUrl) {
            const tip = dl.format === "dol"
                ? "Create a folder for this app under sd:/apps/ and save the download inside it as boot.dol."
                : "Extract the archive using the author’s instructions. Keep the app’s folder structure intact.";
            detailEl.appendChild(el("p", "themes-note", tip));
        }

        if (dl.sha256) {
            const hash = el("div", "app-hash");
            hash.appendChild(el("span", "app-hash-label", "SHA-256"));
            hash.appendChild(el("code", null, dl.sha256));
            detailEl.appendChild(hash);
        }

        const tip = el("p", "app-install-tip");
        tip.appendChild(document.createTextNode("Play it on your Wii: open RiftWii and go to "));
        tip.appendChild(el("strong", null, "Settings > Online > Rift Store"));
        tip.appendChild(document.createTextNode(" to install " + app.name + " without a computer."));
        detailEl.appendChild(tip);
    }

    function route() {
        if (!loadedOk) return;
        let id = "";
        try {
            id = decodeURIComponent(location.hash.slice(1));
        } catch (e) {
            id = "";
        }
        if (id && !pageAnchors.includes(id)) {
            lastCard = document.activeElement.closest(".app-card");
            document.title = (apps.find((a) => a.id === id) || { name: "App" }).name + " - RiftWii";
            renderDetail(id);
            listView.hidden = true;
            detailEl.hidden = false;
            // Use the section's scroll margin so the phone menu clears the back link.
            document.getElementById("apps").scrollIntoView({ behavior: "instant" });
            if (lastCard) detailEl.querySelector(".app-back").focus({ preventScroll: true });
        } else {
            document.title = "Apps - RiftWii";
            detailEl.hidden = true;
            listView.hidden = false;
            if (!id || id === "apps") lastCard?.focus({ preventScroll: true });
            lastCard = null;
        }
    }

    function failed() {
        countEl.textContent = "";
        showListError(listEl, "The app list didn't load.", load);
        // An app link still opens something sensible if the list is down.
        loadedOk = false;
    }

    async function load() {
        try {
            const response = await fetch(appsJsonUrl);
            if (!response.ok) throw new Error("HTTP " + response.status);
            const data = await response.json();
            if (!data || !Array.isArray(data.apps)) throw new Error("bad list");
            apps = data.apps.filter((a) => a && typeof a.id === "string" && typeof a.name === "string");
            if (!apps.length) throw new Error("empty list");
        } catch (e) {
            failed();
            return;
        }
        loadedOk = true;

        const seen = new Set();
        apps.forEach((a) => (a.controllers || []).forEach((c) => seen.add(c)));
        Object.keys(CONTROLLERS).concat([...seen].filter((c) => !CONTROLLERS[c])).forEach((c) => {
            if (!seen.has(c)) return;
            const o = el("option", null, label(CONTROLLERS, c));
            o.value = c;
            controlsEl.appendChild(o);
        });

        browser.hidden = false;
        renderTabs();
        renderList();
        route();
    }

    searchEl.addEventListener("input", renderList);
    platformEl.addEventListener("change", renderList);
    controlsEl.addEventListener("change", renderList);
    sortEl.addEventListener("change", renderList);
    window.addEventListener("hashchange", route);
    keepListAnchor(load(), ["#install"]);
})();
