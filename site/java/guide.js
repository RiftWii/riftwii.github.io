// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

riftPage(function (signal) {
    "use strict";

    const THEME_KEY = "riftwii-guide-theme";
    const byId = (id) => document.getElementById(id);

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
            const release = await newestRelease();
            const file = releaseZip(release);
            if (!file || signal.aborted) return;
            byId("riftwiiVersion").textContent = release.name || release.tag_name;
            byId("riftwiiFile").textContent = "This ZIP includes the app and its plugins.";
            byId("riftwiiDownload").textContent = "Download " + file.name;
            byId("riftwiiDownload").href = file.browser_download_url;
        } catch (error) {
            // Offline or over GitHub's limit: the button still opens the release page.
        }
    }

    // The hacking guide that was here had more steps. An old link
    // to one of them leads to the step that replaced them.
    if (location.hash.length > 1 && !document.getElementById(location.hash.slice(1))) {
        location.replace("#console");
    }
    setUpTheme();
    if (byId("riftwiiDownload")) findRiftWii();
});
