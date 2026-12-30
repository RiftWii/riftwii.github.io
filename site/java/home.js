// SPDX-FileCopyrightText: 2026 RiftWii contributors
// SPDX-License-Identifier: GPL-3.0-or-later

riftPage(function (signal) {
    const moved = {
        features: "features.html", riftplay: "features.html#riftplay",
        tutorials: "tutorials.html", credits: "credits.html", guide: "guide/", themes: "themes.html",
        apps: "apps.html", compatibility: "compatibility.html", rooms: "rooms.html"
    };
    function followSection() {
        const place = location.hash.slice(1);
        if (Object.hasOwn(moved, place)) location.replace(moved[place]);
    }
    followSection();
    window.addEventListener("hashchange", followSection, { signal });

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

        // Start in a quiet part of the lap with both colors in view and no tip
        // near a letter. The logo also rests here when animations are off.
        const LAP = 8400;
        const START = 2660;
        const animations = [];
        function cycle(element, frames) {
            const animation = element.animate(frames, { duration: LAP, delay: -START, iterations: Infinity });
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

        // Each comet is one shape, from its sharp white tip to the end of its
        // tail, so the light and the trail can't come apart. It is drawn twice:
        // whole behind the bolt, and its near side again in front of it. The
        // letters stay on top of both.
        // A small, blurred copy under all of it is the shine.
        const HALF = 282;
        function addCanvas(layer, name) {
            const canvas = document.createElement("canvas");
            canvas.className = name;
            layer.appendChild(canvas);
            return canvas;
        }
        const shine = addCanvas(layers[0], "orbit-shine");
        const behind = addCanvas(layers[0], "orbit-comets");
        const inFront = addCanvas(layers[1], "orbit-comets");
        const comets = [];
        const hits = [];

        // Where a light is at a point of its lap, in radians around its ellipse.
        // The cosine speeds up the near pass. The sine brings the two lights
        // together at the bolt, a little to the right of the name's center.
        function angleAt(phase) {
            return phase - 0.18 * Math.cos(phase) - 0.096 * Math.sin(phase);
        }

        function orbit(purple, start) {
            for (const from of [start, start + 180]) {
                comets.push({
                    start: from * Math.PI / 180,
                    rx: purple ? 218 : 258,
                    ry: purple ? 48 : 62,
                    width: purple ? 11 : 12,
                    color: purple ? "182, 89, 255" : "38, 217, 255",
                    head: purple ? "240, 170, 255" : "175, 255, 255"
                });
            }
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

        // The places the light has just been to, from the tip back.
        const TAIL = 150 * Math.PI / 180;
        const NOSE = 40;
        function trace(comet, phase) {
            const points = [];
            let length = 0;
            for (let back = 0; back < TAIL; back += back < 0.35 ? 0.012 : 0.04) {
                const angle = angleAt(phase - back);
                const x = comet.rx * Math.cos(angle);
                const y = comet.ry * Math.sin(angle);
                const last = points.at(-1);
                if (last) length += Math.hypot(x - last.x, y - last.y);
                const dx = -comet.rx * Math.sin(angle);
                const dy = comet.ry * Math.cos(angle);
                const size = Math.hypot(dx, dy);
                points.push({ x, y, angle, length, nx: -dy / size, ny: dx / size });
            }
            return points;
        }

        // Half the width at a distance from the tip: a long point that swells
        // smoothly into the trail, which then thins out to nothing.
        function halfWidth(comet, point, total) {
            const nose = Math.min(1, point.length / NOSE);
            const tail = 1 - Math.max(0, point.length - NOSE) / (total - NOSE);
            const near = 1 + 0.16 * Math.sin(point.angle);
            return comet.width / 2 * near * Math.sin(nose * Math.PI / 2) ** 0.85 * tail ** 0.8;
        }

        // One outline, one fill. The color follows the ellipse, so the fill has
        // no joints. Flatten only the gradient: the outline is already traced.
        function fillComet(ctx, unit, comet, points, spread, stops, reach = 1) {
            const total = points.at(-1).length;
            const used = points.filter(point => point.length <= total * reach);
            const outline = used.map(point => {
                const half = halfWidth(comet, point, total) * spread * (reach < 1 ? 1 - point.length / (total * reach) : 1);
                return [point.x + point.nx * half, point.y + point.ny * half, point.x - point.nx * half, point.y - point.ny * half];
            });
            ctx.beginPath();
            for (const [x, y] of outline) ctx.lineTo(x * unit, y * unit);
            for (const [, , x, y] of outline.reverse()) ctx.lineTo(x * unit, y * unit);
            ctx.closePath();
            const tip = points[0].angle;
            const end = used.at(-1).angle;
            const part = (tip - end) / (2 * Math.PI);
            const gradient = ctx.createConicGradient(end, 0, 0);
            for (const [place, color] of stops) gradient.addColorStop(part * place, color);
            gradient.addColorStop(Math.min(1, part + 0.05), stops.at(-1)[1]);
            gradient.addColorStop(Math.min(1, part + 0.051), "transparent");
            ctx.save();
            ctx.scale(1, comet.ry / comet.rx);
            ctx.fillStyle = gradient;
            ctx.fill();
            ctx.restore();
        }

        function drawComet(ctx, unit, comet, phase, onlyShine) {
            const points = trace(comet, phase);
            const { color, head } = comet;
            if (onlyShine) {
                ctx.globalAlpha = 0.85 + 0.15 * Math.sin(points[0].angle);
                fillComet(ctx, unit, comet, points, 1.9, [
                    [0, `rgba(${color}, 0)`], [0.5, `rgba(${color}, 0.35)`], [1, `rgba(${color}, 0.95)`]
                ]);
                return;
            }
            fillComet(ctx, unit, comet, points, 1, [
                [0, `rgba(${color}, 0)`], [0.3, `rgba(${color}, 0.5)`], [0.62, `rgba(${color}, 0.95)`],
                [0.84, `rgb(${head})`], [0.95, "white"], [1, "white"]
            ]);
            // The white heart runs back into the color.
            fillComet(ctx, unit, comet, points, 0.62, [
                [0, "rgba(255, 255, 255, 0)"], [0.4, "rgba(255, 255, 255, 0.08)"], [0.7, "rgba(255, 255, 255, 0.55)"], [0.88, "rgba(255, 255, 255, 0.95)"], [1, "white"]
            ], 0.5);
        }

        function draw() {
            const width = layers[0].offsetWidth;
            const height = layers[0].offsetHeight;
            if (!width || !height) return;
            const sharp = Math.min(3, Math.max(2, devicePixelRatio));
            const lap = ((animations[0].currentTime + START) % LAP) / LAP;
            for (const canvas of [shine, behind, inFront]) {
                const ratio = canvas === shine ? 1 : sharp;
                const wide = Math.round(width * ratio);
                const high = Math.round(height * ratio);
                if (canvas.width !== wide || canvas.height !== high) {
                    canvas.width = wide;
                    canvas.height = high;
                }
                const ctx = canvas.getContext("2d");
                const unit = wide / 2 / HALF;
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, wide, high);
                ctx.translate(wide / 2, high / 2);
                for (const comet of comets) drawComet(ctx, unit, comet, comet.start + lap * 2 * Math.PI, canvas === shine);
                if (canvas !== inFront) continue;
                // In front: only the near side, and fading out before it turns
                // back, where both drawings lie on top of each other.
                ctx.globalAlpha = 1;
                ctx.clearRect(-wide / 2, -high / 2, wide, high / 2);
                ctx.globalCompositeOperation = "destination-in";
                const edge = ctx.createLinearGradient(-wide / 2, 0, wide / 2, 0);
                for (const [place, alpha] of [[0.08, 0], [0.24, 0.85], [0.76, 0.85], [0.92, 0]]) {
                    edge.addColorStop(place, `rgba(0, 0, 0, ${alpha})`);
                }
                ctx.fillStyle = edge;
                ctx.fillRect(-wide / 2, -high / 2, wide, high);
                ctx.globalCompositeOperation = "source-over";
            }
        }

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
        let frame = null;
        function drawNext() {
            draw();
            frame = requestAnimationFrame(drawNext);
        }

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
            cancelAnimationFrame(frame);
            if (still || !visible || document.hidden) draw();
            else drawNext();
        }
        const resize = new ResizeObserver(draw);
        resize.observe(layers[0]);

        const visibility = new IntersectionObserver(([entry]) => {
            if (signal.aborted) return;
            visible = entry.isIntersecting;
            syncMotion();
        });
        visibility.observe(riftwii);
        signal.addEventListener("abort", () => {
            resize.disconnect();
            visibility.disconnect();
            cancelAnimationFrame(frame);
            animations.forEach(animation => animation.cancel());
        });
        document.addEventListener("visibilitychange", syncMotion, { signal });
        document.addEventListener("motionchange", syncMotion, { signal });
        preference.addEventListener("change", syncMotion, { signal });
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
});
