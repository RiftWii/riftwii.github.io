// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later
//
// The menu under the bar on phones and narrow windows (css/header.css). On a
// wide screen the links are in the bar and none of this does anything.
(function () {
    "use strict";

    const header = document.querySelector(".site-header");
    const button = document.getElementById("siteMenuButton");
    const menu = document.getElementById("siteMenu");

    function setOpen(open) {
        menu.classList.toggle("is-open", open);
        button.setAttribute("aria-expanded", String(open));
    }

    const isOpen = () => menu.classList.contains("is-open");

    button.addEventListener("click", () => setOpen(!isOpen()));
    menu.addEventListener("click", (event) => {
        if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("click", (event) => {
        if (isOpen() && !header.contains(event.target)) setOpen(false);
    });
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
