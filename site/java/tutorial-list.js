// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

riftPage(function (signal) {
    const tutorialSearch = document.getElementById("tutorialSearch");
    const tutorialList = document.getElementById("tutorialList");
    const tutorialToggle = document.getElementById("tutorialToggle");
    const tutorialSortButton = document.getElementById("tutorialSortButton");
    const tutorialSortLabel = document.getElementById("tutorialSortLabel");
    const tutorialSortMenu = document.getElementById("tutorialSortMenu");
    const tutorialSortWrap = tutorialSortButton
        ? tutorialSortButton.closest(".tutorial-sort-wrap")
        : null;

    const TUTORIAL_FALLBACK_FILES = [
        "getting-started.html",
        "installing-mods.html",
        "send-a-problem-report.html",
        "updating-riftwii.html",
        "virtual-sd-cards.html",
        "using-a-usb-disc-drive.html",
        "developers.html"
    ];

    const TUTORIAL_COLLAPSED_FILES = [
        "getting-started.html",
        "installing-mods.html",
        "send-a-problem-report.html",
    ];

    let tutorialFiles = [];
    let tutorialExpanded = false;
    let tutorialSortMode = "az";

    function tutorialDisplayName(filename) {
        const key = filename.replace(/\.html?$/i, "").toLowerCase();

        const specialNames = {
            "using-a-usb-disc-drive": "Using a USB Disc Drive",
            "virtual-sd-cards": "Virtual SD Cards",
            "updating-riftwii": "Updating RiftWii",
            "developers": "For Developers"
        };

        if (specialNames[key]) {
            return specialNames[key];
        }

        return filename
            .replace(/\.html?$/i, "")
            .replace(/[-_]+/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .replace(/\b\w/g, (letter) => letter.toUpperCase());
    }

    function tutorialRelativeUrl(filename) {
        return `tutorials/${encodeURIComponent(filename)}`;
    }

    async function scanTutorialJson() {
        const response = await fetch("tutorials.json?v=20261227-5", { signal });

        if (!response.ok) {
            throw new Error("tutorials.json unavailable");
        }

        const contents = await response.json();

        if (!Array.isArray(contents)) {
            throw new Error("Unexpected tutorials.json format");
        }

        const files = contents
            .filter((name) => typeof name === "string" && /\.html?$/i.test(name))
            .map((name) => name.trim())
            .filter(Boolean);

        if (!files.length) {
            throw new Error("tutorials.json contains no tutorials");
        }

        return files;
    }

    function sortTutorials(items) {
        const sorted = [...items];

        switch (tutorialSortMode) {
            case "za":
                return sorted.sort((a, b) =>
                    b.displayName.localeCompare(
                        a.displayName,
                        undefined,
                        { numeric: true, sensitivity: "base" }
                    )
                );

            case "az":
            default:
                return sorted.sort((a, b) =>
                    a.displayName.localeCompare(
                        b.displayName,
                        undefined,
                        { numeric: true, sensitivity: "base" }
                    )
                );
        }
    }

    function getCollapsedTutorials(items) {
        return TUTORIAL_COLLAPSED_FILES
            .map((filename) =>
                items.find((item) => item.filename === filename)
            )
            .filter(Boolean);
    }

    function makeTutorialItem(tutorial) {
        const link = document.createElement("a");
        link.className = "tutorial-item";
        link.href = tutorialRelativeUrl(tutorial.filename);

        const main = document.createElement("span");
        main.className = "tutorial-item-main";

        const name = document.createElement("span");
        name.className = "tutorial-item-name";
        name.textContent = tutorial.displayName;

        main.appendChild(name);

        const arrow = document.createElement("span");
        arrow.className = "tutorial-item-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "›";

        link.appendChild(main);
        link.appendChild(arrow);

        return link;
    }

    function renderTutorials() {
        if (!tutorialList) {
            return;
        }

        const searchValue = tutorialSearch
            ? tutorialSearch.value.trim().toLowerCase()
            : "";

        let filtered = tutorialFiles.filter((tutorial) =>
            tutorial.displayName.toLowerCase().includes(searchValue)
        );

        const searching = searchValue.length > 0;

        if (tutorialExpanded || searching) {
            filtered = sortTutorials(filtered);
        } else {
            filtered = getCollapsedTutorials(filtered);
        }

        tutorialList.replaceChildren(...filtered.map(makeTutorialItem));
        if (!filtered.length) {
            const status = document.createElement("div");
            status.className = "tutorial-status";
            status.textContent = "No matching tutorials found.";
            tutorialList.append(status);
        }

        if (tutorialToggle) {
            const collapsedCount = getCollapsedTutorials(tutorialFiles).length;

            tutorialToggle.setAttribute("aria-expanded", String(tutorialExpanded));
            tutorialToggle.hidden =
                searching || tutorialFiles.length <= collapsedCount;

            if (!tutorialToggle.hidden) {
                tutorialToggle.textContent = tutorialExpanded
                    ? "Hide ▲"
                    : "Show All Tutorials ▼";
            }
        }

        if (tutorialSortWrap) {
            tutorialSortWrap.inert = !tutorialExpanded || searching;
            tutorialSortWrap.classList.toggle(
                "tutorial-sort-hidden",
                !tutorialExpanded || searching
            );
        }
    }

    async function scanTutorials() {
        if (!tutorialList) {
            return;
        }

        tutorialList.innerHTML =
            '<div class="tutorial-status">Loading tutorials...</div>';

        let files = [];

        try {
            files = await scanTutorialJson();
        } catch (error) {
            if (signal.aborted) return;
            console.warn(
                "tutorials.json could not be loaded; using the built-in tutorial list.",
                error
            );

            files = [...TUTORIAL_FALLBACK_FILES];
        }

        const uniqueFiles = files.filter(
            (name, index, array) =>
                typeof name === "string" &&
                /\.html?$/i.test(name) &&
                array.indexOf(name) === index
        );

        tutorialFiles = uniqueFiles.map((filename) => ({
            filename,
            displayName: tutorialDisplayName(filename)
        }));

        renderTutorials();
    }

    function closeTutorialSort() {
        if (!tutorialSortWrap || !tutorialSortButton) {
            return;
        }

        tutorialSortWrap.classList.remove("open");
        tutorialSortMenu.inert = true;
        tutorialSortButton.setAttribute("aria-expanded", "false");
    }

    if (tutorialSearch) {
        tutorialSearch.addEventListener("input", () => {
            closeTutorialSort();
            renderTutorials();
        });
    }

    if (tutorialToggle) {
        tutorialToggle.addEventListener("click", () => {
            tutorialExpanded = !tutorialExpanded;

            if (!tutorialExpanded) {
                closeTutorialSort();
            }

            renderTutorials();
        });
    }

    if (tutorialSortButton && tutorialSortWrap && tutorialSortMenu) {
        tutorialSortWrap.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && tutorialSortWrap.classList.contains("open")) {
                closeTutorialSort();
                tutorialSortButton.focus();
            }
        });
        tutorialSortWrap.addEventListener("focusout", (event) => {
            if (!tutorialSortWrap.contains(event.relatedTarget)) closeTutorialSort();
        });

        tutorialSortButton.addEventListener("click", () => {
            if (!tutorialExpanded) {
                return;
            }

            const isOpen = tutorialSortWrap.classList.toggle("open");
            tutorialSortMenu.inert = !isOpen;
            tutorialSortButton.setAttribute("aria-expanded", String(isOpen));
        });
    }

    if (tutorialSortMenu) {
        tutorialSortMenu.addEventListener("click", (event) => {
            const option = event.target.closest("[data-sort]");

            if (!option) {
                return;
            }

            tutorialSortMode = option.dataset.sort;

            const labels = {
                "az": "A–Z",
                "za": "Z–A"
            };

            if (tutorialSortLabel) {
                tutorialSortLabel.textContent =
                    labels[tutorialSortMode] || "A–Z";
            }

            tutorialSortMenu
                .querySelectorAll("[data-sort]")
                .forEach((button) => {
                    button.classList.toggle(
                        "active",
                        button.dataset.sort === tutorialSortMode
                    );
                });

            tutorialSortButton.focus();
            closeTutorialSort();
            renderTutorials();
        });
    }

    document.addEventListener("click", (event) => {
        if (
            tutorialSortWrap &&
            !tutorialSortWrap.contains(event.target)
        ) {
            closeTutorialSort();
        }
    }, { signal });

    scanTutorials();
});
