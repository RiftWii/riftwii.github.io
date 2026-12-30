// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

riftPage(function (signal) {
    const featuresGrid = document.getElementById("featuresGrid");
    const featuresToggle = document.getElementById("featuresToggle");

    const playSteps = document.querySelectorAll(".play-steps button");

    playSteps.forEach((step) => {
        // On narrow screens the instruction moves below the selected screenshot.
        const figure = document.getElementById(step.getAttribute("aria-controls"));
        const instruction = step.querySelector("span").cloneNode(true);
        instruction.className = "play-instruction";
        figure.appendChild(instruction);

        step.addEventListener("click", () => {
            for (const button of playSteps) {
                const screen = document.getElementById(button.getAttribute("aria-controls"));
                button.setAttribute("aria-pressed", String(button === step));
                screen.hidden = button !== step;
            }
        });
    });

    function parseFeaturesMarkdown(markdown) {
        const lines = markdown.split(/\r?\n/);
        const sections = [];
        let currentSection = null;

        lines.forEach((rawLine) => {
            const line = rawLine.trim();

            if (!line) {
                return;
            }

            if (line.startsWith("# ")) {
                if (currentSection) {
                    sections.push(currentSection);
                }

                currentSection = {
                    title: line
                        .slice(2)
                        .trim()
                        .replace(/:$/, ""),
                    items: []
                };

                return;
            }

            if (line.startsWith("- ") && currentSection) {
                currentSection.items.push(
                    line.slice(2).trim()
                );
            }
        });

        if (currentSection) {
            sections.push(currentSection);
        }

        return sections.filter(
            (section) =>
                section.title &&
                section.items.length > 0
        );
    }

    function updateFeatureToggle() {
        const allOpen = !featuresGrid.querySelector("details:not([open])");
        featuresToggle.textContent = allOpen ? "Collapse all" : "Expand all";
    }

    function makeFeatureGroup(section) {
        const group = document.createElement("details");
        group.className = "feature-group";
        const heading = document.createElement("summary");
        heading.textContent = section.title;
        const list = document.createElement("ul");
        for (const text of section.items) {
            const item = document.createElement("li");
            item.textContent = text;
            list.appendChild(item);
        }
        group.append(heading, list);
        group.addEventListener("toggle", updateFeatureToggle);
        return group;
    }

    async function loadFeaturesMarkdown() {
        if (!featuresGrid || !featuresToggle) return;
        try {
            const response = await fetch("features.md?v=20261230-1", { signal });
            if (!response.ok) throw new Error("Features unavailable");
            const sections = parseFeaturesMarkdown(await response.text());
            if (!sections.length) throw new Error("Empty feature list");
            featuresGrid.replaceChildren(...sections.map(makeFeatureGroup));
            featuresToggle.hidden = false;
        } catch (error) {
            showListError(featuresGrid, "The feature list didn’t load.", loadFeaturesMarkdown);
        }
    }

    if (featuresToggle && featuresGrid) {
        featuresToggle.addEventListener("click", () => {
            const expand = Boolean(featuresGrid.querySelector("details:not([open])"));
            for (const group of featuresGrid.querySelectorAll("details")) {
                group.open = expand;
            }
            updateFeatureToggle();
        });
    }

    loadFeaturesMarkdown();
});
