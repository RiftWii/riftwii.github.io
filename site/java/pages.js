// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

(function () {
    "use strict";

    const root = document.documentElement;
    const site = new URL("../", document.currentScript.src);
    const pages = new Map();
    const scripts = new Map();
    const mounts = new Map();
    let lifetime = new AbortController();
    let current = new URL(location.href);
    let pending;
    let loading;

    // A script runs once, but its controls and listeners belong to one visit.
    window.riftPage = function (mount) {
        const script = document.currentScript;
        mounts.set(script.src, mount);
        if (!script.hasAttribute("data-deferred")) mount(lifetime.signal, "initial");
    };

    if (!/^https?:$/.test(site.protocol)) return;

    function pageKey(url) {
        return url.pathname.replace(/\/index\.html$/, "/") + url.search;
    }

    function destination(event) {
        const link = event.target.closest?.("a[href]");
        if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self") ||
            link.origin !== site.origin || !link.pathname.startsWith(site.pathname)) return;
        const path = link.pathname.slice(site.pathname.length);
        if (/^(?:|guide\/(?:index\.html)?|(?:tutorials\/)?[\w-]+\.html)$/.test(path)) return link;
    }

    function loadPage(url) {
        const key = pageKey(url);
        if (!pages.has(key)) {
            const request = fetch(key, { signal: AbortSignal.timeout(12000) }).then(response => {
                if (!response.ok || response.redirected ||
                    !response.headers.get("content-type")?.includes("text/html")) {
                    throw new Error("Expected a site page");
                }
                return response.text();
            });
            pages.set(key, request);
            request.catch(() => pages.delete(key));
        }
        return pages.get(key);
    }

    function loadScript(src) {
        if (!scripts.has(src)) {
            scripts.set(src, new Promise((resolve, reject) => {
                const script = document.createElement("script");
                script.dataset.deferred = "";
                script.src = src;
                script.onload = resolve;
                script.onerror = reject;
                document.head.append(script);
            }));
        }
        return scripts.get(src);
    }

    // Keep the current styles active until every replacement is ready.
    function prepareStyles(next, url, signal) {
        const styles = [];
        const ready = [];
        const active = [...document.querySelectorAll('link[rel="stylesheet"]')];
        const bar = active.find(link => new URL(link.href).pathname === site.pathname + "css/header.css");
        for (const item of next.querySelectorAll('link[rel="stylesheet"]')) {
            const href = new URL(item.getAttribute("href"), url).href;
            const existing = active.find(link => link.href === href && !link.media);
            if (existing) {
                styles.push(existing);
                continue;
            }
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.href = href;
            link.media = "not all";
            ready.push(new Promise((resolve, reject) => {
                link.onload = resolve;
                link.onerror = reject;
                signal.addEventListener("abort", () => {
                    link.remove();
                    reject(signal.reason);
                }, { once: true });
            }));
            bar.before(link);
            styles.push(link);
        }
        return Promise.all(ready).then(() => styles);
    }

    function show(next, styles, sources, visit, url) {
        const still = document.body.classList.contains("reduced-motion");
        lifetime.abort();
        lifetime = new AbortController();
        if (visit === "push") {
            history.replaceState({ ...history.state, scroll: scrollY }, "");
            history.pushState({}, "", url);
        }
        current = url;
        document.title = next.title;
        const meta = 'meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]';
        document.querySelectorAll(meta).forEach(item => item.remove());
        document.head.append(...next.querySelectorAll(meta));

        let before = null;
        for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
            if (!styles.includes(link)) link.remove();
        }
        // Follow the destination's cascade order, including on return visits.
        for (const link of styles.reverse()) {
            if (before && link.nextElementSibling !== before) before.before(link);
            link.removeAttribute("media");
            before = link;
        }
        document.body.className = next.body.className;
        document.body.classList.toggle("reduced-motion", still);
        delete root.dataset.theme;
        if (next.documentElement.hasAttribute("data-theme")) {
            root.dataset.theme = "dark";
            try {
                if (localStorage.getItem("riftwii-guide-theme") === "light") root.dataset.theme = "light";
            } catch { /* Storage is optional. */ }
        }

        const header = document.querySelector(".site-header");
        const menu = document.getElementById("siteMenu");
        menu.replaceChildren(...next.getElementById("siteMenu").children);
        header.querySelector(".site-logo").href = next.querySelector(".site-logo").getAttribute("href");
        const download = header.querySelector(".site-download");
        document.getElementById("themeToggle")?.remove();
        const toggle = next.getElementById("themeToggle");
        if (toggle) download.before(toggle);
        download.replaceWith(next.querySelector(".site-download"));
        document.dispatchEvent(new Event("menuupdated"));

        document.querySelectorAll("body > .icons, body > .skip-link").forEach(node => node.remove());
        document.body.prepend(...next.querySelectorAll("body > .icons, body > .skip-link"));
        const content = next.querySelector("body > main, body > .layout");
        document.querySelector("body > main, body > .layout").replaceWith(content);
        const footer = next.querySelector(".site-footer");
        footer.querySelector("#motionToggle").replaceWith(document.getElementById("motionToggle"));
        document.querySelector(".site-footer").replaceWith(footer);

        const main = document.querySelector("main");
        main.tabIndex = -1;
        main.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: "instant" });
        for (const src of sources) mounts.get(src)?.(lifetime.signal, visit);
        const anchor = document.getElementById(url.hash.slice(1));
        if (visit === "pop" && history.state?.scroll != null) {
            window.scrollTo({ top: history.state.scroll, behavior: "instant" });
        } else if (anchor) {
            anchor.scrollIntoView({ behavior: "instant" });
        }
        if (!still && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
            content.animate([{ opacity: 0.65, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }],
                { duration: 150, easing: "ease-out" });
        }
    }

    function cancel() {
        pending?.abort();
        pending = null;
        clearLoading();
    }

    function clearLoading() {
        clearTimeout(loading);
        root.classList.remove("page-loading");
        document.querySelector(".page-pressed")?.classList.remove("page-pressed");
    }

    async function navigate(url, visit, link) {
        cancel();
        const request = new AbortController();
        pending = request;
        const { signal } = request;
        link?.classList.add("page-pressed");
        loading = setTimeout(() => root.classList.add("page-loading"), 250);
        try {
            const html = await loadPage(url);
            if (signal.aborted) return;
            const next = new DOMParser().parseFromString(html, "text/html");
            if (!next.getElementById("siteMenu") || !next.querySelector("main")) {
                throw new Error("Use normal navigation for redirects");
            }
            const sources = [...next.querySelectorAll("body > script[src]")]
                .map(script => new URL(script.getAttribute("src"), url).href)
                .filter(src => new URL(src).pathname !== site.pathname + "java/header.js");
            if (sources.some(src => !src.startsWith(site.href + "java/"))) throw new Error("Unknown script");
            const [styles] = await Promise.all([
                prepareStyles(next, url, signal),
                ...sources.map(loadScript)
            ]);
            if (signal.aborted) return;
            pending = null;
            clearLoading();
            show(next, styles, sources, visit, url);
        } catch (error) {
            if (signal.aborted) return;
            cancel();
            if (visit === "pop" || location.href === url.href) location.reload();
            else location.assign(url.href);
        }
    }

    document.addEventListener("DOMContentLoaded", () => {
        for (const script of document.scripts) {
            if (script.src) scripts.set(script.src, Promise.resolve());
        }
        // Relative assets in the persistent head must survive nested URLs.
        for (const link of document.querySelectorAll("head link[href]")) link.href = link.href;
        function warmLink(event) {
            const link = destination(event);
            if (link && pageKey(link) !== pageKey(current)) loadPage(link).catch(() => {});
        }
        document.addEventListener("pointerover", warmLink);
        document.addEventListener("focusin", warmLink);
        document.addEventListener("click", event => {
            if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
                event.shiftKey || event.altKey) return;
            const link = destination(event);
            if (!link) return;
            const url = new URL(link.href);
            if (pageKey(url) === pageKey(current) && pageKey(url) === pageKey(location)) {
                cancel();
                if (url.pathname !== location.pathname) {
                    url.pathname = location.pathname;
                    if (url.hash) {
                        event.preventDefault();
                        location.hash = url.hash;
                        return;
                    }
                }
                if (url.hash || link.getAttribute("href").startsWith("#")) return;
                event.preventDefault();
                if (location.hash) location.hash = "";
                window.scrollTo({ top: 0, behavior: "instant" });
                return;
            }
            event.preventDefault();
            navigate(url, "push", link);
        });
        window.addEventListener("popstate", () => {
            cancel();
            const url = new URL(location.href);
            if (pageKey(url) !== pageKey(current)) navigate(url, "pop");
        });
        // Back can change both the path and the hash. The outgoing app or
        // catalog must not interpret the destination's anchor as its own.
        window.addEventListener("hashchange", event => {
            if (pageKey(location) !== pageKey(current)) event.stopImmediatePropagation();
        }, true);
    });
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
