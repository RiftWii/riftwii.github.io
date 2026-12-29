// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The lists on the Themes, Compatibility and Apps pages. Each part does
// nothing on the other pages.

// A link below the list may have been followed before the cards pushed it down.
function keepListAnchor(loading, anchors) {
    const input = new AbortController();
    let hash = location.hash;
    for (const event of ["pointerdown", "wheel", "touchstart", "keydown"]) {
        window.addEventListener(event, () => { hash = ""; }, { signal: input.signal, passive: true });
    }
    window.addEventListener("hashchange", () => { hash = location.hash; }, { signal: input.signal });
    loading.finally(() => {
        function align() {
            if (hash === location.hash && anchors.includes(hash)) {
                document.getElementById(hash.slice(1)).scrollIntoView({ behavior: "instant" });
            }
        }
        align();
        // Chrome measures the last content-visibility: auto cards after scrolling.
        requestAnimationFrame(() => requestAnimationFrame(() => {
            align();
            input.abort();
        }));
    });
}

function showListError(container, message, retry) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "catalogue-action";
    button.textContent = "Try again";
    button.addEventListener("click", () => {
        container.textContent = "Loading…";
        retry();
    });
    container.replaceChildren(message + " ", button);
}

function addClearButton(count, search, clearFilters) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "catalogue-action";
    button.textContent = clearFilters ? "Clear filters" : "Clear search";
    button.addEventListener("click", () => {
        search.value = "";
        if (clearFilters) clearFilters();
        search.dispatchEvent(new Event("input"));
        if (!search.hidden) search.focus();
    });
    count.append(" ", button);
}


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
            document.getElementById("themeSearchLabel").hidden = search.hidden;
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


// The Compatibility page: loads regular reports or the release’s RiftPlay tests. The reports
// live in their own repository (RiftWii/compatibility), which GitHub serves
// under this same address, at /compatibility/, so the list is same-origin.
// Every value from the file is put in with textContent or checked URLs,
// never as HTML.
(function () {
    "use strict";

    const list = document.getElementById("compatList");
    const count = document.getElementById("compatCount");
    const search = document.getElementById("compatSearch");
    const statusFilter = document.getElementById("compatStatus");
    const typeFilter = document.getElementById("compatType");
    const consoleFilter = document.getElementById("compatConsole");

    if (!list || !count || !search || !statusFilter || !typeFilter || !consoleFilter) {
        return;
    }

    // The compatibility repository's Pages are served under this same address
    // (riftwii.com/compatibility/), so the file is fetched from this origin. The
    // old riftwii.github.io address only redirects there, and that redirect has no
    // CORS header, so a browser refuses it. The same path also works on a local
    // copy of the site.
    const dataJsonUrl = "/compatibility/data.json";

    let games = [];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    // Only links back to a report are used, so a bad entry can't point
    // the list somewhere else.
    function reportUrl(value) {
        if (typeof value !== "string") return null;
        return value.startsWith("https://github.com/") ? value : null;
    }

    function shortType(platform) {
        if (platform === "Channel / WiiWare / VC") return "Channel";
        return platform || "";
    }

    function pillClass(status) {
        if (status === "Perfect" || status === "Stayed in sync") return "compat-pill compat-pill-perfect";
        if (status === "Playable") return "compat-pill compat-pill-playable";
        if (["Has problems", "Sync issues", "Limited testing"].includes(status)) return "compat-pill compat-pill-problems";
        if (status === "Won't start" || status === "Not supported") return "compat-pill compat-pill-wont-start";
        return "compat-pill";
    }

    const regular = document.getElementById("regularMode");
    const play = document.getElementById("playMode");
    const hardware = ["Wii", "Wii mini", "Wii U (vWii)"];
    const filters = { status: statusFilter, type: typeFilter, setup: consoleFilter };
    let multiplayer = false;
    let request = 0;

    function setup(report) {
        if (multiplayer) {
            return report.tested_on || (report.status === "Not supported" ? "" : "Setup unspecified");
        }
        if (hardware.includes(report.console)) return "Real hardware · " + report.console;
        if (/^Dolphin\b/i.test(report.console)) return "Dolphin";
        return "Setup unspecified";
    }

    function matches(report) {
        if (statusFilter.value !== "all" && report.status !== statusFilter.value) return false;
        const selected = consoleFilter.value;
        if (selected === "Real hardware") return hardware.includes(report.console);
        return selected === "all" || selected === setup(report) || selected === report.console;
    }

    function card(game, reports) {
        const article = el("article", "compat-card");
        article.appendChild(el("h3", null, game.game_name || game.game_id));
        article.appendChild(el("div", "compat-id", [shortType(game.platform), game.game_id].filter(Boolean).join(" · ")));
        for (const report of reports) {
            const row = el("div", "compat-meta");
            row.appendChild(el("span", pillClass(report.status), report.status));
            const environment = setup(report);
            if (environment) row.appendChild(el("span", "compat-setup", environment));
            if (report.version) row.appendChild(el("span", "compat-version", "RiftWii " + report.version));
            const url = reportUrl(report.url);
            if (url) {
                const link = el("a", null, "Read report");
                link.href = url;
                row.appendChild(link);
            }
            article.appendChild(row);
        }
        if (game.note) article.appendChild(el("p", "compat-note", game.note));
        return article;
    }

    function render() {
        const query = search.value.trim();
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        regular.href = "#list" + (query ? "?" + params : "");
        play.href = "#riftplay" + (query ? "?" + params : "");
        for (const [key, filter] of Object.entries(filters)) {
            if (filter.value !== "all") params.set(key, filter.value);
        }
        const grid = el("div", "compat-grid");
        for (const game of games) {
            if (typeFilter.value !== "all" && game.platform !== typeFilter.value) continue;
            const name = [game.game_name, game.game_id].join(" ").toLowerCase();
            if (!name.includes(query.toLowerCase())) continue;
            // Match both filters on one report. A Wii rating cannot stand in for a Dolphin result.
            const reports = (multiplayer ? [game] : game.reports).filter(matches);
            if (reports.length) grid.appendChild(card(game, reports));
        }
        const total = grid.childElementCount;
        const label = multiplayer ? " RiftPlay " : " regular game ";
        count.textContent = (params.size ? total + " of " : "") + games.length + label +
            (games.length === 1 ? "entry" : "entries");
        if (!params.size && !multiplayer) {
            const reports = games.flatMap(game => game.reports);
            const real = reports.filter(report => hardware.includes(report.console)).length;
            const dolphin = reports.filter(report => setup(report) === "Dolphin").length;
            count.textContent += " · Real hardware (" + real + ") · Dolphin (" + dolphin + ")";
        }
        if (params.size) addClearButton(count, search, () => {
            for (const filter of Object.values(filters)) filter.value = "all";
        });
        const message = multiplayer ? "No matching RiftPlay test. An unlisted game may still work."
            : "No matching regular play report. A missing result doesn’t mean the game failed.";
        list.replaceChildren(total ? grid : el("p", "compat-note", message));
        return params;
    }

    function update() {
        if (search.disabled) return;
        const params = render();
        const hash = multiplayer ? "#riftplay" : "#list";
        history.replaceState(null, "", hash + (params.size ? "?" + params : ""));
    }

    function options(select, labels) {
        select.replaceChildren(new Option("All", "all"), ...labels.map(label => new Option(label, label)));
    }

    async function loadGames() {
        const hash = location.hash.slice(1);
        const [mode, query] = hash.split("?");
        const current = ++request;
        multiplayer = mode === "riftplay";
        const params = new URLSearchParams(mode.startsWith("q=") ? hash : query);
        document.getElementById("regularInfo").hidden = multiplayer;
        document.getElementById("playInfo").hidden = !multiplayer;
        (multiplayer ? regular : play).removeAttribute("aria-current");
        (multiplayer ? play : regular).setAttribute("aria-current", "page");
        search.placeholder = multiplayer ? "Search by game name" : "Search by name or game ID";
        search.value = params.get("q") || "";
        options(statusFilter, multiplayer
            ? ["Stayed in sync", "Limited testing", "Sync issues", "Unconfirmed", "Not supported"]
            : ["Perfect", "Playable", "Has problems", "Won't start"]);
        options(consoleFilter, multiplayer
            ? ["Hardware included", "Dolphin only", "Setup unspecified"]
            : ["Real hardware", ...hardware, "Dolphin"]);
        options(typeFilter, multiplayer ? ["Wii", "GameCube"] : ["Wii", "GameCube", "Channel / WiiWare / VC"]);
        for (const [key, filter] of Object.entries(filters)) {
            filter.value = params.get(key) || "all";
            if (!filter.value) filter.value = "all";
        }
        const controls = [search, ...Object.values(filters)];
        for (const control of controls) control.disabled = true;
        count.textContent = "Loading results…";
        list.replaceChildren();
        if (mode === "list" || multiplayer) document.getElementById("list").scrollIntoView();
        try {
            const response = await fetch(multiplayer ? "riftplay.json" : dataJsonUrl);
            if (!response.ok) throw new Error(response.status);
            const data = await response.json();
            if (current !== request) return;
            games = multiplayer ? data.games : data;
            if (!Array.isArray(games)) throw new Error("Invalid list");
            games.sort((a, b) => (a.game_name || "").localeCompare(b.game_name || ""));
            render();
            for (const control of controls) control.disabled = false;
        } catch {
            if (current !== request) return;
            count.textContent = "";
            showListError(list, "The compatibility list didn’t load.", loadGames);
        }
    }

    search.addEventListener("input", update);
    for (const filter of Object.values(filters)) filter.addEventListener("change", update);
    window.addEventListener("hashchange", () => {
        if (!location.hash || /^#(list|riftplay)(\?|$)|^#q=/.test(location.hash)) loadGames();
    });
    keepListAnchor(loadGames(), ["#report"]);
})();


// The Apps page: fills the app list from apps.json. The list is published by
// the RiftWii/apps repository, which GitHub serves under this same address, at
// /apps/, and is the same list the Rift Store inside RiftWii installs from.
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
    const appsJsonUrl = "/apps/apps.json";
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
        titles.appendChild(el("span", "box-kicker", label(CATEGORIES, app.category)));
        titles.appendChild(el("h2", null, app.name));
        titles.appendChild(el("p", "app-by", "by " + (app.author || "unknown")));
        head.appendChild(titles);
        detailEl.appendChild(head);

        detailEl.appendChild(badges(app));
        detailEl.appendChild(el("p", "app-long", app.description || ""));

        const dl = app.download || {};
        const facts = el("dl", "app-facts");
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
            const a = el("a", "download-button", "Download");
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
