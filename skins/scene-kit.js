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
