// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The Wii Hacking Guide (guide/index.html): shows one step at a time, only the
// steps for the reader's console and answers, and remembers the answers, ticks
// and place in this browser. The words are all in the page; the comment at its
// top lists the attributes used here.
(function () {
    "use strict";

    const STORE_KEY = "riftwii-guide";
    const THEME_KEY = "riftwii-guide-theme";
    // Ticks are kept by their place in a step. Raise this when tasks are added,
    // removed or moved, so an old tick can't land on a different task.
    const STORE_VERSION = 1;

    const PARTS = {
        1: "Getting started",
        2: "SD card",
        3: "Homebrew Channel",
        4: "Protect your Wii",
        5: "cIOS",
        6: "RiftWii",
        7: "You're ready"
    };
    const CONSOLES = { wii: "Wii", family: "Wii Family Edition", wiiu: "Wii U", mini: "Wii mini" };
    const SYSTEMS = { windows: "Windows", mac: "Mac", linux: "Linux" };
    const ANSWERS = {
        console: Object.keys(CONSOLES),
        os: Object.keys(SYSTEMS),
        hbc: ["yes", "no"],
        protect: ["yes", "no"],
        cios: ["yes", "no"],
        fat32: ["yes", "no"],
        online: ["yes", "no"]
    };
    // These questions have one answer and nothing else to do on the page.
    const MOVES_ON = ["console", "hbc", "fat32", "online"];

    const byId = (id) => document.getElementById(id);
    const steps = [...document.querySelectorAll(".step")];
    const stepArea = byId("step-area");
    const nextButton = byId("nextButton");
    const prevButton = byId("prevButton");
    const pagerNote = byId("pagerNote");
    const mapPanel = byId("map");
    const mapButton = byId("mapButton");
    const confirmDialog = byId("confirmDialog");

    let state = load();
    let current = null;
    // A step opened by its address before the reader said which console it is.
    let wanted = null;
    let warnedAt = null;

    /* ---- What the browser remembers ---- */

    function guessSystem() {
        const agent = navigator.userAgent;
        if (/Mac/i.test(agent) && !/iPhone|iPad/i.test(agent)) return "mac";
        if (/Linux|X11/i.test(agent) && !/Android/i.test(agent)) return "linux";
        return "windows";
    }

    function emptyState() {
        return { version: STORE_VERSION, answers: { os: guessSystem() }, ticks: {}, done: [], at: null };
    }

    function load() {
        const fresh = emptyState();
        let saved = null;
        try {
            saved = JSON.parse(localStorage.getItem(STORE_KEY));
        } catch (error) {
            return fresh;
        }
        if (!saved || typeof saved !== "object") return fresh;

        const ids = steps.map((step) => step.id);
        for (const [name, values] of Object.entries(ANSWERS)) {
            const value = saved.answers && saved.answers[name];
            if (values.includes(value)) fresh.answers[name] = value;
        }
        if (ids.includes(saved.at)) fresh.at = saved.at;
        if (saved.version === STORE_VERSION) {
            if (saved.ticks && typeof saved.ticks === "object") {
                for (const key of Object.keys(saved.ticks)) fresh.ticks[key] = true;
            }
            if (Array.isArray(saved.done)) fresh.done = saved.done.filter((id) => ids.includes(id));
        }
        return fresh;
    }

    function save() {
        try {
            localStorage.setItem(STORE_KEY, JSON.stringify(state));
        } catch (error) {
            // Private windows can refuse storage; the guide works without it.
        }
    }

    /* ---- Which steps this reader gets ---- */

    function facts() {
        const answers = state.answers;
        const fresh = answers.hbc !== "yes";
        const protect = fresh || answers.protect === "yes";
        const cios = fresh ? answers.cios !== "no" : answers.cios === "yes";
        return {
            "fresh": fresh,
            "has-hbc": !fresh,
            "no-hbc": answers.hbc === "no",
            "protect": protect,
            "no-protect": !protect,
            "cios": cios,
            "no-cios": !cios,
            "tools": fresh || protect || cios,
            "format": answers.fat32 !== "yes",
            "offline": answers.online !== "yes"
        };
    }

    function matches(element, known) {
        const words = (name) => (element.dataset[name] || "").split(/\s+/).filter(Boolean);
        const consoles = words("for");
        const systems = words("os");
        if (consoles.length && state.answers.console && !consoles.includes(state.answers.console)) return false;
        if (systems.length && !systems.includes(state.answers.os)) return false;
        return words("when").every((word) => known[word]);
    }

    function path() {
        if (!state.answers.console) return steps.filter((step) => step.id === "console");
        const known = facts();
        const list = steps.filter((step) => matches(step, known));
        if (state.answers.console === "wiiu" && !state.answers.hbc) {
            return list.slice(0, list.indexOf(byId("homebrew")) + 1);
        }
        // A stop page is the end: this guide has no safe steps past it.
        const stop = list.findIndex((step) => "stop" in step.dataset);
        return stop === -1 ? list : list.slice(0, stop + 1);
    }

    function allowed(step) {
        const chosen = state.answers.console;
        return step.id === "console" || (Boolean(chosen) && step.dataset.for.split(/\s+/).includes(chosen));
    }

    /* ---- One-time changes to the page ---- */

    function make(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (text) element.textContent = text;
        return element;
    }

    // One of the icons at the top of the page.
    function makeIcon(name) {
        const space = "http://www.w3.org/2000/svg";
        const icon = document.createElementNS(space, "svg");
        const use = document.createElementNS(space, "use");
        use.setAttribute("href", "#icon-" + name);
        icon.setAttribute("aria-hidden", "true");
        icon.append(use);
        return icon;
    }

    function addHeadings(step) {
        const heading = step.querySelector("h1");
        heading.tabIndex = -1;
        // The start page has its own title.
        if (step.id === "console") return;

        const row = make("p", "step-meta");
        const place = step.dataset.place;
        if (place) {
            row.append(make("span", "place place-" + place, place === "wii" ? "On your console" : "On your computer"));
        }
        if ("optional" in step.dataset) row.append(make("span", "place place-optional", "Optional"));
        row.append(make("span", "part-name", "Part " + step.dataset.part + ": " + PARTS[step.dataset.part]));

        const picture = make("span", "step-icon" + (place ? " step-icon-" + place : ""));
        picture.append(makeIcon(place || step.dataset.icon || "choice"));
        const words = make("div");
        words.append(row, heading);
        if (step.dataset.review === "pending") {
            words.append(make("p", "review-note", "Draft: a person still has to check this step on a real console."));
        }
        const head = make("header", "step-head");
        head.append(picture, words);
        step.prepend(head);
    }

    // Turns each task's words into the label of a checkbox.
    function addTicks(step) {
        step.querySelectorAll(".tasks > li").forEach((task, index) => {
            const key = step.id + "." + index;
            const box = make("input", "tick");
            box.type = "checkbox";
            box.id = "tick-" + step.id + "-" + index;
            box.dataset.key = key;
            box.checked = Boolean(state.ticks[key]);
            task.prepend(box);
            for (const line of [...task.children].filter((child) => child.tagName === "P")) {
                const label = make("label");
                label.htmlFor = box.id;
                label.append(...line.childNodes);
                line.append(label);
            }
            box.addEventListener("change", () => {
                if (box.checked) state.ticks[key] = true;
                else {
                    delete state.ticks[key];
                    if (state.done.includes(step.id)) {
                        state.done = state.done.filter((id) => id !== step.id);
                        drawMap(path());
                    }
                }
                save();
                hidePagerNote();
                drawCount();
                updateRounds(box.checked && box.closest(".round"));
            });
        });
    }

    function addSystemPicker(holder) {
        const group = make("fieldset", "segments");
        group.append(make("legend", "", "My computer runs"));
        for (const [value, name] of Object.entries(SYSTEMS)) {
            const button = make("button", "", name);
            button.type = "button";
            button.dataset.answer = "os";
            button.dataset.value = value;
            group.append(button);
        }
        holder.append(group);
    }

    /* ---- The four rounds of the cIOS installer ---- */

    const rounds = [...document.querySelectorAll(".round")];
    const roundButtons = [];
    let openRound = 0;

    function addRounds() {
        const holder = byId("rounds");
        const row = make("div", "round-tabs");
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", "Rounds");
        rounds.forEach((round, index) => {
            const button = make("button", "", "Round " + round.dataset.round);
            button.type = "button";
            button.append(make("span", "", "Slot " + round.dataset.slot));
            button.addEventListener("click", () => {
                openRound = index;
                updateRounds();
            });
            roundButtons.push(button);
            row.append(button);
        });
        holder.prepend(row);
        const firstOpen = rounds.findIndex((round) => !round.querySelector(".tick").checked);
        openRound = firstOpen === -1 ? 0 : firstOpen;
    }

    function updateRounds(finished) {
        // A finished round opens the next one that isn't.
        if (finished) {
            const next = rounds.findIndex((round, index) => index > openRound && !round.querySelector(".tick").checked);
            if (next !== -1) {
                openRound = next;
                requestAnimationFrame(() => {
                    byId("rounds").scrollIntoView({ block: "start" });
                    roundButtons[next].focus({ preventScroll: true });
                });
            }
        }
        rounds.forEach((round, index) => {
            round.hidden = index !== openRound;
            const button = roundButtons[index];
            button.setAttribute("aria-pressed", String(index === openRound));
            button.classList.toggle("is-done", round.querySelector(".tick").checked);
        });
    }

    /* ---- Drawing ---- */

    function shown(element) {
        // A closed round is still part of its step.
        for (let node = element; node && !node.classList.contains("step"); node = node.parentElement) {
            if (node.hidden && !node.classList.contains("round")) return false;
        }
        return true;
    }

    function openTasks(step) {
        return [...step.querySelectorAll(".tick")].filter((box) => shown(box) && !box.checked);
    }

    function drawConditions() {
        const known = facts();
        document.querySelectorAll(".step [data-for], .step [data-when], .step [data-os]").forEach((element) => {
            element.hidden = !matches(element, known);
        });
        document.querySelectorAll("[data-answer]").forEach((button) => {
            button.setAttribute("aria-pressed", String(state.answers[button.dataset.answer] === button.dataset.value));
        });
    }

    function drawProgress(list) {
        const place = list.indexOf(current);
        const started = Boolean(state.answers.console);
        document.body.classList.toggle("not-started", !started);
        byId("progress").hidden = !started;
        if (!started) return;

        byId("progressText").textContent = place === -1
            ? "Outside your steps"
            : "Step " + (place + 1) + " of " + list.length;

        const chip = byId("consoleChip");
        chip.hidden = false;
        chip.textContent = CONSOLES[state.answers.console] + " (change)";

        // One segment per part, filled by the steps behind the reader.
        const bar = byId("progressBar");
        const percent = place === -1 ? 0 : Math.round(place / Math.max(1, list.length - 1) * 100);
        bar.setAttribute("aria-valuenow", String(percent));
        const parts = [...new Set(list.map((step) => step.dataset.part))];
        bar.replaceChildren(...parts.map((part) => {
            const indexes = list.map((step, index) => step.dataset.part === part ? index : -1).filter((index) => index >= 0);
            const passed = indexes.filter((index) => index < place || (index === place && place === list.length - 1)).length;
            const segment = make("span");
            segment.style.flexGrow = String(indexes.length);
            const fill = make("span");
            fill.style.width = passed / indexes.length * 100 + "%";
            segment.append(fill);
            return segment;
        }));
    }

    function drawMap(list) {
        const holder = byId("mapList");
        // A different computer or answer can reveal unticked tasks.
        const done = state.done.filter((id) => !openTasks(byId(id)).length);
        const groups = [];
        for (const step of list) {
            let group = groups.find((entry) => entry.part === step.dataset.part);
            if (!group) {
                group = { part: step.dataset.part, list: make("ol") };
                groups.push(group);
            }
            const link = make("a", done.includes(step.id) ? "is-done" : "", step.dataset.title);
            link.href = "#" + step.id;
            if (step === current) link.setAttribute("aria-current", "step");
            if (done.includes(step.id)) link.append(make("span", "sr-only", " (done)"));
            const item = make("li");
            item.append(link);
            group.list.append(item);
        }
        // One part open at a time keeps the list short; the others open on a click.
        holder.replaceChildren(...groups.map((group) => {
            const members = list.filter((step) => step.dataset.part === group.part);
            const part = make("details");
            part.name = "guide-part";
            part.open = current.dataset.part === group.part;
            const title = make("summary", members.every((step) => done.includes(step.id)) ? "is-done" : "");
            title.append(make("span", "part-number", group.part), PARTS[group.part]);
            part.append(title, group.list);
            return part;
        }));
        document.querySelector(".map-restart").hidden = !state.answers.console;
        revealCurrentStep();
    }

    function revealCurrentStep() {
        const link = mapPanel.querySelector("[aria-current]");
        if (!link || !mapPanel.clientHeight) return;
        // Scroll just the list, leaving the reader's place on the page alone.
        const panel = mapPanel.getBoundingClientRect();
        const item = link.getBoundingClientRect();
        if (item.top < panel.top || item.bottom > Math.min(panel.bottom, innerHeight)) {
            mapPanel.scrollTop += item.top - panel.top - panel.height / 2;
        }
    }

    function questionLeft(step) {
        const names = new Set([...step.querySelectorAll("[data-answer]")]
            .filter((button) => shown(button) && button.dataset.answer !== "os")
            .map((button) => button.dataset.answer));
        return [...names].some((name) => !state.answers[name]);
    }

    function drawCount() {
        const boxes = [...current.querySelectorAll(".tick")].filter(shown);
        const ticked = boxes.filter((box) => box.checked).length;
        const count = byId("pagerCount");
        count.hidden = !boxes.length;
        count.textContent = ticked + " of " + boxes.length + " done";
        count.classList.toggle("is-done", ticked === boxes.length);
    }

    function drawPager(list) {
        const place = list.indexOf(current);
        const pager = byId("pager");
        const last = place === list.length - 1;
        pager.hidden = !state.answers.console || place === -1;
        prevButton.disabled = place <= 0;
        nextButton.hidden = last;
        nextButton.textContent = last ? "Next" : "Next: " + list[place + 1]?.dataset.title;
        hidePagerNote();
        drawCount();

        const outside = state.answers.console && place === -1;
        byId("detour").hidden = !outside;
        if (outside) {
            byId("detourText").textContent = "This step isn't on your list, because of the answers you gave.";
            const back = list.find((step) => step.id === state.at) || list[list.length - 1];
            byId("detourLink").href = "#" + back.id;
        }
    }

    function drawStart() {
        const resume = byId("resume");
        const list = path();
        const last = list.find((step) => step.id === state.at);
        resume.hidden = !last || last.id === "console" || current.id !== "console";
        if (!resume.hidden) {
            byId("resumeText").textContent = "You stopped at: " + last.dataset.title + ".";
            byId("resumeLink").href = "#" + last.id;
        }
        const ask = byId("consoleAsk");
        ask.hidden = !wanted;
        if (wanted) {
            const chosen = state.answers.console;
            ask.textContent = chosen
                ? "\"" + wanted.dataset.title + "\" isn't safe for a " + CONSOLES[chosen] + ", so we didn't open it. Your console needs its own steps."
                : "Tell us first, so \"" + wanted.dataset.title + "\" only opens if it's safe for your console.";
        }
    }

    function draw() {
        drawConditions();
        updateRounds();
        const list = path();
        steps.forEach((step) => { step.hidden = step !== current; });
        drawProgress(list);
        drawMap(list);
        drawPager(list);
        drawStart();
        document.title = (current.id === "console" ? "" : current.dataset.title + " - ") + "Wii Hacking Guide - RiftWii";
    }

    /* ---- Moving around ---- */

    function show(step, { focus = true } = {}) {
        current = step;
        // The question page keeps the place, so "Continue" still works there.
        if (step.id !== "console" && path().includes(step)) {
            state.at = step.id;
            save();
        }
        setMapOpen(false);
        draw();
        window.scrollTo({ top: 0, behavior: "instant" });
        if (focus) step.querySelector("h1").focus({ preventScroll: true });
    }

    function go(step) {
        if (location.hash === "#" + step.id) show(step);
        else location.hash = step.id;
    }

    function openAddress({ focus = true } = {}) {
        // Compared as it is: step names are plain, and decoding a damaged address throws.
        const id = location.hash.slice(1);
        const step = steps.find((entry) => entry.id === id);
        if (!step) {
            // "#step-area" is the skip link, not a step.
            if (id && current) return;
            wanted = null;
            show(byId("console"), { focus });
            return;
        }
        if (!allowed(step)) {
            wanted = step;
            show(byId("console"), { focus });
            return;
        }
        wanted = null;
        // Bookmarks and history must also stop at Wii U setup.
        if (state.answers.console === "wiiu" && state.answers.hbc !== "yes" && !path().includes(step)) {
            const stop = path().at(-1);
            history.replaceState(null, "", "#" + stop.id);
            show(stop, { focus });
            return;
        }
        show(step, { focus });
    }

    function next({ force = false } = {}) {
        const list = path();
        const place = list.indexOf(current);
        if (place === -1 || place >= list.length - 1) return;

        if (!force && warnedAt !== current.id) {
            const left = openTasks(current).length;
            if (questionLeft(current)) {
                showPagerNote("Choose an answer on this page first.");
                return;
            }
            if (left && !("optional" in current.dataset)) {
                warnedAt = current.id;
                showPagerNote((left === 1 ? "1 thing" : left + " things") + " on this page "
                    + (left === 1 ? "isn't" : "aren't") + " ticked yet. Press the button again to go on anyway.");
                nextButton.textContent = "Go on anyway";
                return;
            }
        }
        if (!openTasks(current).length && !state.done.includes(current.id)) state.done.push(current.id);
        save();
        go(list[place + 1]);
    }

    function showPagerNote(text) {
        pagerNote.textContent = text;
        pagerNote.hidden = false;
    }

    function hidePagerNote() {
        if (warnedAt) {
            warnedAt = null;
            const list = path();
            nextButton.textContent = "Next: " + list[list.indexOf(current) + 1]?.dataset.title;
        }
        pagerNote.hidden = true;
    }

    function answer(name, value) {
        const changed = state.answers[name] !== value;
        if (name === "console" && changed && Object.keys(state.ticks).length) {
            // One wrong tap must not throw away someone's place.
            askFirst("Switch to " + CONSOLES[value] + "?",
                "Its steps are different, so this clears your answers and ticks in this browser.",
                "Switch", () => {
                    state.ticks = {};
                    answer(name, value);
                });
            return;
        }
        state.answers[name] = value;
        if (name === "console" && changed) {
            // Another console, another path: nothing done so far counts for it.
            state.ticks = {};
            state.done = [];
            state.at = null;
            for (const other of Object.keys(ANSWERS)) {
                if (other !== "console" && other !== "os") delete state.answers[other];
            }
            document.querySelectorAll(".tick").forEach((box) => { box.checked = false; });
            openRound = 0;
        }
        save();

        if (name === "console" && wanted && allowed(wanted)) {
            openAddress();
            return;
        }
        wanted = null;
        if (MOVES_ON.includes(name)) {
            // "I have it now" on the Wii U page leaves that page's own path.
            if (current.id === "wii-u") current = byId("homebrew");
            if (!path().includes(current)) {
                location.hash = byId("detourLink").hash;
                return;
            }
            next({ force: true });
            return;
        }
        draw();
    }

    function setMapOpen(open) {
        document.body.classList.toggle("map-open", open);
        mapButton.setAttribute("aria-expanded", String(open));
        placeMap();
        if (open) revealCurrentStep();
    }

    // On a small screen the step list hangs under the progress strip, which
    // moves until it reaches the top of the window.
    function placeMap() {
        if (!document.body.classList.contains("map-open")) return;
        mapPanel.style.setProperty("--strip-end", Math.round(byId("progress").getBoundingClientRect().bottom) + "px");
    }

    let onConfirm = null;

    function askFirst(title, text, action, then) {
        byId("confirmTitle").textContent = title;
        byId("confirmText").textContent = text;
        byId("confirmAction").textContent = action;
        onConfirm = then;
        confirmDialog.returnValue = "";
        confirmDialog.showModal();
    }

    function restart() {
        const system = state.answers.os;
        state = emptyState();
        state.answers.os = system;
        document.querySelectorAll(".tick").forEach((box) => { box.checked = false; });
        openRound = 0;
        wanted = null;
        try {
            localStorage.removeItem(STORE_KEY);
        } catch (error) { /* nothing was stored */ }
        go(byId("console"));
    }

    /* ---- Light and dark ---- */

    function setUpTheme() {
        const button = byId("themeToggle");
        const isLight = () => document.documentElement.dataset.theme === "light";
        const label = () => { button.textContent = isLight() ? "Dark mode" : "Light mode"; };
        button.hidden = false;
        label();
        button.addEventListener("click", () => {
            const theme = isLight() ? "dark" : "light";
            document.documentElement.dataset.theme = theme;
            label();
            try {
                localStorage.setItem(THEME_KEY, theme);
            } catch (error) { /* the choice lasts for this visit */ }
        });
    }

    /* ---- The newest RiftWii ---- */

    async function findRiftWii() {
        try {
            const response = await fetch("https://api.github.com/repos/KakarottoCake/Riftwii/releases/latest", {
                headers: { "Accept": "application/vnd.github+json" }
            });
            if (!response.ok) return;
            const release = await response.json();
            const file = (release.assets || []).find((asset) => /^riftwii-v[\d-]+\.zip$/.test(asset.name));
            const own = "https://github.com/KakarottoCake/Riftwii/releases/download/";
            if (!file || !file.browser_download_url.startsWith(own)) return;
            byId("riftwiiVersion").textContent = release.name || release.tag_name;
            byId("riftwiiFile").textContent = "The newest version, straight from RiftWii's own page.";
            byId("riftwiiDownload").textContent = "Download " + file.name;
            byId("riftwiiDownload").href = file.browser_download_url;
        } catch (error) {
            // Offline or over GitHub's limit: the button still opens the release page.
        }
    }

    /* ---- Start ---- */

    steps.forEach((step) => {
        addHeadings(step);
        addTicks(step);
    });
    document.querySelectorAll("[data-os-pick]").forEach(addSystemPicker);
    addRounds();
    setUpTheme();

    new ResizeObserver(([entry]) => {
        document.documentElement.style.setProperty("--pager-space", entry.target.offsetHeight + 20 + "px");
    }).observe(byId("pager"));

    document.querySelector(".skip-link").addEventListener("click", (event) => {
        event.preventDefault();
        stepArea.focus();
        stepArea.scrollIntoView();
    });
    document.addEventListener("focusin", (event) => {
        const menu = byId("siteMenu");
        if (menu.open && !menu.contains(event.target)) menu.open = false;
        if (document.body.classList.contains("map-open") && !mapPanel.contains(event.target)
            && event.target !== mapButton && !confirmDialog.contains(event.target)) setMapOpen(false);
    });

    document.addEventListener("click", (event) => {
        const button = event.target.closest("[data-answer]");
        if (button) {
            answer(button.dataset.answer, button.dataset.value);
            return;
        }
        if (event.target.closest("[data-restart]")) {
            askFirst("Restart the guide?",
                "This clears your answers and ticks in this browser. Nothing changes on your console.",
                "Restart", restart);
            return;
        }
        const menu = byId("siteMenu");
        if (menu.open && !menu.contains(event.target)) menu.open = false;
        if (event.target.closest(".map a") && location.hash === event.target.closest("a").hash) {
            event.preventDefault();
            show(current);
        }
    });
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || confirmDialog.open) return;
        const menu = byId("siteMenu");
        if (menu.open) {
            menu.open = false;
            menu.querySelector("summary").focus();
        } else if (document.body.classList.contains("map-open")) {
            setMapOpen(false);
            mapButton.focus();
        }
    });
    confirmDialog.addEventListener("close", () => {
        if (confirmDialog.returnValue === "yes") onConfirm();
    });
    nextButton.addEventListener("click", () => next());
    prevButton.addEventListener("click", () => {
        const list = path();
        const place = list.indexOf(current);
        if (place > 0) go(list[place - 1]);
    });
    mapButton.addEventListener("click", () => setMapOpen(!document.body.classList.contains("map-open")));
    window.addEventListener("hashchange", () => openAddress());
    window.addEventListener("scroll", placeMap, { passive: true });
    window.addEventListener("resize", placeMap);

    stepArea.classList.add("is-ready");
    openAddress({ focus: false });
    findRiftWii();
})();
