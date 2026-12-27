// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later
if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
}

// A link from another page (the Themes page's "Features", say) arrives as
// index.html#features. The page always starts at the top for its intro, so
// the section is remembered here and scrolled to once the intro is over.
// A search shared with it (#list?q=..., the Compatibility page) isn't part of
// the section's name.
const requestedSectionId = decodeURIComponent(window.location.hash.slice(1).split("?")[0]);
// The Compatibility page reads its shared search from the raw hash as it arrived.
const requestedHash = window.location.hash;

if (window.location.hash) {
    history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
    );
}

window.scrollTo(0, 0);

window.addEventListener("pageshow", (event) => {
    // A page restored from the back/forward cache stays as it was, already
    // loaded. A fresh load starts at the top for its intro, but not once the
    // intro is over: a skipped intro has already scrolled to its #section.
    if (!event.persisted && !introFinished) {
        window.scrollTo(0, 0);
    }
});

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

    riftwii.textContent = "";

    function makeLetter(letter, index, groupClass) {
        const letterWrapper = document.createElement("span");
        letterWrapper.classList.add("rift-letter", groupClass);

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
    riftImg.alt = "Rift divider";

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

        requestAnimationFrame(animateOrbit);
    }

    requestAnimationFrame(animateOrbit);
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

function setNavOpen(open, { returnFocus = false } = {}) {
    document.body.classList.toggle("nav-open", open);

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
        if (!event.matches) {
            setNavOpen(false);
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
    link.addEventListener("click", (event) => {
        setNavOpen(false);

        const sectionId = link.dataset.section;
        const section = document.getElementById(sectionId);

        if (!section) {
            return;
        }

        event.preventDefault();
        setActiveSection(sectionId);

        section.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
});

function updateScrollSpy() {
    if (!sections.length) {
        return;
    }

    if (!document.body.classList.contains("loaded")) {
        setActiveSection("home");
        return;
    }

    const targetY = window.innerHeight * 0.34;
    let closestSection = "home";
    let closestDistance = Infinity;

    sections.forEach((section) => {
        let targetBox;

        if (section.id === "home") {
            targetBox = section.querySelector(".hero-intro");
        } else {
            targetBox = section.querySelector(".content-box");
        }

        if (!targetBox) {
            targetBox = section;
        }

        const rect = targetBox.getBoundingClientRect();
        const boxCenter = rect.top + rect.height / 2;
        const distance = Math.abs(boxCenter - targetY);

        if (distance < closestDistance) {
            closestDistance = distance;
            closestSection = section.id;
        }
    });

    setActiveSection(closestSection);
}

window.addEventListener("scroll", updateScrollSpy, {
    passive: true
});

window.addEventListener("resize", updateScrollSpy);

window.scrollTo(0, 0);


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
    const response = await fetch("tutorials.json?v=20261016-6", {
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

function renderTutorials({ animate = true } = {}) {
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
            replaceItems();

            const newHeight = tutorialList.scrollHeight;

            requestAnimationFrame(() => {
                tutorialList.style.maxHeight = `${newHeight}px`;
            });

            setTimeout(() => {
                tutorialList.style.maxHeight = "none";
            }, 540);
        }, 230);
    }

    if (tutorialToggle) {
        const collapsedCount = getCollapsedTutorials(tutorialFiles).length;

        tutorialToggle.hidden =
            searching || tutorialFiles.length <= collapsedCount;

        if (!tutorialToggle.hidden) {
            tutorialToggle.textContent = tutorialExpanded
                ? "Hide ▲"
                : "Show All Tutorials ▼";
        }
    }

    if (tutorialSortWrap) {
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
    tutorialSortButton.setAttribute("aria-expanded", "false");
}

if (tutorialSearch) {
    tutorialSearch.addEventListener("input", () => {
        renderTutorials({ animate: true });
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

if (tutorialSortButton && tutorialSortWrap) {
    tutorialSortButton.addEventListener("click", () => {
        if (!tutorialExpanded) {
            return;
        }

        const isOpen = tutorialSortWrap.classList.toggle("open");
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

scanTutorials();



// The Features and Credits grids animate their height by pinning it to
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

let featureSections = [];
let featuresExpanded = false;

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

function makeFeatureGroup(section) {
    const group = document.createElement("section");
    group.className = "feature-group";

    const heading = document.createElement("h3");
    heading.textContent = section.title;

    const list = document.createElement("ul");

    section.items.forEach((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        list.appendChild(item);
    });

    group.appendChild(heading);
    group.appendChild(list);

    return group;
}

function drawFeatureGroups(sections, animateIn) {
    featuresGrid.innerHTML = "";

    sections.forEach((section, index) => {
        const group = makeFeatureGroup(section);

        if (animateIn) {
            group.classList.add("feature-fade-in");
        }

        featuresGrid.appendChild(group);

        if (animateIn) {
            requestAnimationFrame(() => {
                setTimeout(() => {
                    group.classList.remove("feature-fade-in");
                }, index * 45);
            });
        }
    });
}

function renderFeatures(animate = true) {
    if (!featuresGrid) {
        return;
    }

    const visibleSections = featuresExpanded
        ? featureSections
        : featureSections.slice(0, 2);

    if (prefersReducedMotion()) {
        animate = false;
    }

    if (!animate) {
        drawFeatureGroups(visibleSections, false);
        featuresGrid.style.height = "auto";
    } else {
        const oldHeight =
            featuresGrid.getBoundingClientRect().height;

        featuresGrid.style.height =
            `${oldHeight}px`;

        [...featuresGrid.children].forEach(
            (group, index) => {
                group.classList.add("feature-fade-out");
                group.style.transitionDelay =
                    `${index * 18}ms`;
            }
        );

        setTimeout(() => {
            drawFeatureGroups(visibleSections, true);

            const newHeight =
                naturalHeight(featuresGrid, oldHeight);

            requestAnimationFrame(() => {
                featuresGrid.style.height =
                    `${newHeight}px`;
            });

            setTimeout(() => {
                featuresGrid.style.height = "auto";
            }, 560);
        }, 220);
    }

    if (featuresToggle) {
        featuresToggle.hidden =
            featureSections.length <= 2;

        featuresToggle.textContent =
            featuresExpanded
                ? "Show less ▲"
                : `Show more ▼`;
    }
}

async function loadFeaturesMarkdown() {
    if (!featuresGrid) {
        return;
    }

    try {
        const response = await fetch(
            "features.md",
            {
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error(
                "features.md could not be loaded"
            );
        }

        const markdown =
            await response.text();

        featureSections =
            parseFeaturesMarkdown(markdown);

        if (!featureSections.length) {
            throw new Error(
                "No feature sections found"
            );
        }

        renderFeatures(false);
    } catch (error) {
        featuresGrid.innerHTML =
            '<div class="features-status">' +
            'Could not load features.md.' +
            '</div>';

        if (featuresToggle) {
            featuresToggle.hidden = true;
        }
    }
}

if (featuresToggle) {
    featuresToggle.addEventListener(
        "click",
        () => {
            featuresExpanded =
                !featuresExpanded;

            renderFeatures(true);
        }
    );
}

loadFeaturesMarkdown();

// The title intro lasts about a second and a half. Any tap, key press, click
// or scroll attempt skips the rest of it, and it is skipped altogether when
// the device asks for reduced motion, so nobody waits to start reading.
const INTRO_MS = 1500;
let introFinished = false;

function finishIntro() {
    if (introFinished) {
        return;
    }

    introFinished = true;
    document.body.classList.add("loaded");
    document.body.classList.remove("page-locked");
    startBoxReveals();
    updateScrollSpy();

    const requestedSection = requestedSectionId
        ? document.getElementById(requestedSectionId)
        : null;

    if (requestedSection) {
        requestedSection.scrollIntoView({ behavior: "instant", block: "start" });
    }
}

// A page that is already "loaded" in its HTML (the Themes page) has no title
// intro to wait for.
const introTimer = setTimeout(
    finishIntro,
    reducedMotionQuery.matches || document.body.classList.contains("loaded") ? 0 : INTRO_MS
);

["pointerdown", "keydown", "wheel", "touchstart"].forEach((eventName) => {
    window.addEventListener(
        eventName,
        () => {
            clearTimeout(introTimer);
            finishIntro();
        },
        { once: true, passive: true }
    );
});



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

                    mc: false
                };


                return;
            }


            if (!current) {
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
                "credits.md",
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


        creditors =
            parseCreditsMarkdown(
                markdown
            );


        if (
            !creditors.length
        ) {
            throw new Error(
                "No credits found"
            );
        }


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


loadCreditsMarkdown();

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
        reduced ? "true" : "false"
    );
}

function setReducedMotion(enabled) {
    document.body.classList.toggle(
        "reduced-motion",
        enabled
    );

    updateMotionToggle();
}

// Start with animations off when the device asks for less motion; the button
// in the menu can still turn them on.
document.body.classList.toggle("reduced-motion", reducedMotionQuery.matches);
updateMotionToggle();

if (motionToggle) {
    motionToggle.addEventListener("click", () => {
        const reduced =
            document.body.classList.contains("reduced-motion");

        setReducedMotion(!reduced);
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
        if (theme.size) tags.appendChild(el("span", "theme-tag", formatSize(theme.size)));
        body.appendChild(tags);

        const zipUrl = ownUrl(theme.zip);
        if (zipUrl) {
            const download = el("a", "download-button theme-download", "Download");
            download.href = zipUrl;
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
        count.textContent = (query ? shown.length + " of " : "") +
            themes.length + (themes.length === 1 ? " theme" : " themes");
        if (query) addClearButton(count, search);
        if (shown.length === 0) {
            list.appendChild(el("p", "theme-status", "No theme matches \u201c" + search.value.trim() + "\u201d."));
            return;
        }
        const grid = el("div", "theme-grid");
        shown.forEach((theme) => grid.appendChild(card(theme)));
        list.appendChild(grid);
    }

    function loadThemes() {
        fetch(themesJsonUrl, { cache: "no-cache" })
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
                search.hidden = themes.length < 2;
                search.disabled = false;
                render();
            })
            .catch(() => {
                count.textContent = "";
                showListError(list, "The theme list didn't load.", loadThemes);
            });
    }

    loadThemes();

    search.addEventListener("input", render);
})();


// The Compatibility page: fills the game list from data.json. The reports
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
        if (status === "Perfect") return "compat-pill compat-pill-perfect";
        if (status === "Playable") return "compat-pill compat-pill-playable";
        if (status === "Has problems") return "compat-pill compat-pill-problems";
        if (status === "Won't start") return "compat-pill compat-pill-wont-start";
        return "compat-pill";
    }

    function reportsText(game) {
        const consoleCount = typeof game.console_count === "number" ? game.console_count : 0;
        const dolphinCount = typeof game.dolphin_count === "number" ? game.dolphin_count : 0;
        if (consoleCount > 0 && dolphinCount > 0) {
            return consoleCount + (consoleCount === 1 ? " report" : " reports") + " + " + dolphinCount + " Dolphin";
        }
        if (consoleCount > 0) {
            return consoleCount + (consoleCount === 1 ? " report" : " reports");
        }
        if (dolphinCount > 0) {
            return dolphinCount + " Dolphin";
        }
        return "No reports yet";
    }

    // A search can be shared with #q=..., next to the #list anchor.
    function getQueryFromHash(hash = location.hash || "") {
        const at = hash.indexOf("q=");
        if (at === -1) return "";
        let raw = hash.slice(at + 2);
        const amp = raw.indexOf("&");
        if (amp !== -1) raw = raw.slice(0, amp);
        try {
            return decodeURIComponent(raw.replace(/\+/g, " "));
        } catch (e) {
            return "";
        }
    }

    // Keep the #list anchor working: a search next to it stays as
    // #list?q=..., otherwise it stays as #q=....
    function writeQueryToHash(query, hasList = (location.hash || "").startsWith("#list")) {
        if (!query) {
            // Leave a plain #list anchor alone; only clear a #q= hash.
            if ((location.hash || "").includes("q=")) {
                history.replaceState(null, "", hasList ? "#list" : location.pathname + location.search);
            }
            return;
        }
        const next = hasList ? "#list?q=" + encodeURIComponent(query) : "#q=" + encodeURIComponent(query);
        if (location.hash !== next) history.replaceState(null, "", next);
    }

    function card(game) {
        const article = el("article", "compat-card");

        article.appendChild(el("h3", null, game.game_name || game.game_id || "Unknown game"));
        if (game.game_id) article.appendChild(el("p", "compat-id", game.game_id));

        const meta = el("div", "compat-meta");
        const type = shortType(game.platform);
        if (type) meta.appendChild(el("span", "compat-type", type));
        if (game.status) meta.appendChild(el("span", pillClass(game.status), game.status));
        if (game.dolphin_only) meta.appendChild(el("span", "compat-dolphin-only", "Dolphin only"));
        article.appendChild(meta);

        article.appendChild(el("p", "compat-reports", reportsText(game)));
        if (game.newest_version) {
            article.appendChild(el("p", "compat-version", "Newest version " + game.newest_version));
        }

        const reports = Array.isArray(game.reports) ? game.reports : [];
        if (reports.length > 0) {
            const details = el("details", "compat-details");
            details.appendChild(el("summary", null, "Reports"));
            const items = el("ul", "compat-report-list");
            reports.forEach((report) => {
                const parts = [];
                if (report.status) parts.push(report.status);
                if (report.version) parts.push(report.version);
                if (report.console) parts.push(report.console);
                const label = parts.join(" \u00b7 ") || "Report";
                const item = el("li");
                const link = reportUrl(report.url);
                if (link) {
                    const anchor = el("a", null, label);
                    anchor.href = link;
                    anchor.target = "_blank";
                    anchor.rel = "noopener noreferrer";
                    item.appendChild(anchor);
                } else {
                    item.appendChild(el("span", null, label));
                }
                items.appendChild(item);
            });
            details.appendChild(items);
            article.appendChild(details);
        }

        return article;
    }

    function emptyState() {
        const box = el("div", "compat-empty");
        box.appendChild(el("h3", null, "No reports yet."));
        box.appendChild(el("p", null, "Be the first to report a game in RiftWii."));
        const report = el("a", "download-button", "Report a game");
        report.href = "https://github.com/RiftWii/compatibility/issues/new?template=report.yml";
        report.target = "_blank";
        report.rel = "noopener noreferrer";
        box.appendChild(report);
        return box;
    }

    function render() {
        if (search.disabled) return;
        const query = search.value.trim().toLowerCase();
        const statusValue = statusFilter.value;
        const typeValue = typeFilter.value;
        const consoleValue = consoleFilter.value;

        const shown = games.filter((game) => {
            if (query) {
                const hay = ((game.game_name || "") + " " + (game.game_id || "")).toLowerCase();
                if (!hay.includes(query)) return false;
            }
            if (statusValue === "dolphin-only") {
                if (!game.dolphin_only) return false;
            } else if (statusValue !== "all") {
                if (game.status !== statusValue) return false;
            }
            if (typeValue !== "all" && game.platform !== typeValue) return false;
            if (consoleValue !== "all") {
                const consoles = Array.isArray(game.consoles) ? game.consoles : [];
                if (!consoles.includes(consoleValue)) return false;
            }
            return true;
        });

        list.textContent = "";
        if (games.length === 0) {
            count.textContent = "No games have been reported yet.";
            list.appendChild(emptyState());
            return;
        }
        const filters = [statusFilter, typeFilter, consoleFilter];
        count.textContent = "Showing " + shown.length + " of " + games.length +
            (games.length === 1 ? " game" : " games");
        if (query || filters.some((filter) => filter.value !== "all")) {
            addClearButton(count, search, () => {
                filters.forEach((filter) => { filter.value = "all"; });
            });
        }
        if (!shown.length) {
            list.appendChild(el("p", "compat-status", "No games match these filters."));
            return;
        }
        const grid = el("div", "compat-grid");
        shown.forEach((game) => grid.appendChild(card(game)));
        list.appendChild(grid);
    }

    try {
        const initial = getQueryFromHash(location.hash || requestedHash);
        if (initial) {
            search.value = initial;
            writeQueryToHash(initial, requestedHash.startsWith("#list"));
        }
    } catch (e) {
        // Keep the empty search box when the hash can't be read.
    }

    function loadGames() {
        fetch(dataJsonUrl, { cache: "no-cache" })
            .then((response) => {
                if (!response.ok) throw new Error(response.status);
                return response.json();
            })
            .then((data) => {
                if (!Array.isArray(data)) throw new Error("Invalid list");
                games = data.slice();
                games.sort((a, b) =>
                    (a.game_name || "").localeCompare(b.game_name || "")
                );
                search.hidden = games.length < 2 && !search.value;
                for (const control of [search, statusFilter, typeFilter, consoleFilter]) {
                    control.disabled = false;
                }
                render();
                if ((location.hash || requestedHash).startsWith("#list")) {
                    const target = document.getElementById("list");
                    if (target) target.scrollIntoView();
                }
            })
            .catch(() => {
                count.textContent = "";
                showListError(list, "The compatibility list didn't load.", loadGames);
            });
    }

    loadGames();

    search.addEventListener("input", () => {
        writeQueryToHash(search.value.trim());
        render();
    });
    statusFilter.addEventListener("change", render);
    typeFilter.addEventListener("change", render);
    consoleFilter.addEventListener("change", render);
    window.addEventListener("hashchange", () => {
        if (!(location.hash || "").includes("q=")) return;
        const fromHash = getQueryFromHash();
        if (fromHash !== search.value) {
            search.value = fromHash;
            render();
        }
    });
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
                    renderTabs();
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

    let first = true;
    function route() {
        if (!loadedOk) return;
        const fromLoad = first;
        first = false;
        let id = "";
        try {
            id = decodeURIComponent((location.hash || (fromLoad ? requestedHash : "")).slice(1));
        } catch (e) {
            id = "";
        }
        if (id && !pageAnchors.includes(id)) {
            document.title = (apps.find((a) => a.id === id) || { name: "App" }).name + " - RiftWii";
            renderDetail(id);
            listView.hidden = true;
            detailEl.hidden = false;
            // The page reads the hash at load, then clears it; put the app's link back
            // in the address so it can be copied and shared.
            if (!location.hash) history.replaceState(null, "", location.pathname + location.search + "#" + encodeURIComponent(id));
            // "instant": the page's smooth scrolling would otherwise still be moving
            // (and can stop short) when the app page is already showing.
            window.scrollTo({
                top: Math.max(0, document.getElementById("appsBox").getBoundingClientRect().top + window.scrollY - 24),
                behavior: "instant"
            });
        } else {
            document.title = "Apps - RiftWii";
            detailEl.hidden = true;
            listView.hidden = false;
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
    load();
})();

// The side bar stops at the footer (above 900px wide). The bar is fixed and
// centred in the window, so at the bottom of a page it sat on top of the
// footer. While the footer is coming into view the bar is moved up with the page
// so its bottom edge stays a small gap above the footer's top edge, like a
// sticky sidebar at the end of a page; it keeps its size, and returns to its
// normal fixed place when the page scrolls back up. It only sets one CSS
// variable on the bar, --tbar-shift (its upward offset), and clears it when the
// footer is out of the way. It runs from the scroll event, which the browser
// already fires once per frame, so the bar never lags behind the page.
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
            return;
        }

        // The bar's height is not affected by the shift, and its fixed position
        // centres it, so its bottom edge without the shift is known.
        const viewport = window.innerHeight;
        const naturalBottom = (viewport + bar.offsetHeight) / 2;
        const limit = footer.getBoundingClientRect().top - GAP;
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
    desktop.addEventListener("change", fit);
    // The footer also moves when the page above it changes height (a long list
    // drawing its rows) without any scrolling.
    if ("ResizeObserver" in window) {
        new ResizeObserver(fit).observe(document.body);
    }
    fit();
})();
