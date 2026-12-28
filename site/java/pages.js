// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later
//
// Going from page to page without a flash. Loaded in the head of every page,
// before anything is drawn. The fade itself is in css/header.css, and
// java/header.js keeps the sky moving on from where it was.
(function () {
    "use strict";

    if (document.referrer.startsWith(location.origin + "/")) {
        document.documentElement.classList.add("from-site");
        // The old page stays on screen until this one is complete.
        const wait = document.createElement("link");
        wait.rel = "expect";
        wait.href = "#pageEnd";
        wait.setAttribute("blocking", "render");
        document.head.append(wait);
    }

    const PAGES = ["/", "/*.html", "/guide/", "/tutorials/*.html"];

    // Chrome and Edge build the page behind the scenes while the pointer rests
    // on a link, so it's there at the click.
    if (HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
        const rules = document.createElement("script");
        rules.type = "speculationrules";
        rules.textContent = JSON.stringify({
            prerender: [{
                where: { or: PAGES.map((page) => ({ href_matches: page + "\\?*#*" })) },
                eagerness: "moderate"
            }]
        });
        document.head.append(rules);
        return;
    }

    // The others at least have its text ready.
    const asked = new Set([location.pathname]);
    document.addEventListener("pointerover", (event) => {
        const link = event.target.closest && event.target.closest("a[href]");
        if (!link || link.origin !== location.origin || !/(\/|\.html)$/.test(link.pathname) || asked.has(link.pathname)) return;
        asked.add(link.pathname);
        const early = document.createElement("link");
        early.rel = "prefetch";
        early.href = link.pathname;
        document.head.append(early);
    }, { passive: true });
})();

// The newest RiftWii release, for the home page and the guide. Kept for ten
// minutes: GitHub answers only 60 questions an hour, and a page people come
// back to shouldn't start with "Checking..." every time.
window.newestRelease = async function () {
    const KEY = "riftwii-release";
    try {
        const kept = JSON.parse(localStorage.getItem(KEY));
        if (kept && Date.now() - kept.at < 600000 && kept.at <= Date.now()) return kept.release;
    } catch (error) { /* nothing kept, or no storage */ }
    const response = await fetch("https://api.github.com/repos/KakarottoCake/Riftwii/releases/latest", {
        headers: { "Accept": "application/vnd.github+json" }
    });
    if (!response.ok) throw new Error("GitHub release request failed");
    const full = await response.json();
    const release = {
        name: full.name,
        tag_name: full.tag_name,
        html_url: full.html_url,
        assets: (full.assets || []).map((file) => ({ name: file.name, browser_download_url: file.browser_download_url }))
    };
    try {
        localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), release }));
    } catch (error) { /* asked again next time */ }
    return release;
};
