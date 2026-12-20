// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

// The Rooms page: lists the public GameCube online rooms from RiftWii's
// meeting server. The server only lists rooms; the consoles connect to each
// other directly. Every value from the server goes in with textContent, never
// as HTML, and an entry whose fields are not what is expected is dropped.
(function () {
    "use strict";

    const listEl = document.getElementById("roomsList");
    const statsEl = document.getElementById("roomsStats");
    const filterWrap = document.getElementById("roomsFilterWrap");
    const filterEl = document.getElementById("roomsFilter");
    const gamesEl = document.getElementById("roomsGames");
    const updatedEl = document.getElementById("roomsUpdated");

    if (!listEl || !statsEl || !filterEl || !gamesEl) {
        return;
    }

    // The server allows the browser to read it from riftwii.github.io only. A
    // local copy of the site can point at a test server with ?api=http://...
    // (honoured on localhost only, so a link can't send visitors elsewhere).
    const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
    let apiBase = "https://rooms.riftwii.com";
    if (isLocal) {
        const asked = new URLSearchParams(location.search).get("api");
        if (asked && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(asked)) {
            apiBase = asked;
        }
    }
    // Game titles come from the Compatibility page's list, same origin. The
    // page works without it and then shows the game ID.
    const titlesUrl = isLocal && apiBase !== "https://rooms.riftwii.com"
        ? apiBase + "/compatibility/data.json"
        : "/compatibility/data.json";

    const REFRESH_MS = 15000;
    const MAX_BACKOFF_MS = 120000;
    const TIMEOUT_MS = 8000;

    const CODE_RE = /^[A-Z0-9]{4}-[A-Z0-9]{4}$/;
    const GAME_RE = /^[A-Z0-9]{6}$/;

    let rooms = [];
    let stats = null;
    let titles = {};
    let loaded = false;
    let failures = 0;
    let timer = null;
    let inFlight = false;
    let controller = null;
    let lastFetch = 0;
    let copiedCode = "";
    let hasError = false;
    let hideAbort = false;

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function isInt(value, min, max) {
        return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
    }

    function cleanRoom(raw) {
        if (!raw || typeof raw !== "object") return null;
        if (typeof raw.code !== "string" || !CODE_RE.test(raw.code)) return null;
        if (typeof raw.game !== "string" || !GAME_RE.test(raw.game)) return null;
        if (raw.mode !== "lan" && raw.mode !== "netplay") return null;
        if (!isInt(raw.rev, 0, 255)) return null;
        if (!isInt(raw.max, 1, 16)) return null;
        if (!isInt(raw.players, 0, raw.max)) return null;
        if (!isInt(raw.open_seconds, 0, 7 * 24 * 3600)) return null;
        return {
            code: raw.code,
            game: raw.game,
            mode: raw.mode,
            rev: raw.rev,
            players: raw.players,
            max: raw.max,
            openSeconds: raw.open_seconds,
        };
    }

    function cleanRooms(data) {
        if (!data || typeof data !== "object" || !Array.isArray(data.rooms)) return null;
        const seen = new Set();
        const out = [];
        for (const raw of data.rooms.slice(0, 500)) {
            const room = cleanRoom(raw);
            if (room && !seen.has(room.code)) {
                seen.add(room.code);
                out.push(room);
            }
        }
        return out;
    }

    function cleanStats(data) {
        if (!data || typeof data !== "object") return null;
        const keys = ["rooms_open", "rooms_public", "rooms_private", "players", "players_public", "players_private"];
        const out = {};
        for (const key of keys) {
            if (!isInt(data[key], 0, 1000000)) return null;
            out[key] = data[key];
        }
        return out;
    }

    function gameTitle(id) {
        return Object.prototype.hasOwnProperty.call(titles, id) ? titles[id] : id;
    }

    function openText(seconds) {
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return minutes + " min";
        const hours = Math.floor(minutes / 60);
        if (hours < 24) {
            const rest = minutes % 60;
            return hours + " h" + (rest ? " " + rest + " min" : "");
        }
        const days = Math.floor(hours / 24);
        return days + (days === 1 ? " day" : " days");
    }

    function plural(n, one, many) {
        return n + " " + (n === 1 ? one : many);
    }

    function renderStats() {
        statsEl.textContent = "";
        if (stats) {
            statsEl.appendChild(document.createTextNode(
                plural(stats.rooms_open, "room", "rooms") + " open, " + plural(stats.players, "player", "players") + " online"
            ));
            if (stats.rooms_private > 0) {
                statsEl.appendChild(el("span", "rooms-stats-note",
                    " (" + stats.rooms_public + " public, " + stats.rooms_private + " private)"));
            }
        } else if (loaded) {
            const players = rooms.reduce((sum, room) => sum + room.players, 0);
            statsEl.textContent = plural(rooms.length, "public room", "public rooms") + " open, " +
                plural(players, "player", "players") + " in them";
        } else {
            statsEl.textContent = "Loading the rooms…";
        }
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
        }
        return new Promise((resolve, reject) => {
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            let ok = false;
            try {
                ok = document.execCommand("copy");
            } catch (e) {
                ok = false;
            }
            area.remove();
            ok ? resolve() : reject(new Error("copy failed"));
        });
    }

    function buildCard(room) {
        const card = el("article", "room-card");
        card.appendChild(el("h3", "room-game", gameTitle(room.game)));
        const meta = el("div", "room-meta");
        if (gameTitle(room.game) !== room.game) meta.appendChild(el("span", "room-id", room.game));
        meta.appendChild(el("span", "room-pill room-pill-" + room.mode, room.mode === "lan" ? "LAN play" : "Netplay"));
        meta.appendChild(el("span", "room-players", room.players + "/" + room.max + " players"));
        meta.appendChild(el("span", "room-open", room.openSeconds < 60 ? "Just opened" : "Open " + openText(room.openSeconds)));
        card.appendChild(meta);

        const codeRow = el("div", "room-code-row");
        const code = el("span", "room-code", room.code);
        code.setAttribute("aria-label", "Room code " + room.code.split("").join(" "));
        const button = el("button", "room-copy", room.code === copiedCode ? "Copied" : "Copy");
        button.type = "button";
        button.setAttribute("aria-label", "Copy room code " + room.code);
        button.addEventListener("click", () => {
            copyText(room.code).then(() => {
                copiedCode = room.code;
                button.textContent = "Copied";
                setTimeout(() => {
                    if (copiedCode === room.code) copiedCode = "";
                    button.textContent = "Copy";
                }, 2000);
            }, () => {
                button.textContent = "Press Ctrl+C";
                const range = document.createRange();
                range.selectNodeContents(code);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
            });
        });
        codeRow.appendChild(code);
        codeRow.appendChild(button);
        button.dataset.code = room.code;
        card.appendChild(codeRow);
        return card;
    }

    function renderFilterOptions() {
        const values = new Set();
        rooms.forEach((room) => {
            values.add(gameTitle(room.game));
            values.add(room.game);
        });
        gamesEl.textContent = "";
        [...values].sort((a, b) => a.localeCompare(b)).forEach((value) => {
            const option = document.createElement("option");
            option.value = value;
            gamesEl.appendChild(option);
        });
        filterWrap.hidden = rooms.length < 2 && !filterEl.value;
    }

    function matches(room, query) {
        if (!query) return true;
        const q = query.toLowerCase();
        return room.game.toLowerCase().includes(q) || gameTitle(room.game).toLowerCase().includes(q);
    }

    function renderList() {
        // A rebuild would drop keyboard focus from a Copy button, so note which
        // room's button has it and give it back to the same room's new button.
        const focused = document.activeElement;
        const focusCode = focused && listEl.contains(focused) && focused.dataset ? focused.dataset.code : "";
        listEl.textContent = "";
        if (hasError) {
            // Stays until a refresh succeeds, whatever else re-renders the list.
            listEl.appendChild(el("p", "rooms-status rooms-error",
                "Can\u2019t reach the rooms server right now. Your game isn\u2019t affected. Trying again shortly\u2026"));
        }
        if (!loaded) return;
        if (!rooms.length) {
            listEl.appendChild(el("p", "rooms-status",
                "No public rooms right now. Host one from RiftWii and choose Public."));
            return;
        }
        const query = filterEl.value.trim();
        const shown = rooms
            .filter((room) => matches(room, query))
            .sort((a, b) => a.openSeconds - b.openSeconds);
        if (!shown.length) {
            listEl.appendChild(el("p", "rooms-status", "No public room matches \u201c" + query + "\u201d."));
            return;
        }
        const grid = el("div", "room-grid");
        shown.forEach((room) => grid.appendChild(buildCard(room)));
        listEl.appendChild(grid);
        if (focusCode) {
            const again = [...grid.querySelectorAll(".room-copy")].find((b) => b.dataset.code === focusCode);
            if (again) again.focus();
        }
    }

    function fetchJson(url, signal) {
        return fetch(url, { signal, cache: "no-store", credentials: "omit", headers: { Accept: "application/json" } })
            .then((response) => {
                if (!response.ok) throw new Error(String(response.status));
                return response.json();
            });
    }

    function schedule(ms) {
        clearTimeout(timer);
        timer = null;
        if (document.hidden) return;
        timer = setTimeout(refresh, ms);
    }

    function refresh() {
        clearTimeout(timer);
        timer = null;
        if (inFlight || document.hidden) return;
        inFlight = true;
        lastFetch = Date.now();
        controller = new AbortController();
        const abortTimer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        const signal = controller.signal;
        Promise.all([
            fetchJson(apiBase + "/v1/rooms", signal),
            fetchJson(apiBase + "/v1/stats", signal).then(cleanStats, () => null),
        ]).then(([roomsData, statsData]) => {
            const cleaned = cleanRooms(roomsData);
            if (!cleaned) throw new Error("bad rooms data");
            rooms = cleaned;
            stats = statsData;
            loaded = true;
            failures = 0;
            hasError = false;
            renderStats();
            renderFilterOptions();
            renderList();
            updatedEl.textContent = "Updated " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }) +
                ". Refreshes every 15 seconds while this page is open.";
        }).catch(() => {
            // Stop the other request too (the stats one may still be pending).
            if (controller) controller.abort();
            // Leaving the tab aborts the request on purpose: not a failure.
            if (hideAbort) return;
            failures += 1;
            hasError = true;
            if (!loaded) statsEl.textContent = "The rooms list didn\u2019t load.";
            renderList();
        }).finally(() => {
            clearTimeout(abortTimer);
            inFlight = false;
            controller = null;
            if (hideAbort) {
                hideAbort = false;
                // Back already? Fetch again now; otherwise resume on return.
                schedule(0);
                return;
            }
            const wait = failures ? Math.min(REFRESH_MS * Math.pow(2, failures), MAX_BACKOFF_MS) : REFRESH_MS;
            schedule(wait);
        });
    }

    function loadTitles() {
        fetchJson(titlesUrl).then((data) => {
            if (!Array.isArray(data)) return;
            const map = {};
            data.forEach((game) => {
                if (game && typeof game.game_id === "string" && GAME_RE.test(game.game_id) &&
                    typeof game.game_name === "string" && game.game_name.trim()) {
                    map[game.game_id] = game.game_name.trim().slice(0, 100);
                }
            });
            titles = map;
            if (loaded) {
                renderFilterOptions();
                renderList();
            }
        }).catch(() => {});
    }

    filterEl.addEventListener("input", renderList);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            clearTimeout(timer);
            timer = null;
            if (controller) {
                hideAbort = true;
                controller.abort();
            }
        } else if (!inFlight) {
            // Back on the tab: refresh now unless a fetch just happened.
            const since = Date.now() - lastFetch;
            schedule(since >= 5000 ? 0 : 5000 - since);
        }
    });

    loadTitles();
    refresh();
})();
