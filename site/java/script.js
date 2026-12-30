// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

// Shared list controls and recovery after a failed request.
// A link below the list may have been followed before the cards pushed it down.
function keepListAnchor(loading, anchors, signal) {
    const input = new AbortController();
    let hash = location.hash;
    for (const event of ["pointerdown", "wheel", "touchstart", "keydown"]) {
        window.addEventListener(event, () => { hash = ""; }, { signal: input.signal, passive: true });
    }
    window.addEventListener("hashchange", () => { hash = location.hash; }, { signal: input.signal });
    loading.finally(() => {
        function align() {
            if (!signal.aborted && hash === location.hash && anchors.includes(hash)) {
                document.getElementById(hash.slice(1)).scrollIntoView({ behavior: "instant" });
            }
        }
        align();
        // Chrome measures the last content-visibility: auto cards after scrolling.
        requestAnimationFrame(() => requestAnimationFrame(() => {
            align();
            input.abort();
        }));
    });
}

function showListError(container, message, retry) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "catalogue-action";
    button.textContent = "Try again";
    button.addEventListener("click", () => {
        container.textContent = "Loading…";
        retry();
    });
    container.replaceChildren(message + " ", button);
}

function addClearButton(count, search, clearFilters) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "catalogue-action";
    button.textContent = clearFilters ? "Clear filters" : "Clear search";
    button.addEventListener("click", () => {
        search.value = "";
        if (clearFilters) clearFilters();
        search.dispatchEvent(new Event("input"));
        if (!search.hidden) search.focus();
    });
    count.append(" ", button);
}
