// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

(function () {
    "use strict";

    const manual = document.getElementById("manual");
    const status = document.getElementById("status");
    const seconds = document.getElementById("seconds");
    const notes = document.getElementById("changes");
    const navigation = performance.getEntriesByType("navigation")[0];
    let automatic = navigation?.type === "navigate" && !history.state?.visited && !document.wasDiscarded;
    let timer;

    function add(parent, tag, text) {
        const element = document.createElement(tag);
        if (text) element.textContent = text;
        parent.append(element);
        return element;
    }

    function https(value) {
        try {
            const url = new URL(value);
            if (url.protocol === "https:" && !url.username && !url.password) return url;
        } catch { /* Show the label as text. */ }
    }

    function inline(parent, text) {
        const tokens = /(!?)\[([^\]]*)\]\(([^)\s]+)\)|\x60([^\x60]+)\x60|\*\*(.+?)\*\*|\*([^*]+)\*|_([^_]+)_/g;
        let offset = 0;
        for (const match of text.matchAll(tokens)) {
            parent.append(text.slice(offset, match.index));
            const [, picture, label, target, code, bold, italic, emphasis] = match;
            if (target) {
                const url = https(target);
                if (picture && url && ["raw.githubusercontent.com", "github.com"].includes(url.host)
                    && url.pathname.startsWith("/KakarottoCake/Riftwii/")) {
                    const image = add(parent, "img");
                    image.alt = label;
                    image.className = "tutorial-image";
                    image.src = url.href;
                } else if (!picture && url) {
                    add(parent, "a", label).href = url.href;
                } else parent.append(label);
            } else if (code) add(parent, "code", code);
            else inline(add(parent, bold ? "strong" : "em"), bold || italic || emphasis);
            offset = match.index + match[0].length;
        }
        parent.append(text.slice(offset));
    }

    function renderNotes(body) {
        const lists = [];
        let paragraph;
        for (const line of body.split(/\r?\n/)) {
            const heading = line.match(/^ *(#{1,6})\s+(.+)/);
            const item = line.match(/^(\s*)([-*+]|\d+\.)\s+(.+)/);
            if (item) {
                const indent = item[1].length;
                const type = item[2].endsWith(".") ? "ol" : "ul";
                while (lists.length && lists.at(-1).indent > indent) lists.pop();
                if (lists.at(-1)?.indent === indent && lists.at(-1).type !== type) lists.pop();
                if (lists.at(-1)?.indent !== indent) {
                    const list = add(lists.at(-1)?.list.lastElementChild || notes, type);
                    lists.push({ indent, list, type });
                }
                paragraph = add(lists.at(-1).list, "li");
                inline(paragraph, item[3]);
            } else if (heading) {
                if (/^what to test\s*:?\s*$/i.test(heading[2])) break;
                lists.length = 0;
                paragraph = null;
                inline(add(notes, "h" + Math.max(2, heading[1].length)), heading[2]);
            } else if (!line.trim()) {
                paragraph = null;
            } else {
                lists.length = 0;
                if (paragraph) paragraph.append(" ");
                else paragraph = add(notes, "p");
                inline(paragraph, line.trim());
            }
        }
        document.getElementById("notes").hidden = false;
    }

    function stop() {
        automatic = false;
        clearInterval(timer);
        seconds.textContent = "";
        status.textContent = "";
    }

    function started() {
        stop();
        status.textContent = "The download has started. If your browser blocked it, use the link below.";
    }

    function countdown() {
        if (!automatic || document.hidden || timer) return;
        history.replaceState({ ...history.state, visited: true }, "");
        status.textContent = "The download will automatically start";
        let left = 3;
        seconds.textContent = "in 3 seconds.";
        timer = setInterval(() => {
            if (document.hidden) return;
            if (--left === 0) {
                manual.click();
            } else seconds.textContent = left === 1 ? "in 1 second." : "in 2 seconds.";
        }, 1000);
    }

    async function openPage() {
        try {
            const release = await newestRelease();
            document.getElementById("version").textContent = release.name || release.tag_name;
            const full = https(release.html_url);
            if (full) document.getElementById("fullNotes").href = full.href;
            renderNotes(release.body);
            const file = releaseZip(release);
            if (!file) throw new Error("No ZIP");
            manual.href = file.browser_download_url;
            manual.download = file.name;
            manual.textContent = "Download it now";
            manual.addEventListener("click", started);
            document.addEventListener("visibilitychange", countdown);
            countdown();
        } catch {
            status.textContent = "We couldn't get the latest ZIP. You can download it from GitHub.";
        }
    }

    window.addEventListener("pagehide", stop);
    if (document.prerendering) {
        document.addEventListener("prerenderingchange", openPage, { once: true });
    } else openPage();
})();
