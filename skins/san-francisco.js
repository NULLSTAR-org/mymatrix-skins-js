/**
 * San Francisco skin: fog city, drawn from scratch. The great orange bridge rises out of a slow sea of fog at first
 * light, its near tower tall and its far one small across the strait. The headlands fade one behind the other, the
 * city floats on the horizon, and the fog never stops rolling through the cables.
 */

import { rng, TAU, lerp, clamp, glow, haze, linear, skyGradient, makeStars, drawStars, makeClouds, drawClouds, makeRidge, fillUnder, vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 30,
    label: 'san francisco',
    wallpaper: 'fog city',
    font: 'modern',
    palette: { bg: '#120F26', bg2: '#3A1A2A', surface: '#18142C', text: '#F1EDF2', accent: '#FF7A4D', accent2: '#E8B26A' },
};

// One tower: two legs stepping in as they rise, joined by four portals.
function drawTower(ctx, x, top, bottom, w, lit, shade) {
    const tall = bottom - top;
    const leg = w * 0.24;
    for (const side of [-1, 1]) {
        for (const [from, to, grow] of [[0, 1, 1], [0.24, 1, 1.18], [0.47, 1, 1.36], [0.7, 1, 1.55]]) {
            const lw = leg * grow;
            const lx = x + side * (w / 2) - lw / 2;
            const y = top + tall * from;
            ctx.fillStyle = shade;
            ctx.fillRect(lx, y, lw, tall * (to - from));
            ctx.fillStyle = lit;
            ctx.fillRect(lx, y, lw * 0.45, tall * (to - from));
        }
    }
    for (const at of [0.015, 0.235, 0.465, 0.695]) {
        const h = tall * 0.052;
        ctx.fillStyle = shade;
        ctx.fillRect(x - w / 2, top + tall * at, w, h);
        ctx.fillStyle = lit;
        ctx.fillRect(x - w / 2, top + tall * at, w, h * 0.35);
    }
}

export default {
    create({ width, height }) {
        const random = rng(1937);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const near = { x: width * (phone ? 0.3 : 0.29), top: height * 0.17, w: 58 * s };
        const far = { x: width * (phone ? 0.88 : 0.72), top: height * 0.44, w: 25 * s };
        const deckNear = height * 0.71;
        const deckFar = height * 0.645;
        const deckAt = (x) => lerp(deckNear, deckFar, (x - near.x) / (far.x - near.x));
        const sun = { x: width * (phone ? 0.62 : 0.53), y: height * 0.565 };
        const stars = makeStars(random, width, height, { count: 60, share: 0.3, maxSize: 0.8 });
        const clouds = makeClouds(random, 6, 0.12, 0.42, { size: 1.2 });
        const hills = [
            [makeRidge(random, width, height * 0.63, height * 0.07, { rough: 0.42 }), '#C98A92'],
            [makeRidge(random, width, height * 0.68, height * 0.08, { rough: 0.42 }), '#9C6684'],
        ];
        const headland = makeRidge(random, width * 0.5, 0, 1, { rough: 0.45 }).map(([x, y]) => {
            const t = clamp(x / (width * 0.5), 0, 1);
            return [x, height * lerp(0.6, 1.08, t ** 1.5) + y * height * 0.05 * (1 - t)];
        });
        // fog: banks of soft puffs at five depths, nearer ones bigger, brighter and quicker
        const fog = [0.69, 0.745, 0.79, 0.9, 0.98].map((y, i) => ({
            y, speed: 0.1 + i * 0.07,
            puffs: Array.from({ length: 8 }, () => ({ x: random(), dy: (random() - 0.5) * 0.05, rx: 0.17 + random() * 0.17, ry: 0.04 + random() * 0.035,
                phase: random() * TAU })),
        }));
        const towers = Array.from({ length: 24 }, (_, i) => ({ x: 0.83 + i * 0.0062, w: 0.0058, h: (0.026 + random() * 0.05) * (1 - Math.abs(i - 10) / 17) }));

        const drawFog = (ctx, bank, frame, color, alpha) => {
            const span = Math.max(width, 900);
            for (const p of bank.puffs) {
                const rx = p.rx * span;
                const x = ((p.x * (width + rx * 2) + frame * bank.speed) % (width + rx * 2)) - rx;
                haze(ctx, x, (bank.y + p.dy) * height + Math.sin(frame * 0.006 + p.phase) * 7 * s, rx, p.ry * height * 1.7, color, alpha);
            }
        };

        const cable = (ctx, lift) => {
            // left backstay, the long curve between the towers, right backstay
            ctx.moveTo(-10, deckNear - height * 0.14 + lift);
            ctx.quadraticCurveTo(near.x * 0.55, near.top + height * 0.23 + lift, near.x - near.w * 0.4, near.top + lift);
            ctx.moveTo(near.x + near.w * 0.4, near.top + lift);
            ctx.bezierCurveTo(lerp(near.x, far.x, 0.3), deckNear - 4 * s + lift, lerp(near.x, far.x, 0.62), deckFar - 2 * s + lift, far.x, far.top + lift);
            ctx.quadraticCurveTo(lerp(far.x, width, 0.4), deckFar - height * 0.05 + lift, width + 20, deckFar - height * 0.012 + lift);
        };
        const cableY = (x) => {
            // the middle curve's height at x, by halving (its x only ever grows)
            const point = (a, b, c, d, t) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t * t * (1 - t) + d * t ** 3;
            let lo = 0;
            let hi = 1;
            for (let i = 0; i < 18; i += 1) {
                const mid = (lo + hi) / 2;
                if (point(near.x, lerp(near.x, far.x, 0.3), lerp(near.x, far.x, 0.62), far.x, mid) < x) lo = mid;
                else hi = mid;
            }
            return point(near.top, deckNear - 4 * s, deckFar - 2 * s, far.top, lo);
        };
        const hangers = [];
        for (let i = 1; i < 46; i += 1) {
            const t = 1 - (1 - i / 46) ** 1.35;
            const x = lerp(near.x, far.x, t);
            hangers.push([x, cableY(x), deckAt(x), 1.3 - t * 0.8]);
        }

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#231A44'], [0.2, '#533060'], [0.38, '#A5536D'], [0.52, '#EC8E6C'], [0.62, '#FCC48C'], [1, '#F6CDA8']]);
                drawStars(ctx, stars, frame, '255, 240, 240', 0.45);
                haze(ctx, sun.x, sun.y, width * 0.5 + 160, height * 0.42, '255, 214, 150', 0.6);
                drawClouds(ctx, clouds, frame, width, height, '255, 176, 158', 0.3);
                glow(ctx, sun.x, sun.y, 170 * s, '255, 244, 214', 0.75);
                ctx.fillStyle = '#FFF6DF';
                ctx.beginPath();
                ctx.arc(sun.x, sun.y, 44 * s, 0, TAU);
                ctx.fill();

                fillUnder(ctx, hills[0][0], height, hills[0][1]);
                // the city, far and pale, with its pyramid
                ctx.fillStyle = '#A56F8A';
                for (const t of towers) ctx.fillRect(width * t.x, height * (0.625 - t.h), width * t.w + 0.8, height * (0.06 + t.h));
                ctx.beginPath();
                ctx.moveTo(width * 0.868, height * 0.63);
                ctx.lineTo(width * 0.875, height * 0.53);
                ctx.lineTo(width * 0.882, height * 0.63);
                ctx.fill();
                drawFog(ctx, fog[0], frame, '255, 222, 200', 0.5);
                fillUnder(ctx, hills[1][0], height, linear(ctx, 0, height * 0.6, 0, height * 0.76, [[0, hills[1][1]], [1, '#D79A96']]));
                drawFog(ctx, fog[1], frame, '255, 216, 198', 0.42);

                // the far tower, then everything the cables carry
                drawTower(ctx, far.x, far.top, height * 0.8, far.w, '#D8604A', '#A8434A');
                ctx.strokeStyle = 'rgba(150, 48, 50, 0.75)';
                for (const [x, y0, y1, w] of hangers) {
                    ctx.lineWidth = w * s;
                    ctx.beginPath();
                    ctx.moveTo(x, y0);
                    ctx.lineTo(x, y1);
                    ctx.stroke();
                }
                ctx.beginPath();
                for (let i = 1; i < 14; i += 1) {
                    const x = near.x * (i / 14);
                    const t = x / near.x;
                    const y = lerp(deckNear - height * 0.14, near.top, t ** 1.7);
                    ctx.moveTo(x, y);
                    ctx.lineTo(x, deckAt(x));
                }
                ctx.lineWidth = 1.2 * s;
                ctx.stroke();
                ctx.strokeStyle = '#B4433F';
                ctx.lineWidth = 4 * s;
                ctx.beginPath();
                cable(ctx, 0);
                ctx.stroke();
                ctx.strokeStyle = 'rgba(255, 176, 128, 0.8)';
                ctx.lineWidth = 1.1 * s;
                ctx.beginPath();
                cable(ctx, -1.6 * s);
                ctx.stroke();
                // the deck narrows toward the far shore
                const edge = (x) => deckAt(x);
                ctx.fillStyle = '#8E3340';
                ctx.beginPath();
                ctx.moveTo(-10, edge(-10));
                ctx.lineTo(width + 10, edge(width + 10));
                ctx.lineTo(width + 10, edge(width + 10) + 5 * s);
                ctx.lineTo(-10, edge(-10) + 21 * s);
                ctx.fill();
                ctx.strokeStyle = '#EE8160';
                ctx.lineWidth = 2 * s;
                ctx.beginPath();
                ctx.moveTo(-10, edge(-10));
                ctx.lineTo(width + 10, edge(width + 10));
                ctx.stroke();

                haze(ctx, far.x, height * 0.81, 190 * s, 74 * s, '250, 212, 198', 1);
                haze(ctx, far.x, height * 0.82, 230 * s, 60 * s, '250, 212, 198', 1);
                drawFog(ctx, fog[2], frame, '255, 218, 204', 0.7);
                fillUnder(ctx, headland, height, linear(ctx, 0, height * 0.6, 0, height * 0.95, [[0, '#4A2A48'], [1, '#8A5A6E']]));
                drawTower(ctx, near.x, near.top, height * 1.02, near.w, '#EA6A48', '#A33C42');
                for (const t of [near, far]) glow(ctx, t.x, t.top - 5 * s, 22 * s, '255, 96, 80', 0.35 + 0.3 * Math.sin(frame * 0.03));
                drawFog(ctx, fog[3], frame, '255, 226, 214', 0.62);
                drawFog(ctx, fog[4], frame, '255, 236, 226', 0.8);
                vignette(ctx, width, height, '40, 14, 44', 0.35);
            },
        };
    },
};
