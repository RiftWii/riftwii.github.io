// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later
//
// Going from page to page without a flash. Loaded in the head of every page,
// before anything is drawn.
// java/header.js keeps the sky moving on from where it was.
(function () {
    "use strict";

    if (document.referrer.startsWith(location.origin + "/")) {
        // The old page stays on screen until this one is complete.
        const wait = document.createElement("link");
        wait.rel = "expect";
        wait.href = "#pageEnd";
        wait.setAttribute("blocking", "render");
        document.head.append(wait);
    }

    const root = document.documentElement;
    let pressed, loading, expiry, pending;

    function clearPress() {
        clearTimeout(loading);
        clearTimeout(expiry);
        pressed?.classList.remove("page-pressed");
        pressed = null;
        pending = null;
        root.classList.remove("page-loading");
    }

    function destination(event) {
        const link = event.target.closest?.("a[href]");
        if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
            (link.target && link.target !== "_self") || link.hasAttribute("download") ||
            link.origin !== location.origin || !/(\/|\.html)$/.test(link.pathname) ||
            (link.pathname === location.pathname && link.search === location.search)) return null;
        return link;
    }

    // Touch :active can arrive late. Paint on contact, then keep the color
    // through a real click, without intercepting the browser's navigation.
    document.addEventListener("pointerdown", (event) => {
        clearPress();
        pressed = destination(event);
        pressed?.classList.add("page-pressed");
    }, true);
    document.addEventListener("pointercancel", clearPress);
    document.addEventListener("pointerup", () => {
        if (pressed) expiry = setTimeout(clearPress, 400);
    });
    document.addEventListener("click", (event) => {
        clearPress();
        pressed = destination(event);
        if (!pressed) return;
        pressed.classList.add("page-pressed");
        loading = setTimeout(() => root.classList.add("page-loading"), 300);
        // A server can return 204 or an attachment for a page URL without
        // sending the old document a cancellation event.
        expiry = setTimeout(clearPress, 10000);
        setTimeout(() => { if (event.defaultPrevented && !pending) clearPress(); }, 0);
    }, true);
    window.navigation?.addEventListener("navigate", (event) => {
        if (!pressed) return;
        if (event.downloadRequest != null || event.hashChange) return clearPress();
        pending = event;
        event.signal.addEventListener("abort", () => {
            if (pending === event) clearPress();
        }, { once: true });
    });
    window.addEventListener("keydown", (event) => {
        if (event.key === "Escape") clearPress();
    });
    window.addEventListener("pagehide", clearPress);
    window.addEventListener("pageshow", clearPress);

    function canMove(transition) {
        if (!transition) return false;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches ||
            document.body?.classList.contains("reduced-motion")) {
            transition.skipTransition();
            return false;
        }
        return true;
    }

    window.addEventListener("pageswap", (event) => {
        clearPress();
        if (!canMove(event.viewTransition)) return;
        // Separate names preserve each snapshot's own scroll offset and size.
        root.dataset.swap = "out";
        const target = event.activation?.entry?.url;
        const toGuide = target && new URL(target).pathname.includes("/guide/");
        root.classList.toggle("switch-theme", !!toGuide !== root.hasAttribute("data-theme"));
        event.viewTransition.finished.then(() => {
            if (root.dataset.swap === "out") delete root.dataset.swap;
            root.classList.remove("switch-theme");
        });
    });

    window.addEventListener("pagereveal", (event) => {
        delete root.dataset.swap;
        if (!canMove(event.viewTransition)) return;
        const from = window.navigation?.activation?.from;
        const previous = from?.url && new URL(from.url).pathname;
        const parts = Array.from(document.querySelectorAll(".map-part"), link => link.pathname);
        const before = parts.indexOf(previous);
        const after = parts.indexOf(location.pathname);
        root.dataset.swap = before >= 0 && after >= 0 && before !== after
            ? (before < after ? "next" : "previous") : "in";
        event.viewTransition.finished.then(() => {
            // A rapid second navigation may already be taking its snapshot.
            if (root.dataset.swap !== "out") delete root.dataset.swap;
        });
    });

    const PAGES = ["/", "/*.html", "/guide/", "/guide/*.html", "/tutorials/*.html"];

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

// Share one release, including its notes, across the home page, download and guide for ten minutes.
window.newestRelease = async function () {
    const KEY = "riftwii-release-v2";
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
        body: full.body || "",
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

window.releaseZip = function (release) {
    return release.assets.find(asset =>
        /^riftwii-v[\d-]+\.zip$/.test(asset.name) &&
        asset.browser_download_url.startsWith("https://github.com/KakarottoCake/Riftwii/releases/download/")
    );
};
