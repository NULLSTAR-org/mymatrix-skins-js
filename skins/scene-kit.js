/**
 * Small drawing helpers shared by the skins (skins/<id>.js) and the lessons (learn/).
 * Scenes draw in CSS pixels on a 2D canvas and paint the whole picture every frame.
 */

/** A seeded random number generator (mulberry32): the same seed gives the same scene after a resize. */
export function rng(seed = 1) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const TAU = Math.PI * 2;

/** Fills the canvas with a vertical gradient: stops are [offset, color] pairs. */
export function skyGradient(ctx, width, height, stops) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    for (const [at, color] of stops) g.addColorStop(at, color);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
}

/** Stars scattered over the top `share` of the screen, each with its own twinkle speed. */
export function makeStars(random, width, height, { count = 120, share = 0.6, maxSize = 1.6 } = {}) {
    return Array.from({ length: count }, () => ({
        x: random() * width,
        y: random() * height * share,
        r: 0.3 + random() * maxSize,
        speed: 0.01 + random() * 0.04,
        phase: random() * TAU,
    }));
}

export function drawStars(ctx, stars, frame, color = '255, 255, 255', alpha = 0.9) {
    for (const s of stars) {
        const a = alpha * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * s.speed + s.phase)));
        ctx.fillStyle = `rgba(${color}, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TAU);
        ctx.fill();
    }
}

/** A rolling hill line: points across the width around `base`, `amp` pixels high. */
export function makeHills(random, width, base, amp, step = 40) {
    const points = [];
    const k1 = 0.5 + random() * 2;
    const k2 = 2 + random() * 3;
    const p1 = random() * TAU;
    const p2 = random() * TAU;
    for (let x = -step; x <= width + step; x += step) {
        const u = x / Math.max(width, 1);
        points.push([x, base - amp * (0.55 * Math.sin(u * TAU * k1 / 2 + p1) + 0.3 * Math.sin(u * TAU * k2 / 2 + p2) + 0.15 * random())]);
    }
    return points;
}

/** Fills under a hill line (from makeHills) down to the bottom of the screen. */
export function fillHills(ctx, points, height, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], height);
    ctx.lineTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
        const [x0, y0] = points[i - 1];
        const [x1, y1] = points[i];
        ctx.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
    }
    const last = points[points.length - 1];
    ctx.lineTo(last[0], last[1]);
    ctx.lineTo(last[0], height);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
}

/** The hill's height at x (linear between its points). */
export function hillY(points, x) {
    for (let i = 1; i < points.length; i += 1) {
        if (points[i][0] >= x) {
            const [x0, y0] = points[i - 1];
            const [x1, y1] = points[i];
            return lerp(y0, y1, (x - x0) / (x1 - x0 || 1));
        }
    }
    return points[points.length - 1][1];
}

/** A soft round glow: a radial gradient from `color` at `alpha` to transparent. */
export function glow(ctx, x, y, radius, color, alpha = 0.5) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, `rgba(${color}, ${alpha})`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

/** Moves x along at `speed` pixels a frame and wraps it around [-margin, width + margin]. */
export function wrap(x, width, margin = 80) {
    const span = width + margin * 2;
    return ((((x + margin) % span) + span) % span) - margin;
}

/** A gradient between two points: stops are [offset, color] pairs. */
export function linear(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
}

/** A filled circle. */
export function disc(ctx, x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
}

/** A soft oval of light or haze with no edge: `rx` by `ry`, strongest in the middle. */
export function haze(ctx, x, y, rx, ry, color, alpha = 0.3) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(${color}, ${alpha})`);
    g.addColorStop(0.45, `rgba(${color}, ${alpha * 0.5})`);
    g.addColorStop(0.75, `rgba(${color}, ${alpha * 0.13})`);
    g.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
}

/** Long soft clouds between y0 and y1 (shares of the height), for drawClouds. */
export function makeClouds(random, count, y0, y1, { size = 1, speed = 0.06 } = {}) {
    return Array.from({ length: count }, () => {
        const rx = (0.14 + random() * 0.2) * size;
        return {
            x: random(), y: lerp(y0, y1, random()), rx, speed: speed * (0.5 + random()), alpha: 0.5 + random() * 0.5,
            puffs: Array.from({ length: 4 }, () => [(random() - 0.5) * 1.5, (random() - 0.5) * 0.09, 0.35 + random() * 0.5, 0.05 + random() * 0.07]),
        };
    });
}

/** Draws clouds from makeClouds, drifting; they scale with the width, but never get tiny on a phone. */
export function drawClouds(ctx, clouds, frame, width, height, color, alpha = 0.25) {
    const span = Math.max(width, 900);
    for (const c of clouds) {
        const rx = c.rx * span;
        const x = wrap(c.x * width + frame * c.speed, width, rx * 1.6);
        for (const [dx, dy, sx, sy] of c.puffs) haze(ctx, x + dx * rx, c.y * height + dy * rx, sx * rx, sy * rx, color, alpha * c.alpha);
    }
}

/** A natural mountain line: `amp` pixels between its lowest and highest points, crags on crags. */
export function makeRidge(random, width, base, amp, { detail = 7, rough = 0.52 } = {}) {
    let line = [random(), random()];
    let shift = 0.5;
    for (let d = 0; d < detail; d += 1) {
        const next = [];
        for (let i = 0; i < line.length - 1; i += 1) next.push(line[i], (line[i] + line[i + 1]) / 2 + (random() - 0.5) * shift * 2);
        next.push(line[line.length - 1]);
        line = next;
        shift *= rough;
    }
    const lo = Math.min(...line);
    const hi = Math.max(...line);
    return line.map((v, i) => [(i / (line.length - 1)) * (width + 20) - 10, base - ((v - lo) / (hi - lo || 1)) * amp]);
}

/** Fills under a line of points down to `bottom`. */
export function fillUnder(ctx, points, bottom, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], bottom);
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineTo(points[points.length - 1][0], bottom);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
}

/** Glints for drawGlints: a path of light lying on water. */
export function makeGlints(random, count) {
    return Array.from({ length: count }, () => ({
        side: (random() + random() + random()) / 1.5 - 1, depth: random() ** 1.5, long: 0.3 + random(), speed: 0.012 + random() * 0.03, phase: random() * TAU,
    }));
}

/** Light on water under `x`, from the horizon `y0` down to `y1`, widening from `near` to `far` pixels. */
export function drawGlints(ctx, glints, frame, { x, y0, y1, near = 30, far = 160, color = '255, 240, 210', alpha = 0.8 }) {
    for (const g of glints) {
        const a = alpha * (1 - g.depth * 0.7) * (0.5 + 0.5 * Math.sin(frame * g.speed + g.phase));
        if (a < 0.02) continue;
        const half = lerp(near, far, g.depth);
        const w = g.long * lerp(6, 34, g.depth);
        const y = lerp(y0, y1, g.depth);
        ctx.fillStyle = `rgba(${color}, ${a})`;
        ctx.beginPath();
        ctx.ellipse(x + g.side * half + Math.sin(frame * 0.01 + g.phase) * 3, y, w, lerp(0.5, 1.5, g.depth), 0, 0, TAU);
        ctx.fill();
    }
}

/** A row of city blocks standing on 0, with lit windows: { x, w, h, top, windows }. */
export function makeSkyline(random, width, { minW = 26, maxW = 60, minH = 40, maxH = 160, lit = 0.25, cell = 7, shape = () => 1 } = {}) {
    const blocks = [];
    for (let x = -10; x < width + 10;) {
        const w = lerp(minW, maxW, random());
        const h = lerp(minH, maxH, random() ** 1.6) * shape((x + w / 2) / width);
        const windows = [];
        for (let wy = cell * 1.4; wy < h - cell; wy += cell * 1.5) {
            for (let wx = cell * 0.8; wx < w - cell * 0.8; wx += cell) if (random() < lit) windows.push([wx, wy, Math.floor(random() * 4)]);
        }
        blocks.push({ x, w: w + 0.6, h, top: Math.floor(random() * 5), windows });
        x += w;
    }
    return blocks;
}

/** Draws a skyline on the line `base`; windows glow in `light` and a few of them slowly dim and return. */
export function drawSkyline(ctx, blocks, base, fill, frame = 0, light = '', alpha = 0.7, size = 2) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (const b of blocks) {
        ctx.rect(b.x, base - b.h, b.w, b.h);
        if (b.top === 1) ctx.rect(b.x + b.w * 0.2, base - b.h * 1.07, b.w * 0.6, b.h * 0.08);
        if (b.top === 2) ctx.rect(b.x + b.w * 0.48, base - b.h * 1.2, 1.4, b.h * 0.21);
        if (b.top === 3) ctx.rect(b.x + b.w * 0.12, base - b.h * 1.04, b.w * 0.3, b.h * 0.05);
    }
    ctx.fill();
    if (!light) return;
    for (let k = 0; k < 4; k += 1) {
        ctx.fillStyle = `rgba(${light}, ${alpha * (0.45 + k * 0.14 + 0.15 * Math.sin(frame * 0.006 + k * 1.9))})`;
        ctx.beginPath();
        for (const b of blocks) for (const [wx, wy, group] of b.windows) if (group === k) ctx.rect(b.x + wx, base - b.h + wy, size, size * 1.3);
        ctx.fill();
    }
}

/** Darkens the corners a little, which settles a picture. */
export function vignette(ctx, width, height, color = '0, 0, 0', alpha = 0.35) {
    const r = Math.hypot(width, height) / 2;
    const g = ctx.createRadialGradient(width / 2, height * 0.48, r * 0.45, width / 2, height * 0.48, r);
    g.addColorStop(0, `rgba(${color}, 0)`);
    g.addColorStop(1, `rgba(${color}, ${alpha})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
}
