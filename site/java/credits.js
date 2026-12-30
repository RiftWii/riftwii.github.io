// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

riftPage(function (signal) {
    const creditsGrid =
        document.getElementById(
            "creditsGrid"
        );

    const creditsToggle =
        document.getElementById(
            "creditsToggle"
        );

    let creditors = [];

    let creditsExpanded = false;

    function parseCreditsMarkdown(
        markdown
    ) {
        const lines =
            markdown.split(/\r?\n/);

        const entries = [];

        let current = null;

        function finishCurrent() {
            if (
                current &&
                current.name
            ) {
                entries.push(
                    current
                );
            }

            current = null;
        }

        lines.forEach(
            (rawLine) => {

                const line =
                    rawLine.trim();

                if (!line) {
                    return;
                }

                if (
                    line.startsWith(
                        "# "
                    )
                ) {
                    finishCurrent();

                    current = {
                        name:
                            line
                                .slice(2)
                                .trim(),

                        subtitle: "",

                        image: "",

                        main: false,
                        mc: false
                    };

                    return;
                }

                if (!current) {
                    return;
                }

                if (line.toLowerCase() === "main") {
                    current.main = true;
                    return;
                }

                if (
                    line.toLowerCase()
                    === "mc"
                ) {
                    current.mc = true;

                    return;
                }

                if (
                    /\.(png|jpg|jpeg|webp|gif)$/i
                        .test(line)
                ) {
                    current.image =
                        line;

                    return;
                }

                if (
                    !current.subtitle
                ) {
                    current.subtitle =
                        line;

                    return;
                }
            }
        );

        finishCurrent();

        return entries.filter(
            (entry) =>
                entry.name
        );
    }

    function createCreditCard(
        creditor
    ) {
        const card =
            document.createElement(
                "div"
            );

        card.className =
            "credit-card";

        if (creditor.image) {

            const avatar =
                document.createElement(
                    "div"
                );

            avatar.className =
                "credit-avatar";

            const image =
                document.createElement(
                    "img"
                );

            image.src =
                `resources/img/contributors/${creditor.image}`;

            image.alt =
                `${creditor.name} profile picture`;

            avatar.appendChild(
                image
            );

            card.appendChild(
                avatar
            );

        } else {

            card.classList.add(
                "credit-card-no-image"
            );
        }

        const info =
            document.createElement(
                "div"
            );

        info.className =
            "credit-info";

        const name =
            document.createElement(
                "h3"
            );

        name.className =
            "credit-name";

        name.textContent =
            creditor.name;

        info.appendChild(
            name
        );

        if (creditor.subtitle) {

            const subtitle =
                document.createElement(
                    "p"
                );

            subtitle.className =
                "credit-subtitle";

            subtitle.textContent =
                creditor.subtitle;

            info.appendChild(
                subtitle
            );
        }

        card.appendChild(
            info
        );

        return card;
    }

    function renderCredits() {
        const visible = creditsExpanded ? creditors : creditors.filter(entry => entry.mc);
        creditsGrid.replaceChildren(...visible.map(createCreditCard));
        if (!visible.length) {
            const status = document.createElement("div");
            status.className = "credits-status";
            status.textContent = "No featured contributors.";
            creditsGrid.append(status);
        }
        if (creditsToggle) {
            creditsToggle.setAttribute("aria-expanded", String(creditsExpanded));
            creditsToggle.hidden = creditors.every(entry => entry.mc);
            creditsToggle.textContent = creditsExpanded ? "Show less ▲" : "Show more ▼";
        }
    }

    async function loadCreditsMarkdown() {

        if (!creditsGrid) {
            return;
        }

        try {

            const response =
                await fetch("credits.md?v=20261227-5", { signal });

            if (!response.ok) {
                throw new Error(
                    "credits.md could not be loaded"
                );
            }

            const markdown =
                await response.text();
            if (signal.aborted) return;

            const entries = parseCreditsMarkdown(markdown);
            if (!entries.length) throw new Error("No credits found");

            const developers = entries.filter((entry) => entry.main);
            const developerGrid = document.getElementById("developerGrid");
            developerGrid.replaceChildren(...developers.map(createCreditCard));
            document.getElementById("mainDevelopers").hidden = !developers.length;
            creditors = entries.filter((entry) => !entry.main);

            renderCredits();

        } catch (error) {

            creditsGrid.innerHTML =
                '<div class="credits-status">' +
                'Could not load credits.md.' +
                '</div>';

            if (creditsToggle) {
                creditsToggle.hidden =
                    true;
            }
        }
    }

    if (creditsToggle) {

        creditsToggle.addEventListener(
            "click",
            () => {

                creditsExpanded =
                    !creditsExpanded;

                renderCredits();
            }
        );
    }

    loadCreditsMarkdown();
});
