// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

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
