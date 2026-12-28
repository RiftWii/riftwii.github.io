// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

// Leave section links and Back/Forward scroll restoration to the browser.
const initialHash = location.hash;
let updateOrbitMotion;

const starsContainer = document.getElementById("stars");

if (starsContainer) {
    const starCount = 90;

    for (let i = 0; i < starCount; i++) {
        const star = document.createElement("span");
        star.classList.add("star");

        const size = Math.random() * 1.6 + 0.6;
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const duration = Math.random() * 4 + 2;
        const delay = Math.random() * 6;

        star.style.width = size + "px";
        star.style.height = size + "px";
        star.style.left = left + "%";
        star.style.top = top + "%";
        star.style.animationDuration = duration + "s";
        star.style.animationDelay = "-" + delay + "s";

        starsContainer.appendChild(star);
    }
}

const riftwii = document.querySelector(".riftwii");

if (riftwii) {
    const fullText = riftwii.textContent.trim();
    const leftText = fullText.slice(0, 4);
    const rightText = fullText.slice(4);

    // The glow duplicates each letter. Expose the original title only once.
    riftwii.setAttribute("aria-label", fullText);
    riftwii.textContent = "";

    function makeLetter(letter, index, groupClass) {
        const letterWrapper = document.createElement("span");
        letterWrapper.classList.add("rift-letter", groupClass);
        letterWrapper.setAttribute("aria-hidden", "true");

        const displayLetter = letter === " " ? "\u00A0" : letter;

        const glow = document.createElement("span");
        glow.classList.add("letter-glow");
        glow.textContent = displayLetter;

        const face = document.createElement("span");
        face.classList.add("letter-face");
        face.textContent = displayLetter;

        letterWrapper.appendChild(glow);
        letterWrapper.appendChild(face);
        letterWrapper.style.animationDelay = `${index * 0.18}s`;

        return letterWrapper;
    }

    leftText.split("").forEach((letter, index) => {
        riftwii.appendChild(makeLetter(letter, index, "left-group"));
    });

    const riftDivider = document.createElement("span");
    riftDivider.className = "rift-divider";

    const riftImg = document.createElement("img");
    riftImg.className = "rift-image";
    riftImg.src = "resources/img/rift.png";
    riftImg.alt = "";

    const emberWrap = document.createElement("span");
    emberWrap.className = "rift-embers";

    for (let i = 0; i < 14; i++) {
        const ember = document.createElement("span");
        ember.className = "ember";
        ember.style.setProperty("--size", `${(Math.random() * 4 + 2).toFixed(2)}px`);
        ember.style.setProperty("--dur", `${(Math.random() * 1.8 + 1.8).toFixed(2)}s`);
        ember.style.setProperty("--delay", `${(-Math.random() * 3).toFixed(2)}s`);
        ember.style.setProperty("--x0", `${(Math.random() * 18 - 9).toFixed(2)}px`);
        ember.style.setProperty("--y0", `${(Math.random() * 40 - 20).toFixed(2)}px`);
        ember.style.setProperty("--x1", `${(Math.random() * 64 - 32).toFixed(2)}px`);
        ember.style.setProperty("--y1", `${(-Math.random() * 90 - 20).toFixed(2)}px`);
        emberWrap.appendChild(ember);
    }

    riftDivider.appendChild(emberWrap);
    riftDivider.appendChild(riftImg);
    riftwii.appendChild(riftDivider);

    rightText.split("").forEach((letter, index) => {
        riftwii.appendChild(makeLetter(letter, index + leftText.length, "right-group"));
    });

    const orbit = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    orbit.setAttribute("viewBox", "0 0 560 220");
    orbit.setAttribute("aria-hidden", "true");
    orbit.classList.add("rift-orbit");
    riftwii.appendChild(orbit);

    const traceCount = 3;
    const orbitDuration = 7;
    const spacing = 100 / traceCount;

    function buildDefs() {
        return `
            <defs>
                <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="#26d9ff" stop-opacity="0"/>
                    <stop offset="16%" stop-color="#47e8ff" stop-opacity="0.48"/>
                    <stop offset="48%" stop-color="#a7ffff" stop-opacity="0.92"/>
                    <stop offset="82%" stop-color="#45e2ff" stop-opacity="0.54"/>
                    <stop offset="100%" stop-color="#26d9ff" stop-opacity="0"/>
                </linearGradient>

                <linearGradient id="purpleGradient" x1="100%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#8d35ff" stop-opacity="0"/>
                    <stop offset="20%" stop-color="#b659ff" stop-opacity="0.44"/>
                    <stop offset="52%" stop-color="#f09cff" stop-opacity="0.90"/>
                    <stop offset="84%" stop-color="#aa55ff" stop-opacity="0.52"/>
                    <stop offset="100%" stop-color="#8d35ff" stop-opacity="0"/>
                </linearGradient>

                <filter id="blueOrbitGlow" x="-150%" y="-150%" width="400%" height="400%">
                    <feGaussianBlur stdDeviation="2.5" result="blueBlur"/>
                    <feColorMatrix
                        in="blueBlur"
                        type="matrix"
                        values="
                            1 0 0 0 0
                            0 1 0 0 0
                            0 0 1 0 0
                            0 0 0 1.55 0
                        "
                        result="blueBloom"
                    />
                    <feMerge>
                        <feMergeNode in="blueBloom"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>

                <filter id="purpleOrbitGlow" x="-150%" y="-150%" width="400%" height="400%">
                    <feGaussianBlur stdDeviation="2.4" result="purpleBlur"/>
                    <feColorMatrix
                        in="purpleBlur"
                        type="matrix"
                        values="
                            1 0 0 0 0
                            0 1 0 0 0
                            0 0 1 0 0
                            0 0 0 1.45 0
                        "
                        result="purpleBloom"
                    />
                    <feMerge>
                        <feMergeNode in="purpleBloom"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
        `;
    }

    function makeTrace({ cls, cx, cy, rx, ry, dash, offset }) {
        return `
            <ellipse
                class="${cls}"
                cx="${cx}"
                cy="${cy}"
                rx="${rx}"
                ry="${ry}"
                pathLength="100"
                stroke-dasharray="${dash} ${100 - dash}"
                stroke-dashoffset="${offset}"
                data-base-offset="${offset}"
            />
        `;
    }

    function renderOrbit() {
        let svg = buildDefs();

        for (let i = 0; i < traceCount; i++) {
            const offset = i * spacing;

            svg += makeTrace({
                cls: "orbit-trace orbit-blue-trace",
                cx: 280,
                cy: 110,
                rx: 258,
                ry: 62,
                dash: 18,
                offset
            });

            svg += makeTrace({
                cls: "orbit-trace orbit-purple-trace",
                cx: 280,
                cy: 110,
                rx: 218,
                ry: 48,
                dash: 14,
                offset
            });
        }

        orbit.innerHTML = svg;
    }

    renderOrbit();

    const traces = [...orbit.querySelectorAll(".orbit-trace")];
    const speed = 100 / orbitDuration;

    function animateOrbit(timestamp) {
        const elapsed = timestamp / 1000;

        traces.forEach((trace) => {
            const baseOffset = parseFloat(trace.dataset.baseOffset || "0");
            const currentOffset = (baseOffset + elapsed * speed) % 100;
            trace.setAttribute("stroke-dashoffset", currentOffset);
        });

        frame = requestAnimationFrame(animateOrbit);
    }

    let frame = null;
    updateOrbitMotion = () => {
        if (document.body.classList.contains("reduced-motion")) {
            cancelAnimationFrame(frame);
            frame = null;
        } else if (frame === null) {
            frame = requestAnimationFrame(animateOrbit);
        }
    };
}


const tbar = document.getElementById("tbar");
const tbarToggle = document.getElementById("tbarToggle");
const navLinks = [...document.querySelectorAll(".tbar-links a[data-section]")];
const sections = ["home", "download", "themes", "apps", "compatibility", "features", "tutorials", "socials", "credits"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

function setActiveSection(sectionId) {
    // The Themes page has no sections (its links go to the home page), and
    // its own link is marked in the HTML, so there is nothing to highlight.
    if (!sections.length) {
        return;
    }

    navLinks.forEach((link) => {
        link.classList.toggle(
            "active",
            link.dataset.section === sectionId
        );
    });
}

if (tbarToggle) {
    tbarToggle.addEventListener("click", () => {
        const collapsed = document.body.classList.toggle("tbar-collapsed");
        updateNavAccess();

        tbarToggle.setAttribute(
            "aria-expanded",
            String(!collapsed)
        );

        tbarToggle.setAttribute(
            "aria-label",
            collapsed ? "Show navigation" : "Hide navigation"
        );
    });
}

// Phone and tablet menu (below 900px): the links sit in a panel under a slim
// bar. It closes on a link, on a tap outside, on Escape and when the window
// grows to the desktop layout, where the side bar shows the links itself.
const navMenuButton = document.getElementById("navMenuButton");
const navPanel = document.getElementById("navPanel");
const compactNavQuery = window.matchMedia("(max-width: 900px)");
const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function isNavOpen() {
    return document.body.classList.contains("nav-open");
}

function updateNavAccess() {
    if (!navPanel) return;
    navPanel.inert = compactNavQuery.matches
        ? !isNavOpen()
        : document.body.classList.contains("tbar-collapsed");
}

updateNavAccess();

function setNavOpen(open, { returnFocus = false } = {}) {
    document.body.classList.toggle("nav-open", open);
    updateNavAccess();

    if (navMenuButton) {
        navMenuButton.setAttribute("aria-expanded", String(open));
    }

    if (open) {
        // An open menu has to be visible, whatever the scroll hid.
        document.body.classList.remove("nav-hidden");
    } else if (returnFocus && navMenuButton) {
        navMenuButton.focus();
    }
}

if (navMenuButton) {
    navMenuButton.addEventListener("click", () => {
        setNavOpen(!isNavOpen());
    });

    document.addEventListener("focusin", (event) => {
        if (tbar.contains(event.target)) {
            document.body.classList.remove("nav-hidden");
        } else if (isNavOpen()) {
            setNavOpen(false);
        }
    });

    document.addEventListener("click", (event) => {
        if (isNavOpen() && !tbar.contains(event.target)) {
            setNavOpen(false);
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isNavOpen()) {
            setNavOpen(false, { returnFocus: true });
        }
    });

    compactNavQuery.addEventListener("change", (event) => {
        setNavOpen(false);
        if (!event.matches) {
            document.body.classList.remove("nav-hidden");
        }
    });
}

// The slim bar slides away while reading down the page and comes back on the
// first scroll up, so it never covers the content for long. Not done for
// reduced motion, or while the menu or a link in the bar has focus.
let lastScrollY = window.scrollY;

function updateNavVisibility() {
    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;
    const barHasFocus = tbar && tbar.contains(document.activeElement);

    if (
        !compactNavQuery.matches ||
        reducedMotionQuery.matches ||
        document.body.classList.contains("reduced-motion") ||
        isNavOpen() ||
        barHasFocus ||
        currentY < 80
    ) {
        document.body.classList.remove("nav-hidden");
    } else if (delta > 6) {
        document.body.classList.add("nav-hidden");
    } else if (delta < -6) {
        document.body.classList.remove("nav-hidden");
    }

    if (Math.abs(delta) > 6) {
        lastScrollY = currentY;
    }
}

window.addEventListener("scroll", updateNavVisibility, { passive: true });

navLinks.forEach((link) => {
    link.addEventListener("click", () => setNavOpen(false));
});

function updateScrollSpy() {
    if (!navLinks.length) return;

    // A tall section can fill the screen while its center is still far below it.
    const targetY = window.innerHeight * 0.34;
    let current = "home";
    for (const section of sections) {
        if (section.getBoundingClientRect().top > targetY) break;
        current = section.id;
    }
    setActiveSection(current);
}

window.addEventListener("scroll", updateScrollSpy, {
    passive: true
});

window.addEventListener("resize", updateScrollSpy);


const revealBoxes = [...document.querySelectorAll(".reveal-box")];

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting && document.body.classList.contains("loaded")) {
                entry.target.classList.add("box-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    },
    {
        threshold: 0.14,
        rootMargin: "0px 0px -5% 0px"
    }
);

function startBoxReveals() {
    revealBoxes.forEach((box) => revealObserver.observe(box));

    const heroIntro = document.querySelector(".hero-intro");
    if (heroIntro) {
        requestAnimationFrame(() => {
            heroIntro.classList.add("box-visible");
            revealObserver.unobserve(heroIntro);
        });
    }
}

async function loadLatestRelease() {
    const latestVersion = document.getElementById("latestVersion");
    const latestLink = document.getElementById("latestReleaseLink");

    if (!latestVersion || !latestLink) {
        return;
    }

    try {
        const response = await fetch(
            "https://api.github.com/repos/KakarottoCake/Riftwii/releases/latest",
            {
                headers: {
                    "Accept": "application/vnd.github+json"
                }
            }
        );

        if (!response.ok) {
            throw new Error("GitHub release request failed");
        }

        const release = await response.json();

        latestVersion.textContent =
            release.name || release.tag_name;

        latestLink.href =
            release.html_url;

        latestLink.textContent =
            `Get ${release.tag_name}`;

    } catch (error) {
        latestVersion.textContent =
            "Latest RiftWii release";

        latestLink.href =
            "https://github.com/KakarottoCake/Riftwii/releases/latest";

        latestLink.textContent =
            "Download Latest Release";
    }
}

loadLatestRelease();



const tutorialSearch = document.getElementById("tutorialSearch");
const tutorialList = document.getElementById("tutorialList");
const tutorialToggle = document.getElementById("tutorialToggle");
const tutorialSortButton = document.getElementById("tutorialSortButton");
const tutorialSortLabel = document.getElementById("tutorialSortLabel");
const tutorialSortMenu = document.getElementById("tutorialSortMenu");
const tutorialSortWrap = tutorialSortButton
    ? tutorialSortButton.closest(".tutorial-sort-wrap")
    : null;

const FEATURED_TUTORIALS = [
    "getting-started.html",
    "installing-mods.html"
];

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
        "ctgp-r": "CTGP-R (Advanced)",
        "riifs": "RiiFS (Advanced)",
        "usb-hardware-test": "USB Hardware Test (Advanced)",
        "code-map": "Code Map (Advanced)",
        "headless-launching": "Headless Launching (Advanced)",
        "architecture": "Architecture (Advanced)",
        "developing": "Developing (Advanced)",
        "themes": "Themes",
        "harness": "Dolphin Test Harness (Advanced)",
        "bluetooth": "Bluetooth (Advanced)",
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
    const response = await fetch("tutorials.json?v=20261227-5", {
        cache: "no-store"
    });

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

let tutorialRender = 0;

function renderTutorials({ animate = true } = {}) {
    if (!tutorialList) {
        return;
    }

    // A search can arrive while an earlier expand or sort is fading out.
    const render = ++tutorialRender;
    animate = animate && !prefersReducedMotion();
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

    const oldHeight = tutorialList.getBoundingClientRect().height;

    const replaceItems = () => {
        tutorialList.innerHTML = "";

        if (!filtered.length) {
            tutorialList.innerHTML =
                '<div class="tutorial-status">No matching tutorials found.</div>';
            return;
        }

        filtered.forEach((tutorial, index) => {
            const item = makeTutorialItem(tutorial);

            if (animate) {
                item.classList.add("tutorial-fading-in");
            }

            tutorialList.appendChild(item);

            if (animate) {
                requestAnimationFrame(() => {
                    setTimeout(() => {
                        item.classList.remove("tutorial-fading-in");
                    }, index * 45);
                });
            }
        });
    };

    if (!animate) {
        replaceItems();
        tutorialList.style.maxHeight = "none";
    } else {
        tutorialList.style.maxHeight = `${oldHeight}px`;

        [...tutorialList.children].forEach((item, index) => {
            item.classList.add("tutorial-fading-out");
            item.style.transitionDelay = `${index * 20}ms`;
        });

        setTimeout(() => {
            if (render !== tutorialRender) return;
            replaceItems();

            const newHeight = tutorialList.scrollHeight;

            requestAnimationFrame(() => {
                if (render !== tutorialRender) return;
                tutorialList.style.maxHeight = `${newHeight}px`;
            });

            setTimeout(() => {
                if (render !== tutorialRender) return;
                tutorialList.style.maxHeight = "none";
            }, 540);
        }, 230);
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

    renderTutorials({ animate: false });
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
        renderTutorials({ animate: false });
    });
}

if (tutorialToggle) {
    tutorialToggle.addEventListener("click", () => {
        tutorialExpanded = !tutorialExpanded;

        if (!tutorialExpanded) {
            closeTutorialSort();
        }

        renderTutorials({ animate: true });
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
        renderTutorials({ animate: true });
    });
}

document.addEventListener("click", (event) => {
    if (
        tutorialSortWrap &&
        !tutorialSortWrap.contains(event.target)
    ) {
        closeTutorialSort();
    }
});

const tutorialsReady = scanTutorials();



// The Credits grid animates its height by pinning it to
// pixels. A grid with a pinned height stretches its rows to fill it, so the
// boxes that stay after a collapse used to grow tall (and scrollHeight, read
// while they were stretched, returned the old height, so the section never
// shrank until it snapped). The grids therefore use align-content: start, and
// the new height is measured with the height set back to auto.
function prefersReducedMotion() {
    return (
        reducedMotionQuery.matches ||
        document.body.classList.contains("reduced-motion")
    );
}

function naturalHeight(element, pinnedHeight) {
    element.style.height = "auto";
    const height = element.getBoundingClientRect().height;
    element.style.height = `${pinnedHeight}px`;

    // Reading the layout makes the pinned height apply before the next change
    // to it, so the transition starts from there.
    element.getBoundingClientRect();

    return height;
}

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
        const response = await fetch("features.md?v=20261227-6", { cache: "no-store" });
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

const featuresReady = loadFeaturesMarkdown();
startBoxReveals();
updateScrollSpy();

document.addEventListener("mousedown", () => {
    document.body.classList.add("mouse-down");
});

function clearMouseDown() {
    document.body.classList.remove("mouse-down");
}

document.addEventListener("mouseup", clearMouseDown);
document.addEventListener("mouseleave", clearMouseDown);
document.addEventListener("dragend", clearMouseDown);
document.addEventListener("drop", clearMouseDown);
document.addEventListener("pointerup", clearMouseDown);
document.addEventListener("pointercancel", clearMouseDown);
window.addEventListener("blur", clearMouseDown);

document.addEventListener("mouseup", () => {
    document.body.classList.remove("mouse-down");
});

document.addEventListener("mouseleave", () => {
    document.body.classList.remove("mouse-down");
});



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


function renderCredits(
    animate = true
) {
    if (!creditsGrid) {
        return;
    }


    
    const visibleCredits =
        creditsExpanded
            ? creditors
            : creditors.filter(
                creditor =>
                    creditor.mc
            );


    if (prefersReducedMotion()) {
        animate = false;
    }

    const oldHeight =
        creditsGrid
            .getBoundingClientRect()
            .height;


    const draw = () => {

        creditsGrid.innerHTML =
            "";


        if (
            !visibleCredits.length
        ) {
            creditsGrid.innerHTML =
                '<div class="credits-status">' +
                'No featured contributors.' +
                '</div>';

            return;
        }


        visibleCredits.forEach(
            (
                creditor,
                index
            ) => {

                const card =
                    createCreditCard(
                        creditor
                    );


                if (animate) {
                    card.classList.add(
                        "credit-entering"
                    );
                }


                creditsGrid.appendChild(
                    card
                );


                if (animate) {

                    requestAnimationFrame(
                        () => {

                            setTimeout(
                                () => {

                                    card.classList.remove(
                                        "credit-entering"
                                    );

                                },
                                index * 45
                            );

                        }
                    );
                }
            }
        );
    };


    if (!animate) {

        draw();

        creditsGrid.style.height =
            "auto";

    } else {

        creditsGrid.style.height =
            `${oldHeight}px`;


        [
            ...creditsGrid.children
        ].forEach(
            (
                card,
                index
            ) => {

                card.classList.add(
                    "credit-leaving"
                );


                card.style
                    .transitionDelay =
                        `${index * 18}ms`;

            }
        );


        setTimeout(
            () => {

                draw();


                const newHeight =
                    naturalHeight(
                        creditsGrid,
                        oldHeight
                    );


                requestAnimationFrame(
                    () => {

                        creditsGrid.style.height =
                            `${newHeight}px`;

                    }
                );


                setTimeout(
                    () => {

                        creditsGrid.style.height =
                            "auto";

                    },
                    560
                );

            },
            220
        );
    }


    if (creditsToggle) {

        
        const hiddenCount =
            creditors.filter(
                creditor =>
                    !creditor.mc
            ).length;


        creditsToggle.setAttribute("aria-expanded", String(creditsExpanded));
        creditsToggle.hidden =
            hiddenCount === 0;


        creditsToggle.textContent =
            creditsExpanded
                ? "Show less ▲"
                : `Show more ▼`;
    }
}


async function loadCreditsMarkdown() {

    if (!creditsGrid) {
        return;
    }


    try {

        const response =
            await fetch(
                "credits.md?v=20261227-5",
                {
                    cache:
                        "no-store"
                }
            );


        if (!response.ok) {
            throw new Error(
                "credits.md could not be loaded"
            );
        }


        const markdown =
            await response.text();


        const entries = parseCreditsMarkdown(markdown);
        if (!entries.length) throw new Error("No credits found");

        const developers = entries.filter((entry) => entry.main);
        const developerGrid = document.getElementById("developerGrid");
        developerGrid.replaceChildren(...developers.map(createCreditCard));
        document.getElementById("mainDevelopers").hidden = !developers.length;
        creditors = entries.filter((entry) => !entry.main);

        renderCredits(
            false
        );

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


            renderCredits(
                true
            );
        }
    );
}


const creditsReady = loadCreditsMarkdown();

// Content above a deep link can grow after the browser has positioned it.
// Never pull the reader back after they start navigating.
if (["#tutorials", "#socials", "#credits"].includes(initialHash)) {
    const input = new AbortController();
    for (const event of ["pointerdown", "wheel", "touchstart", "keydown", "hashchange"]) {
        window.addEventListener(event, () => input.abort(), { signal: input.signal, passive: true });
    }
    Promise.all([featuresReady, tutorialsReady, creditsReady]).then(() => {
        if (!input.signal.aborted && location.hash === initialHash) {
            document.getElementById(initialHash.slice(1))?.scrollIntoView({ behavior: "instant" });
        }
        input.abort();
    });
}

const motionToggle = document.getElementById("motionToggle");

function updateMotionToggle() {
    if (!motionToggle) {
        return;
    }

    const reduced =
        document.body.classList.contains("reduced-motion");

    motionToggle.textContent = reduced
        ? "Animations: Off"
        : "Animations: On";

    motionToggle.setAttribute(
        "aria-pressed",
        String(!reduced)
    );
}

function setReducedMotion(enabled) {
    document.body.classList.toggle(
        "reduced-motion",
        enabled
    );

    if (updateOrbitMotion) updateOrbitMotion();
    updateMotionToggle();
}

// Start with animations off when the device asks for less motion; the button
// in the menu can still turn them on.
setReducedMotion(reducedMotionQuery.matches);
reducedMotionQuery.addEventListener("change", (event) => setReducedMotion(event.matches));

if (motionToggle) {
    motionToggle.addEventListener("click", () => {
        const reduced =
            document.body.classList.contains("reduced-motion");

        setReducedMotion(!reduced);
    });
}


// A link below the list may have been followed before the cards pushed it down.
function keepListAnchor(loading, anchors) {
    const input = new AbortController();
    let hash = location.hash;
    for (const event of ["pointerdown", "wheel", "touchstart", "keydown"]) {
        window.addEventListener(event, () => { hash = ""; }, { signal: input.signal, passive: true });
    }
    window.addEventListener("hashchange", () => { hash = location.hash; }, { signal: input.signal });
    loading.finally(() => {
        function align() {
            if (hash === location.hash && anchors.includes(hash)) {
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


// The Themes page: fills the theme list from themes.json. The themes live in
// their own repository (RiftWii/themes), which GitHub serves under this same
// address, at /themes/, so the list and every picture and zip in it are
// same-origin. Every value from the file is put in with textContent or
// checked URLs, never as HTML.
(function () {
    "use strict";

    const list = document.getElementById("themeList");
    const count = document.getElementById("count");
    const search = document.getElementById("themeSearch");
    const music = document.getElementById("themeMusic");

    if (!list || !count || !search) {
        return;
    }

    // The themes repository's Pages are served under this same address
    // (riftwii.com/themes/), so the file is fetched from this origin. The
    // old riftwii.github.io address only redirects there, and that redirect has no
    // CORS header, so a browser refuses it. The same path also works on a local
    // copy of the site.
    const themesJsonUrl = "/themes/themes.json";

    let themes = [];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    // Only links into this site are used, so a bad entry can't point
    // a download or an image somewhere else.
    function ownUrl(value) {
        try {
            // Use an absolute base: themesJsonUrl is a site-relative path
            // ("/themes/themes.json"), which new URL() rejects as a base, so the
            // whole function threw and every asset came back null.
            const url = new URL(value, location.href);
            // themes.json bakes absolute riftwii.github.io URLs for the preview
            // images and the zips. Since the site moved to riftwii.com, that host
            // only redirects here, so point those at this origin instead (GitHub
            // serves the themes repo's Pages under this same address, so the path
            // is unchanged). Other cross-origin URLs are still refused.
            if (url.hostname === "riftwii.github.io") {
                return location.origin + url.pathname + url.search;
            }
            return url.origin === location.origin ? url.href : null;
        } catch (e) {
            return null;
        }
    }

    function formatSize(bytes) {
        if (!(bytes >= 0)) return "";
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    }

    function licenseLabel(id) {
        const names = { "CC0-1.0": "CC0", "CC-BY-4.0": "CC BY 4.0", "CC-BY-SA-4.0": "CC BY-SA 4.0" };
        return names[id] || id || "";
    }

    function card(theme) {
        const article = el("article", "theme-card");

        const preview = el("div", "theme-preview");
        const previewUrl = theme.preview ? ownUrl(theme.preview) : null;
        if (previewUrl) {
            const img = el("img");
            img.src = previewUrl;
            img.alt = "Preview of " + (theme.name || theme.folder);
            img.loading = "lazy";
            preview.appendChild(img);
        } else {
            preview.appendChild(el("span", "theme-no-preview", "No preview yet"));
        }
        article.appendChild(preview);

        const body = el("div", "theme-card-body");
        body.appendChild(el("h3", null, theme.name || theme.folder));
        if (theme.author) body.appendChild(el("p", "theme-by", "by " + theme.author));

        const tags = el("div", "theme-tags");
        if (theme.license) tags.appendChild(el("span", "theme-tag", licenseLabel(theme.license)));
        if (theme.has_music) tags.appendChild(el("span", "theme-tag", "Music"));
        if (theme.size) tags.appendChild(el("span", "theme-tag", "ZIP " + formatSize(theme.size)));
        body.appendChild(tags);

        const zipUrl = ownUrl(theme.zip);
        if (zipUrl) {
            const download = el("a", "download-button theme-download", "Download");
            download.href = zipUrl;
            download.setAttribute("aria-label", "Download " + (theme.name || theme.folder) + " (ZIP)");
            download.setAttribute("download", "");
            body.appendChild(download);
        }
        if (theme.sha256) {
            // Tucked away: only people checking a download by hand want it.
            const details = el("details", "theme-hash");
            details.appendChild(el("summary", null, "Checksum"));
            details.appendChild(el("p", null, "SHA-256 " + theme.sha256));
            body.appendChild(details);
        }

        article.appendChild(body);
        return article;
    }

    function emptyState() {
        const box = el("div", "theme-empty");
        box.appendChild(el("h3", null, "No themes yet"));
        box.appendChild(el("p", null, "This collection has only just opened. Make the first theme, and it will appear here as soon as it's merged."));
        const make = el("a", "download-button", "Make the first theme");
        make.href = "#make";
        box.appendChild(make);
        return box;
    }

    function render() {
        if (search.disabled) return;
        const query = search.value.trim().toLowerCase();
        const shown = themes.filter((theme) => {
            if (music.checked && !theme.has_music) return false;
            if (!query) return true;
            return ((theme.name || "") + " " + (theme.author || "") + " " + (theme.folder || ""))
                .toLowerCase().includes(query);
        });

        list.textContent = "";
        if (themes.length === 0) {
            count.textContent = "Themes appear here as soon as they're added.";
            list.appendChild(emptyState());
            return;
        }
        count.textContent = (query || music.checked ? shown.length + " of " : "") +
            themes.length + (themes.length === 1 ? " theme" : " themes");
        if (query || music.checked) addClearButton(count, search, () => { music.checked = false; });
        if (shown.length === 0) {
            list.appendChild(el("p", "theme-status", "No theme matches \u201c" + search.value.trim() + "\u201d."));
            return;
        }
        const grid = el("div", "theme-grid");
        shown.forEach((theme) => grid.appendChild(card(theme)));
        list.appendChild(grid);
    }

    function loadThemes() {
        return fetch(themesJsonUrl, { cache: "no-cache" })
            .then((response) => {
                if (!response.ok) throw new Error(response.status);
                return response.json();
            })
            .then((index) => {
                if (!Array.isArray(index.themes)) throw new Error("Invalid list");
                themes = index.themes.slice();
                themes.sort((a, b) =>
                    (a.name || a.folder || "").localeCompare(b.name || b.folder || "")
                );
                music.disabled = false;
                search.hidden = themes.length < 2;
                search.disabled = false;
                render();
            })
            .catch(() => {
                count.textContent = "";
                showListError(list, "The theme list didn't load.", loadThemes);
            });
    }

    music.addEventListener("change", render);
    keepListAnchor(loadThemes(), ["#install", "#make"]);

    search.addEventListener("input", render);
})();


// The Compatibility page: loads regular reports or the release’s RiftPlay tests. The reports
// live in their own repository (RiftWii/compatibility), which GitHub serves
// under this same address, at /compatibility/, so the list is same-origin.
// Every value from the file is put in with textContent or checked URLs,
// never as HTML.
(function () {
    "use strict";

    const list = document.getElementById("compatList");
    const count = document.getElementById("compatCount");
    const search = document.getElementById("compatSearch");
    const statusFilter = document.getElementById("compatStatus");
    const typeFilter = document.getElementById("compatType");
    const consoleFilter = document.getElementById("compatConsole");

    if (!list || !count || !search || !statusFilter || !typeFilter || !consoleFilter) {
        return;
    }

    // The compatibility repository's Pages are served under this same address
    // (riftwii.com/compatibility/), so the file is fetched from this origin. The
    // old riftwii.github.io address only redirects there, and that redirect has no
    // CORS header, so a browser refuses it. The same path also works on a local
    // copy of the site.
    const dataJsonUrl = "/compatibility/data.json";

    let games = [];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    // Only links back to a report are used, so a bad entry can't point
    // the list somewhere else.
    function reportUrl(value) {
        if (typeof value !== "string") return null;
        return value.startsWith("https://github.com/") ? value : null;
    }

    function shortType(platform) {
        if (platform === "Channel / WiiWare / VC") return "Channel";
        return platform || "";
    }

    function pillClass(status) {
        if (status === "Perfect" || status === "Stayed in sync") return "compat-pill compat-pill-perfect";
        if (status === "Playable") return "compat-pill compat-pill-playable";
        if (["Has problems", "Sync issues", "Limited testing"].includes(status)) return "compat-pill compat-pill-problems";
        if (status === "Won't start" || status === "Not supported") return "compat-pill compat-pill-wont-start";
        return "compat-pill";
    }

    const regular = document.getElementById("regularMode");
    const play = document.getElementById("playMode");
    const hardware = ["Wii", "Wii mini", "Wii U (vWii)"];
    const filters = { status: statusFilter, type: typeFilter, setup: consoleFilter };
    let multiplayer = false;
    let request = 0;

    function setup(report) {
        if (multiplayer) {
            return report.tested_on || (report.status === "Not supported" ? "" : "Setup unspecified");
        }
        if (hardware.includes(report.console)) return "Real hardware · " + report.console;
        if (/^Dolphin\b/i.test(report.console)) return "Dolphin";
        return "Setup unspecified";
    }

    function matches(report) {
        if (statusFilter.value !== "all" && report.status !== statusFilter.value) return false;
        const selected = consoleFilter.value;
        if (selected === "Real hardware") return hardware.includes(report.console);
        return selected === "all" || selected === setup(report) || selected === report.console;
    }

    function card(game, reports) {
        const article = el("article", "compat-card");
        article.appendChild(el("h3", null, game.game_name || game.game_id));
        article.appendChild(el("div", "compat-id", [shortType(game.platform), game.game_id].filter(Boolean).join(" · ")));
        for (const report of reports) {
            const row = el("div", "compat-meta");
            row.appendChild(el("span", pillClass(report.status), report.status));
            const environment = setup(report);
            if (environment) row.appendChild(el("span", "compat-setup", environment));
            if (report.version) row.appendChild(el("span", "compat-version", "RiftWii " + report.version));
            const url = reportUrl(report.url);
            if (url) {
                const link = el("a", null, "Read report");
                link.href = url;
                row.appendChild(link);
            }
            article.appendChild(row);
        }
        if (game.note) article.appendChild(el("p", "compat-note", game.note));
        return article;
    }

    function render() {
        const query = search.value.trim();
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        regular.href = "#list" + (query ? "?" + params : "");
        play.href = "#riftplay" + (query ? "?" + params : "");
        for (const [key, filter] of Object.entries(filters)) {
            if (filter.value !== "all") params.set(key, filter.value);
        }
        const grid = el("div", "compat-grid");
        for (const game of games) {
            if (typeFilter.value !== "all" && game.platform !== typeFilter.value) continue;
            const name = [game.game_name, game.game_id].join(" ").toLowerCase();
            if (!name.includes(query.toLowerCase())) continue;
            // Match both filters on one report. A Wii rating cannot stand in for a Dolphin result.
            const reports = (multiplayer ? [game] : game.reports).filter(matches);
            if (reports.length) grid.appendChild(card(game, reports));
        }
        const total = grid.childElementCount;
        const label = multiplayer ? " RiftPlay " : " regular game ";
        count.textContent = (params.size ? total + " of " : "") + games.length + label +
            (games.length === 1 ? "entry" : "entries");
        if (!params.size && !multiplayer) {
            const reports = games.flatMap(game => game.reports);
            const real = reports.filter(report => hardware.includes(report.console)).length;
            const dolphin = reports.filter(report => setup(report) === "Dolphin").length;
            count.textContent += " · Real hardware (" + real + ") · Dolphin (" + dolphin + ")";
        }
        if (params.size) addClearButton(count, search, () => {
            for (const filter of Object.values(filters)) filter.value = "all";
        });
        const message = multiplayer ? "No matching RiftPlay test. An unlisted game may still work."
            : "No matching regular play report. A missing result doesn’t mean the game failed.";
        list.replaceChildren(total ? grid : el("p", "compat-note", message));
        return params;
    }

    function update() {
        if (search.disabled) return;
        const params = render();
        const hash = multiplayer ? "#riftplay" : "#list";
        history.replaceState(null, "", hash + (params.size ? "?" + params : ""));
    }

    function options(select, labels) {
        select.replaceChildren(new Option("All", "all"), ...labels.map(label => new Option(label, label)));
    }

    async function loadGames() {
        const hash = location.hash.slice(1);
        const [mode, query] = hash.split("?");
        const current = ++request;
        multiplayer = mode === "riftplay";
        const params = new URLSearchParams(mode.startsWith("q=") ? hash : query);
        document.getElementById("regularInfo").hidden = multiplayer;
        document.getElementById("playInfo").hidden = !multiplayer;
        (multiplayer ? regular : play).removeAttribute("aria-current");
        (multiplayer ? play : regular).setAttribute("aria-current", "page");
        search.placeholder = multiplayer ? "Search by game name" : "Search by name or game ID";
        search.value = params.get("q") || "";
        options(statusFilter, multiplayer
            ? ["Stayed in sync", "Limited testing", "Sync issues", "Unconfirmed", "Not supported"]
            : ["Perfect", "Playable", "Has problems", "Won't start"]);
        options(consoleFilter, multiplayer
            ? ["Hardware included", "Dolphin only", "Setup unspecified"]
            : ["Real hardware", ...hardware, "Dolphin"]);
        options(typeFilter, multiplayer ? ["Wii", "GameCube"] : ["Wii", "GameCube", "Channel / WiiWare / VC"]);
        for (const [key, filter] of Object.entries(filters)) {
            filter.value = params.get(key) || "all";
            if (!filter.value) filter.value = "all";
        }
        const controls = [search, ...Object.values(filters)];
        for (const control of controls) control.disabled = true;
        count.textContent = "Loading results…";
        list.replaceChildren();
        if (mode === "list" || multiplayer) document.getElementById("list").scrollIntoView();
        try {
            const response = await fetch(multiplayer ? "riftplay.json" : dataJsonUrl, { cache: "no-cache" });
            if (!response.ok) throw new Error(response.status);
            const data = await response.json();
            if (current !== request) return;
            games = multiplayer ? data.games : data;
            if (!Array.isArray(games)) throw new Error("Invalid list");
            games.sort((a, b) => (a.game_name || "").localeCompare(b.game_name || ""));
            render();
            for (const control of controls) control.disabled = false;
        } catch {
            if (current !== request) return;
            count.textContent = "";
            showListError(list, "The compatibility list didn’t load.", loadGames);
        }
    }

    search.addEventListener("input", update);
    for (const filter of Object.values(filters)) filter.addEventListener("change", update);
    window.addEventListener("hashchange", () => {
        if (!location.hash || /^#(list|riftplay)(\?|$)|^#q=/.test(location.hash)) loadGames();
    });
    keepListAnchor(loadGames(), ["#report"]);
})();


// The Apps page: fills the app list from apps.json. The list is published by
// the RiftWii/apps repository, which GitHub serves under this same address, at
// /apps/, and is the same list the Rift Store inside RiftWii installs from.
// Every value from the file goes in with textContent or a checked URL, never
// as HTML. #<id> in the address opens that app's page.
(function () {
    "use strict";

    const listEl = document.getElementById("appsList");
    const detailEl = document.getElementById("appsDetail");
    const listView = document.getElementById("appsListView");
    const countEl = document.getElementById("appsCount");
    const browser = document.getElementById("appsBrowser");
    const searchEl = document.getElementById("appsSearch");
    const tabsEl = document.getElementById("appsTabs");
    const platformEl = document.getElementById("appsPlatform");
    const controlsEl = document.getElementById("appsControls");
    const sortEl = document.getElementById("appsSort");

    if (!listEl || !detailEl || !listView || !countEl || !searchEl) {
        return;
    }

    // Fetched from this origin, like the themes and compatibility lists: the
    // old riftwii.github.io address only redirects here without a CORS header.
    const appsJsonUrl = "/apps/apps.json";
    const pageAnchors = ["top", "apps", "install"];

    const CATEGORIES = {
        games: "Games", emulators: "Emulators", system: "System tools", toys: "Toys",
        gametools: "Game tools", creative: "Creative", wiimenu: "Wii Menu",
        controllers: "Controllers", online: "Online", loaders: "Loaders",
        media: "Media", internet: "Internet"
    };
    const PLATFORMS = { wii: "Wii", vwii: "Wii U vWii", mini: "Wii mini" };
    const CONTROLLERS = {
        wiimote: "Wii Remote", nunchuk: "Nunchuk", classic: "Classic Controller",
        gamecube: "GameCube pad", keyboard: "Keyboard"
    };

    let apps = [];
    let category = "all";
    let loadedOk = false;
    let lastCard = null;

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text != null) node.textContent = text;
        return node;
    }

    function label(map, key) {
        if (map[key]) return map[key];
        const s = String(key || "");
        return s.charAt(0).toUpperCase() + s.slice(1);
    }

    // Icons are on riftwii.github.io (a redirect to this site): use this origin.
    function ownUrl(value) {
        try {
            const url = new URL(value, location.href);
            if (url.hostname === "riftwii.github.io") {
                return location.origin + url.pathname + url.search;
            }
            return url.origin === location.origin ? url.href : null;
        } catch (e) {
            return null;
        }
    }

    // Author pages and downloads are on other sites: only https links are used.
    function httpsUrl(value) {
        try {
            const url = new URL(value);
            return url.protocol === "https:" ? url.href : null;
        } catch (e) {
            return null;
        }
    }

    function formatSize(bytes) {
        if (!Number.isFinite(bytes) || bytes <= 0) return "";
        if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
        return (bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0) + " MB";
    }

    function formatDate(value) {
        const d = new Date(value + "T00:00:00");
        if (Number.isNaN(d.getTime())) return value ? String(value) : "";
        return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    }

    function icon(app, big) {
        const box = el("span", "app-icon" + (big ? " app-icon-big" : ""));
        box.setAttribute("aria-hidden", "true");
        const url = app.icon ? ownUrl(app.icon) : null;
        const letter = el("span", "app-icon-letter", (app.name || "?").trim().charAt(0).toUpperCase());
        box.appendChild(letter);
        if (url) {
            const img = document.createElement("img");
            img.alt = "";
            img.loading = big ? "eager" : "lazy";
            img.decoding = "async";
            img.addEventListener("load", () => letter.remove());
            img.addEventListener("error", () => img.remove());
            img.src = url;
            box.appendChild(img);
        }
        return box;
    }

    function badges(app) {
        const row = el("div", "app-badges");
        (app.platforms || []).forEach((p) => row.appendChild(el("span", "app-badge", label(PLATFORMS, p))));
        return row;
    }

    function controllerRow(app) {
        const row = el("div", "app-controllers");
        (app.controllers || []).forEach((c) => row.appendChild(el("span", "app-chip", label(CONTROLLERS, c))));
        return row;
    }

    function card(app) {
        const a = el("a", "app-card");
        a.href = "#" + encodeURIComponent(app.id);
        // Offscreen cards skip layout, so their children may not supply a link name.
        a.setAttribute("aria-label", app.name + " by " + (app.author || "unknown"));
        a.appendChild(icon(app, false));
        const body = el("span", "app-card-body");
        body.appendChild(el("span", "app-name", app.name));
        body.appendChild(el("span", "app-by", "by " + (app.author || "unknown")));
        body.appendChild(el("span", "app-desc", app.description || ""));
        body.appendChild(badges(app));
        a.appendChild(body);
        return a;
    }

    function matches(app, q) {
        if (category !== "all" && app.category !== category) return false;
        if (platformEl.value !== "all" && !(app.platforms || []).includes(platformEl.value)) return false;
        if (controlsEl.value !== "all" && !(app.controllers || []).includes(controlsEl.value)) return false;
        if (!q) return true;
        return [app.name, app.author, app.description, app.id]
            .some((v) => String(v || "").toLowerCase().includes(q));
    }

    function renderTabs() {
        tabsEl.textContent = "";
        const counts = {};
        apps.forEach((a) => { counts[a.category] = (counts[a.category] || 0) + 1; });
        const keys = Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
        [["all", "All", apps.length]].concat(keys.map((k) => [k, label(CATEGORIES, k), counts[k]]))
            .forEach(([key, name, n]) => {
                const b = el("button", "apps-tab", name + " ");
                b.type = "button";
                b.appendChild(el("span", "apps-tab-n", String(n)));
                b.setAttribute("aria-pressed", String(key === category));
                b.addEventListener("click", () => {
                    category = key;
                    for (const tab of tabsEl.children) {
                        tab.setAttribute("aria-pressed", String(tab === b));
                    }
                    renderList();
                });
                tabsEl.appendChild(b);
            });
    }

    function renderList() {
        const q = searchEl.value.trim().toLowerCase();
        const found = apps.filter((a) => matches(a, q));
        found.sort(sortEl.value === "new"
            ? (a, b) => String(b.released || "").localeCompare(String(a.released || "")) || a.name.localeCompare(b.name)
            : (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

        listEl.textContent = "";
        countEl.textContent = found.length === apps.length
            ? apps.length + (apps.length === 1 ? " app" : " apps")
            : found.length + " of " + apps.length + " apps";

        if (searchEl.value || category !== "all" || platformEl.value !== "all" || controlsEl.value !== "all") {
            addClearButton(countEl, searchEl, () => {
                category = "all";
                platformEl.value = "all";
                controlsEl.value = "all";
                renderTabs();
            });
        }

        if (!found.length) {
            const empty = el("p", "compat-empty", "No app matches that. Try a different search or clear a filter.");
            listEl.appendChild(empty);
            return;
        }
        const grid = el("div", "app-grid");
        found.forEach((a) => grid.appendChild(card(a)));
        listEl.appendChild(grid);
    }

    function fact(name, value) {
        const wrap = el("div", "app-fact");
        wrap.appendChild(el("dt", null, name));
        const dd = el("dd");
        if (value instanceof Node) dd.appendChild(value); else dd.textContent = value;
        wrap.appendChild(dd);
        return wrap;
    }

    function renderDetail(id) {
        detailEl.textContent = "";
        const back = el("a", "app-back", "‹ All apps");
        back.href = "#apps";
        back.addEventListener("click", () => { lastCard = null; });
        detailEl.appendChild(back);

        const app = apps.find((a) => a.id === id);
        if (!app) {
            detailEl.appendChild(el("h2", null, "App not found"));
            detailEl.appendChild(el("p", null, "There is no app called “" + id + "” in the list. It may have been renamed or removed."));
            return;
        }

        const head = el("div", "app-head");
        head.appendChild(icon(app, true));
        const titles = el("div", "app-head-text");
        titles.appendChild(el("span", "box-kicker", label(CATEGORIES, app.category).toUpperCase()));
        titles.appendChild(el("h2", null, app.name));
        titles.appendChild(el("p", "app-by", "by " + (app.author || "unknown")));
        head.appendChild(titles);
        detailEl.appendChild(head);

        detailEl.appendChild(badges(app));
        detailEl.appendChild(el("p", "app-long", app.description || ""));

        const dl = app.download || {};
        const facts = el("dl", "app-facts");
        if (app.version) facts.appendChild(fact("Version", app.version));
        if (app.released) facts.appendChild(fact("Released", formatDate(app.released)));
        const size = formatSize(dl.size);
        if (size) {
            const unpacked = formatSize(dl.unpacked_size);
            facts.appendChild(fact("Download size", size + (unpacked ? " (" + unpacked + " unpacked)" : "")));
        }
        if (dl.format) facts.appendChild(fact("File type", String(dl.format).toUpperCase()));
        if (app.license) facts.appendChild(fact("License", app.license));
        if ((app.controllers || []).length) facts.appendChild(fact("Controllers", controllerRow(app)));
        detailEl.appendChild(facts);

        const actions = el("div", "themes-actions");
        const dlUrl = httpsUrl(dl.url);
        if (dlUrl) {
            const a = el("a", "download-button", "Download");
            a.href = dlUrl;
            a.rel = "noopener noreferrer";
            actions.appendChild(a);
        }
        const pageUrl = httpsUrl(app.page);
        if (pageUrl) {
            const a = el("a", "download-button", "Author's page");
            a.href = pageUrl;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            actions.appendChild(a);
        }
        detailEl.appendChild(actions);
        if (dlUrl) {
            const tip = dl.format === "dol"
                ? "Create a folder for this app under sd:/apps/ and save the download inside it as boot.dol."
                : "Extract the archive using the author’s instructions. Keep the app’s folder structure intact.";
            detailEl.appendChild(el("p", "themes-note", tip));
        }

        if (dl.sha256) {
            const hash = el("div", "app-hash");
            hash.appendChild(el("span", "app-hash-label", "SHA-256"));
            hash.appendChild(el("code", null, dl.sha256));
            detailEl.appendChild(hash);
        }

        const tip = el("p", "app-install-tip");
        tip.appendChild(document.createTextNode("Play it on your Wii: open RiftWii and go to "));
        tip.appendChild(el("strong", null, "Settings > Online > Rift Store"));
        tip.appendChild(document.createTextNode(" to install " + app.name + " without a computer."));
        detailEl.appendChild(tip);
    }

    function route() {
        if (!loadedOk) return;
        let id = "";
        try {
            id = decodeURIComponent(location.hash.slice(1));
        } catch (e) {
            id = "";
        }
        if (id && !pageAnchors.includes(id)) {
            lastCard = document.activeElement.closest(".app-card");
            document.title = (apps.find((a) => a.id === id) || { name: "App" }).name + " - RiftWii";
            renderDetail(id);
            listView.hidden = true;
            detailEl.hidden = false;
            // Use the section's scroll margin so the phone menu clears the back link.
            document.getElementById("apps").scrollIntoView({ behavior: "instant" });
            if (lastCard) detailEl.querySelector(".app-back").focus({ preventScroll: true });
        } else {
            document.title = "Apps - RiftWii";
            detailEl.hidden = true;
            listView.hidden = false;
            if (!id || id === "apps") lastCard?.focus({ preventScroll: true });
            lastCard = null;
        }
    }

    function failed() {
        countEl.textContent = "";
        showListError(listEl, "The app list didn't load.", load);
        // An app link still opens something sensible if the list is down.
        loadedOk = false;
    }

    async function load() {
        try {
            const response = await fetch(appsJsonUrl, { cache: "no-cache" });
            if (!response.ok) throw new Error("HTTP " + response.status);
            const data = await response.json();
            if (!data || !Array.isArray(data.apps)) throw new Error("bad list");
            apps = data.apps.filter((a) => a && typeof a.id === "string" && typeof a.name === "string");
            if (!apps.length) throw new Error("empty list");
        } catch (e) {
            failed();
            return;
        }
        loadedOk = true;

        const seen = new Set();
        apps.forEach((a) => (a.controllers || []).forEach((c) => seen.add(c)));
        Object.keys(CONTROLLERS).concat([...seen].filter((c) => !CONTROLLERS[c])).forEach((c) => {
            if (!seen.has(c)) return;
            const o = el("option", null, label(CONTROLLERS, c));
            o.value = c;
            controlsEl.appendChild(o);
        });

        browser.hidden = false;
        renderTabs();
        renderList();
        route();
    }

    searchEl.addEventListener("input", renderList);
    platformEl.addEventListener("change", renderList);
    controlsEl.addEventListener("change", renderList);
    sortEl.addEventListener("change", renderList);
    window.addEventListener("hashchange", route);
    keepListAnchor(load(), ["#install"]);
})();

// The side bar stops at the footer (above 900px wide). The bar is fixed and
// centred in the window, so at the bottom of a page it sat on top of the
// footer. While the footer is coming into view the bar is moved up with the page
// so its bottom edge stays a small gap above the footer's top edge, like a
// sticky sidebar at the end of a page. Limit its height before shifting it
// so the first links stay reachable even in a short window.
(function () {
    "use strict";

    const bar = document.getElementById("tbar");
    const footer = document.querySelector(".site-footer");
    const desktop = window.matchMedia("(min-width: 901px)");

    if (!bar || !footer) {
        return;
    }

    const GAP = 14;

    function fit() {
        if (!desktop.matches || document.body.classList.contains("tbar-collapsed")) {
            bar.style.removeProperty("--tbar-shift");
            bar.style.removeProperty("--tbar-limit");
            return;
        }

        const viewport = window.innerHeight;
        const limit = footer.getBoundingClientRect().top - GAP;
        if (limit < viewport - 12) {
            bar.style.setProperty("--tbar-limit", (limit - 12) + "px");
        } else {
            bar.style.removeProperty("--tbar-limit");
        }
        const naturalBottom = (viewport + bar.offsetHeight) / 2;
        const shift = Math.min(0, limit - naturalBottom);

        if (shift < 0) {
            bar.style.setProperty("--tbar-shift", shift + "px");
        } else {
            bar.style.removeProperty("--tbar-shift");
        }
    }

    window.addEventListener("scroll", fit, { passive: true });
    window.addEventListener("resize", fit);
    window.addEventListener("load", fit);
    tbarToggle?.addEventListener("click", fit);
    desktop.addEventListener("change", fit);
    // The footer also moves when the page above it changes height (a long list
    // drawing its rows) without any scrolling.
    if ("ResizeObserver" in window) {
        new ResizeObserver(fit).observe(document.body);
    }
    fit();
})();
