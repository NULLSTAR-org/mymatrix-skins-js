/**
 * The paris skin: the blue hour, drawn from scratch. The iron tower stands alone in gold lace above low zinc roofs and
 * the trees of the quay, its light lying long on the river, where a lit boat glides past the lamps of the quay.
 * Rose clouds drift, the water moves, and every so often the whole tower sparkles for a while.
 */

import { rng, TAU, lerp, clamp, glow, haze, linear, skyGradient, makeStars, drawStars, makeClouds, drawClouds, makeGlints, drawGlints, wrap,
    vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 44,
    label: 'paris',
    wallpaper: 'paris at the blue hour',
    font: 'serif',
    palette: { bg: '#1F1B3D', bg2: '#8A5F86', surface: '#211C3E', text: '#FBF1EC', accent: '#F7B8B0', accent2: '#F6D38C' },
};

const GOLD = '255, 206, 128';

// The tower's half width (as a share of its height) at t, from its feet (0) to its tip (1).
const spread = (t) => 0.012 * (1 - t) + 0.2 * Math.exp(-t * 4.2) * (1 - t * 0.35);
// The gap between its legs, closed above the second floor.
const inner = (t) => (t < 0.36 ? spread(t) * 0.58 * Math.sqrt(1 - t / 0.36) : 0);

function drawTower(ctx, x, foot, tall, frame, sparks) {
    const at = (side, t, f) => [x + side * f(t) * tall, foot - t * tall];
    const body = linear(ctx, 0, foot - tall, 0, foot, [[0, '#FFF0CC'], [0.4, '#F7C878'], [1, '#C77F3F']]);
    // each leg: a dark veil inside, then two edges and the lattice between them
    for (const side of [-1, 1]) {
        ctx.beginPath();
        for (let i = 0; i <= 40; i += 1) ctx.lineTo(...at(side, i / 40, spread));
        for (let i = 40; i >= 0; i -= 1) ctx.lineTo(...at(side, i / 40, inner));
        ctx.closePath();
        ctx.fillStyle = 'rgba(150, 88, 58, 0.55)';
        ctx.fill();
        ctx.strokeStyle = body;
        ctx.lineWidth = Math.max(1, tall * 0.0034);
        ctx.stroke();
    }
    ctx.lineWidth = Math.max(0.5, tall * 0.0014);
    ctx.beginPath();
    for (let t = 0; t < 0.93;) {
        const next = t + 0.012 + 0.024 * (1 - t);
        for (const side of [-1, 1]) {
            ctx.moveTo(...at(side, t, spread));
            ctx.lineTo(...at(side, next, inner));
            ctx.moveTo(...at(side, t, inner));
            ctx.lineTo(...at(side, next, spread));
            ctx.moveTo(...at(side, next, inner));
            ctx.lineTo(...at(side, next, spread));
        }
        t = next;
    }
    ctx.stroke();
    // the great arch between the feet
    ctx.lineWidth = Math.max(1, tall * 0.004);
    ctx.beginPath();
    ctx.ellipse(x, foot - tall * 0.045, tall * 0.092, tall * 0.105, 0, Math.PI, TAU);
    ctx.stroke();
    // its three floors and the lantern
    ctx.fillStyle = body;
    for (const [t, over, thick] of [[0.175, 1.16, 0.013], [0.36, 1.28, 0.01], [0.885, 1.9, 0.008]]) {
        const half = spread(t) * tall * over;
        ctx.fillRect(x - half, foot - t * tall - thick * tall, half * 2, thick * tall);
        ctx.fillRect(x - half * 0.9, foot - t * tall - thick * 1.7 * tall, half * 1.8, thick * 0.35 * tall);
    }
    ctx.fillRect(x - tall * 0.0016, foot - tall * 1.04, tall * 0.0032, tall * 0.07);
    glow(ctx, x, foot - tall * 0.965, tall * 0.07, '255, 240, 205', 0.65);

    // it sparkles for ten seconds out of every forty
    const show = clamp(Math.sin(frame * TAU / 2400 - 0.35) * 3 - 1.6, 0, 1);
    if (!show) return;
    for (const s of sparks) {
        const a = show * Math.max(0, Math.sin(frame * s.speed + s.phase)) ** 6;
        if (a < 0.05) continue;
        const px = x + s.side * lerp(inner(s.t), spread(s.t), s.in) * tall;
        const py = foot - s.t * tall;
        ctx.fillStyle = `rgba(255, 252, 235, ${a})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, TAU);
        ctx.fill();
    }
}

export default {
    create({ width, height }) {
        const random = rng(75);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const river = height * 0.8;
        const tx = width * (width < 600 ? 0.56 : 0.67);
        const tall = Math.min(height * 0.66, width * 1.25);
        const stars = makeStars(random, width, height, { count: 70, share: 0.4, maxSize: 0.9 });
        const clouds = makeClouds(random, 7, 0.24, 0.6, { speed: 0.05 });
        const glints = makeGlints(random, 90);
        const sparks = Array.from({ length: 130 }, () => ({ t: random() * 0.9, side: random() < 0.5 ? -1 : 1, in: random(), speed: 0.05 + random() * 0.05,
            phase: random() * TAU }));

        // two rows of roofs: steep zinc slopes, chimneys, a few warm windows
        const rows = [[0.5, 0.052, 0.03], [1, 0.05, 0.034]].map(([scale, h0, h1]) => {
            const houses = [];
            for (let x = -30; x < width + 30;) {
                const w = (70 + random() * 90) * s * (0.6 + scale * 0.4);
                const h = height * (h0 + random() * h1);
                const windows = [];
                const step = 11 * s;
                for (let wy = 0; wy < 3; wy += 1) for (let wx = step; wx < w - step; wx += step) if (random() < 0.2) windows.push([wx, h * 0.42 + wy * 11 * s]);
                houses.push({ x, w, h, windows, chimneys: [0.12 + random() * 0.15, 0.7 + random() * 0.18] });
                x += w;
            }
            return houses;
        });
        const trees = Array.from({ length: Math.ceil(width / (30 * s)) + 2 }, (_, i) => ({ x: i * 30 * s + random() * 12, r: (13 + random() * 11) * s }));
        const lamps = Array.from({ length: Math.ceil(width / (150 * s)) + 1 }, (_, i) => (i + 0.3) * 150 * s);

        const drawRoofs = (ctx, houses, base, wall, roof, light) => {
            for (const b of houses) {
                const eave = base - b.h * 0.66;
                ctx.fillStyle = wall;
                ctx.fillRect(b.x, eave, b.w + 0.7, b.h);
                ctx.fillStyle = roof;
                ctx.beginPath();
                ctx.moveTo(b.x, eave);
                ctx.lineTo(b.x + 6 * s, base - b.h);
                ctx.lineTo(b.x + b.w - 6 * s, base - b.h);
                ctx.lineTo(b.x + b.w, eave);
                ctx.fill();
                for (const c of b.chimneys) ctx.fillRect(b.x + b.w * c, base - b.h - 9 * s, 9 * s, 12 * s);
                ctx.fillStyle = light;
                for (const [wx, wy] of b.windows) ctx.fillRect(b.x + wx, base - b.h + wy, 2.6 * s, 5.4 * s);
            }
        };

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, river, [[0, '#12143A'], [0.3, '#2C2F6B'], [0.56, '#6A5794'], [0.76, '#C98AA0'], [0.9, '#F2B79B'], [1, '#FBD9AE']]);
                drawStars(ctx, stars, frame, '235, 235, 255', 0.6);
                haze(ctx, tx, river, width * 0.55 + 200, height * 0.34, '255, 205, 150', 0.4);
                drawClouds(ctx, clouds, frame, width, height, '255, 190, 186', 0.3);
                haze(ctx, tx, river - tall * 0.4, tall * 0.42, tall * 0.62, GOLD, 0.28);

                drawRoofs(ctx, rows[0], river - height * 0.022, '#8C6A92', '#6F5B8E', `rgba(${GOLD}, 0.5)`);
                haze(ctx, width / 2, river - 20, width * 0.8, height * 0.08, '255, 200, 170', 0.3);
                drawTower(ctx, tx, river - 6 * s, tall, frame, sparks);
                drawRoofs(ctx, rows[1], river - 4 * s, '#4B3D6C', '#352F5E', `rgba(${GOLD}, 0.8)`);
                // the trees of the quay hide the houses' feet
                ctx.fillStyle = '#221D42';
                ctx.beginPath();
                for (const t of trees) {
                    ctx.moveTo(t.x + t.r, river - t.r * 0.6);
                    ctx.arc(t.x, river - t.r * 0.6, t.r, 0, TAU);
                }
                ctx.fill();

                // the river: the sky upside down, darker toward us
                ctx.fillStyle = linear(ctx, 0, river, 0, height, [[0, '#B77F92'], [0.2, '#75608F'], [0.6, '#37356A'], [1, '#171738']]);
                ctx.fillRect(0, river, width, height - river);
                ctx.fillStyle = linear(ctx, 0, river, 0, river + 26 * s, [[0, 'rgba(26, 22, 54, 0.95)'], [0.25, 'rgba(26, 22, 54, 0.75)'], [1, 'rgba(26, 22, 54, 0)']]);
                ctx.fillRect(0, river, width, 26 * s);
                haze(ctx, tx, river + height * 0.08, 90 * s, height * 0.17, GOLD, 0.45);
                drawGlints(ctx, glints, frame, { x: tx, y0: river + 6, y1: height, near: 24 * s, far: 120 * s, color: '255, 220, 160', alpha: 0.75 });

                // lamps along the quay, each with its own small reflection
                for (const x of lamps) {
                    ctx.fillStyle = '#1A1636';
                    ctx.fillRect(x - 0.7 * s, river - 25 * s, 1.4 * s, 25 * s);
                    glow(ctx, x, river - 26 * s, 20 * s, GOLD, 0.55);
                    ctx.fillStyle = '#FFF1CF';
                    ctx.beginPath();
                    ctx.arc(x, river - 26 * s, 1.9 * s, 0, TAU);
                    ctx.fill();
                    haze(ctx, x + Math.sin(frame * 0.02 + x) * 2, river + 30 * s, 6 * s, 30 * s, GOLD, 0.4);
                }

                // a long low boat with lit windows, gliding by
                const long = 150 * s;
                const bx = wrap(width * 0.12 + frame * 0.16, width, long);
                const by = river + (height - river) * 0.42;
                haze(ctx, bx + long / 2, by + 16 * s, long * 0.62, 20 * s, GOLD, 0.4);
                ctx.fillStyle = '#15122F';
                ctx.beginPath();
                ctx.moveTo(bx - 8 * s, by - 5 * s);
                ctx.lineTo(bx + long + 14 * s, by - 5 * s);
                ctx.quadraticCurveTo(bx + long, by + 5 * s, bx + long - 12 * s, by + 5 * s);
                ctx.lineTo(bx + 4 * s, by + 5 * s);
                ctx.fill();
                ctx.fillStyle = `rgba(${GOLD}, 0.85)`;
                ctx.beginPath();
                for (let i = 0; i < 15; i += 1) ctx.rect(bx + (8 + i * 8.4) * s, by - 13 * s, 6.6 * s, 7 * s);
                ctx.fill();
                ctx.fillStyle = '#2A2450';
                ctx.fillRect(bx + 4 * s, by - 15.5 * s, 134 * s, 2 * s);
                vignette(ctx, width, height, '10, 8, 34', 0.4);
            },
        };
    },
};
