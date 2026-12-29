// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

const riftwii = document.querySelector(".riftwii");

if (riftwii) {
    const fullText = riftwii.textContent.trim();
    const leftText = fullText.slice(0, 4);
    const rightText = fullText.slice(4);

    // The glow duplicates each letter. Expose the original title only once.
    riftwii.setAttribute("aria-label", fullText);
    riftwii.textContent = "";

    function makeLetter(letter, groupClass) {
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

        return letterWrapper;
    }

    leftText.split("").forEach(letter => {
        riftwii.appendChild(makeLetter(letter, "left-group"));
    });

    const riftDivider = document.createElement("span");
    riftDivider.className = "rift-divider";

    const riftImg = document.createElement("img");
    riftImg.className = "rift-image";
    riftImg.src = "resources/img/rift.png";
    riftImg.alt = "";

    const light = riftImg.cloneNode();
    light.classList.add("rift-light");
    riftDivider.append(riftImg, light);
    riftwii.appendChild(riftDivider);
    rightText.split("").forEach(letter => {
        riftwii.appendChild(makeLetter(letter, "right-group"));
    });

    // Start in a quiet part of the lap with both colors in view.
    const animations = [];
    function cycle(element, frames) {
        const animation = element.animate(frames, { duration: 8400, delay: -1960, iterations: Infinity });
        animation.pause();
        animation.currentTime = 0;
        animations.push(animation);
    }

    const layers = [false, true].map(near => {
        const layer = document.createElement("span");
        layer.className = near ? "rift-orbit near" : "rift-orbit";
        layer.setAttribute("aria-hidden", "true");
        riftwii.appendChild(layer);
        return layer;
    });

    // A narrow, long tail and shorter, wider bands share the same head.
    // Stroke the ellipse at its final aspect ratio, so a six-pixel stroke
    // stays six pixels wide even at the turns. Repaint only on resize.
    const bands = [];
    function addBand(purple, paths, width, tail, near = false) {
        const band = document.createElement("span");
        band.className = "orbit-band";
        const plane = document.createElement("span");
        plane.className = purple ? "orbit-plane purple" : "orbit-plane";
        plane.style.setProperty("--tail", tail + "deg");
        for (const path of paths) {
            const color = document.createElement("span");
            color.className = width === 2 ? "orbit-color tail" : "orbit-color";
            plane.appendChild(color);
            cycle(color, width === 2 ? path.tail : path.body);
        }
        band.appendChild(plane);
        layers[near ? 1 : 0].appendChild(band);
        bands.push({ band, purple, width, near });
    }

    let lastWidth;
    function paintBands() {
        const size = layers[0].offsetWidth;
        if (!size || size === lastWidth) return;
        lastWidth = size;
        const canvas = document.createElement("canvas");
        const ratio = 2;
        canvas.width = size * ratio;
        canvas.height = Math.round(layers[0].offsetHeight * ratio);
        if (!canvas.width || !canvas.height) return;
        const ctx = canvas.getContext("2d");
        const x = canvas.width / 2;
        const y = canvas.height / 2;
        const unit = x / 282;
        const weight = Math.min(1, Math.max(0.82, unit / ratio * 1.56));
        for (const { band, purple, width, near } of bands) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.beginPath();
            ctx.ellipse(x, y, (purple ? 218 : 258) * unit, (purple ? 48 : 62) * unit, 0, 0, 2 * Math.PI);
            ctx.lineWidth = width * weight * ratio;
            ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
            ctx.shadowBlur = width === 7 ? 5 * ratio : 0;
            ctx.stroke();
            if (near) {
                // Feather the foreground pass over a continuous orbit.
                const fade = ctx.createLinearGradient(0, y, 0, y + 35 * unit);
                fade.addColorStop(0, "transparent");
                fade.addColorStop(1, "black");
                ctx.globalCompositeOperation = "destination-in";
                ctx.fillStyle = fade;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.globalCompositeOperation = "source-over";
            }
            band.style.maskImage = "url(" + canvas.toDataURL() + ")";
        }
    }

    // Sample once, then let the compositor run the whole lap. The cosine
    // speeds up the near pass. The sine brings the two lights together at
    // the bolt, which sits a little to the right of the center of the name.
    const hits = [];
    function pathFor(purple, start) {
        const body = [], tail = [], point = [], front = [];
        const rx = (purple ? 218 : 258) * 3.08 / 282;
        const ry = (purple ? 48 : 62) * 3.08 / 282;
        for (let i = 0; i <= 120; i++) {
            const phase = (start + 3 * i) * Math.PI / 180;
            const angle = phase - 0.18 * Math.cos(phase) - 0.096 * Math.sin(phase);
            const depth = Math.sin(angle);
            const x = rx * Math.cos(angle);
            const y = ry * depth;
            const transform = "translate(" + x + "em," + y + "em) scale(" + (1 + 0.13 * depth) + ")";
            point.push({ transform, opacity: 0.91 + 0.09 * depth });
            front.push({ transform, opacity: Math.max(0, depth) * 0.64 });
            body.push({ transform: "rotate(" + angle + "rad)", opacity: 0.82 + 0.12 * depth });
            // Stretch the fading end back as the light picks up speed.
            tail.push({ transform: "rotate(" + (angle - 0.29 * depth) + "rad)", opacity: 0.65 + 0.15 * depth });
        }
        for (const [index, frames] of [point, front].entries()) {
            const spark = document.createElement("span");
            spark.className = purple ? "orbit-point purple" : "orbit-point";
            layers[index].appendChild(spark);
            cycle(spark, frames);
        }
        return { body, tail };
    }

    function orbit(purple, start) {
        const paths = [pathFor(purple, start), pathFor(purple, start + 180)];
        addBand(purple, paths, 2, 30);
        addBand(purple, paths, 4, 55);
        addBand(purple, paths, 7, 96);
        addBand(purple, paths, 5, 62, true);
        // At phases 88 and 268 degrees the tilted paths cross the bolt.
        for (const phase of [88, 268]) {
            hits.push({
                offset: (phase - start) / 360,
                height: purple ? 0.52 : 0.67,
                strength: (purple ? 0.86 : 1) * (phase === 88 ? 1 : 0.8)
            });
        }
    }
    orbit(false, 48);
    orbit(true, -42);
    paintBands();
    new ResizeObserver(paintBands).observe(layers[0]);
    hits.sort((a, b) => a.offset - b.offset);

    // All offsets are fractions of one lap. Leave a quiet gap between passes.
    // Light the bolt first at the two points of contact, then its middle.
    for (const side of [-1, 1]) {
        const contact = document.createElement("span");
        contact.className = "rift-contact";
        riftDivider.appendChild(contact);
        cycle(contact, hits.flatMap(({ offset, height, strength }) => {
            const transform = "translateY(" + (side * height - 0.03) + "em)";
            return [
                { offset: offset - 0.005, transform, opacity: 0 },
                { offset, transform, opacity: strength * 0.8 },
                { offset: offset + 0.033, transform, opacity: 0 }
            ];
        }));
    }

    cycle(light, hits.flatMap(({ offset, strength }) => [
        { offset, opacity: 0 },
        { offset: offset + 0.009, opacity: 0.66 * strength },
        { offset: offset + 0.021, opacity: 0.36 * strength },
        { offset: offset + 0.032, opacity: 0.43 * strength },
        { offset: offset + 0.071, opacity: 0 }
    ]));

    riftwii.querySelectorAll(".rift-letter").forEach((letter, index) => {
        const side = index < 4 ? -1 : 1;
        const distance = index < 4 ? 3 - index : index - 4;
        const rest = "translateX(0)";
        cycle(letter, hits.flatMap(({ offset, strength }) => {
            const begin = offset + distance * 0.007;
            const shift = side * strength * (0.045 - distance * 0.006);
            return [
                { offset: begin, transform: rest, easing: "ease-out" },
                { offset: begin + 0.027, transform: "translateX(" + shift + "em)", easing: "ease-in-out" },
                { offset: begin + 0.081, transform: rest }
            ];
        }));
    });

    for (const side of [-1, 1]) {
        const spark = document.createElement("span");
        spark.className = "ember";
        riftDivider.appendChild(spark);
        cycle(spark, hits.flatMap(({ offset, strength }, index) => {
            const begin = offset + (side === 1 ? 0.009 : 0);
            const x = side * (index % 2 ? 0.28 : 0.19);
            return [
                { offset: begin, opacity: 0, transform: "translate(0, -0.1em)" },
                { offset: begin + 0.013, opacity: 0.8 * strength, transform: "translate(" + x / 2 + "em, -0.29em)" },
                { offset: begin + 0.069, opacity: 0, transform: "translate(" + x + "em, -0.72em)" }
            ];
        }));
    }

    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function syncMotion() {
        const still = preference.matches || document.body.classList.contains("reduced-motion");
        for (const animation of animations) {
            if (still || !visible || document.hidden) {
                animation.pause();
                if (still) animation.currentTime = 0;
            } else {
                animation.play();
            }
        }
    }

    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        syncMotion();
    }).observe(riftwii);
    document.addEventListener("visibilitychange", syncMotion);
    document.addEventListener("motionchange", syncMotion);
    preference.addEventListener("change", syncMotion);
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
