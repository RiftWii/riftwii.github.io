// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

let updateOrbitMotion;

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
    updateOrbitMotion();
}

async function loadLatestRelease() {
    const latestVersion = document.getElementById("latestVersion");
    const latestLink = document.getElementById("latestReleaseLink");

    if (!latestVersion || !latestLink) {
        return;
    }

    try {
        const release = await newestRelease();

        latestVersion.textContent =
            release.name || release.tag_name;

        latestLink.textContent =
            `Get ${release.tag_name}`;

    } catch (error) {
        latestVersion.textContent =
            "Latest RiftWii release";

        latestLink.textContent =
            "Download Latest Release";
    }
}

loadLatestRelease();
// The Animations button in the footer (java/header.js).
document.addEventListener("motionchange", () => {
    if (updateOrbitMotion) updateOrbitMotion();
});
