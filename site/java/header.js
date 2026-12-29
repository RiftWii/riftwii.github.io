// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later
//
// What every page shares: the sky, the Animations button in the footer, and the
// menu under the bar on phones and narrow windows (styles in css/header.css).

// ---- The sky ----
(function () {
    "use strict";

    const sky = document.querySelector(".background");
    const holder = document.getElementById("stars");

    // The same 90 stars on every page, so they don't jump when the page changes.
    let seed = 20261228;
    function chance() {
        seed = (seed * 48271) % 2147483647;
        return seed / 2147483647;
    }
    for (let i = 0; i < 90; i++) {
        const star = document.createElement("span");
        star.className = "star";
        star.style.width = star.style.height = chance() * 1.6 + 0.6 + "px";
        star.style.left = chance() * 100 + "%";
        star.style.top = chance() * 100 + "%";
        star.style.animationDuration = chance() * 4 + 2 + "s";
        star.style.animationDelay = "-" + chance() * 6 + "s";
        holder.append(star);
    }

    // Everything in the sky moves by the clock instead of from when its page
    // opened: the next page shows it exactly where this one left it.
    function keepTime() {
        if (!sky.getAnimations) return;
        const now = Date.now() % 86400000;
        for (const motion of sky.getAnimations({ subtree: true })) motion.currentTime = now;
    }

    keepTime();
    // Again right before the page is shown: it may have been ready for a while,
    // or be back from the browser's memory.
    window.addEventListener("pagereveal", keepTime);
    window.addEventListener("pageshow", keepTime);
    document.addEventListener("prerenderingchange", keepTime);
    document.addEventListener("motionchange", keepTime);
})();

// ---- Animations on or off ----
(function () {
    "use strict";

    const KEY = "riftwii-animations";
    const button = document.getElementById("motionToggle");
    const device = window.matchMedia("(prefers-reduced-motion: reduce)");

    // The reader's own choice goes for every page; without one, the device's.
    function chosen() {
        try {
            return localStorage.getItem(KEY);
        } catch (error) {
            return null;
        }
    }

    function apply() {
        const choice = chosen();
        set(choice ? choice === "off" : device.matches);
    }

    function set(off) {
        document.body.classList.toggle("reduced-motion", off);
        button.textContent = off ? "Animations: Off" : "Animations: On";
        button.setAttribute("aria-pressed", String(!off));
        document.dispatchEvent(new Event("motionchange"));
    }

    button.addEventListener("click", () => {
        const off = !document.body.classList.contains("reduced-motion");
        try {
            localStorage.setItem(KEY, off ? "off" : "on");
        } catch (error) { /* the choice lasts for this page */ }
        set(off);
    });
    device.addEventListener("change", apply);
    window.addEventListener("pageshow", apply);
    document.addEventListener("prerenderingchange", apply);
    apply();
})();

// ---- The menu ----
(function () {
    "use strict";

    const header = document.querySelector(".site-header");
    const button = document.getElementById("siteMenuButton");
    const menu = document.getElementById("siteMenu");

    function setOpen(open) {
        menu.classList.toggle("is-open", open);
        button.setAttribute("aria-expanded", String(open));
    }

    const current = menu.querySelector('[aria-current="page"]');
    if (current) {
        const marker = document.createElement("span");
        marker.className = "site-marker";
        current.append(marker);
    }

    const isOpen = () => menu.classList.contains("is-open");

    button.addEventListener("click", () => setOpen(!isOpen()));
    menu.addEventListener("click", (event) => {
        if (event.target.closest("a:not(.page-pressed)")) setOpen(false);
    });
    document.addEventListener("click", (event) => {
        if (isOpen() && !header.contains(event.target)) setOpen(false);
    });
    window.addEventListener("pagehide", () => setOpen(false));
    // Tabbing past the last link would leave the menu open over the page.
    document.addEventListener("focusin", (event) => {
        if (isOpen() && !header.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isOpen()) {
            setOpen(false);
            button.focus();
        }
    });
})();
