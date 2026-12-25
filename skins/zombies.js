/**
 * Zombies skin: the last hour of the night in an old cemetery, drawn from scratch. A pale green moon burns through
 * thick mist, and between the bare trees, one behind the other, slow figures come walking out of it. Wrought iron
 * gates stand open in front, crows wait on the branches, and nothing in the picture is in a hurry.
 */

import { rng, TAU, lerp, clamp, haze, linear, disc, skyGradient, makeStars, drawStars, makeClouds, drawClouds, makeRidge, fillUnder, wrap,
    vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 160,
    label: 'zombies',
    wallpaper: 'zombie night',
    font: 'pixel',
    palette: { bg: '#070B06', bg2: '#1A2A12', surface: '#0D140B', text: '#E4F0D8', accent: '#8BE04E', accent2: '#D93A3A' },
};

// A bare tree as strokes [x0, y0, x1, y1, depth], crooked and splitting.
function growTree(random, x, y, tall, lean) {
    const list = [];
    const grow = (x0, y0, a, long, depth) => {
        const mid = a + (random() - 0.5) * 0.5;
        const [mx, my] = [x0 + Math.cos(a) * long * 0.5, y0 + Math.sin(a) * long * 0.5];
        const [x1, y1] = [mx + Math.cos(mid) * long * 0.5, my + Math.sin(mid) * long * 0.5];
        list.push([x0, y0, mx, my, depth], [mx, my, x1, y1, depth + 0.5]);
        if (depth > 4) return;
        const kids = depth < 2 ? 3 : 2;
        for (let i = 0; i < kids; i += 1) grow(x1, y1, mid + lerp(-0.75, 0.75, (i + random() * 0.5) / (kids - 0.5)), long * (0.58 + random() * 0.2), depth + 1);
    };
    grow(x, y, -Math.PI / 2 + lean, tall * 0.34, 0);
    return list;
}

function drawTree(ctx, list, thick) {
    ctx.lineCap = 'round';
    for (let d = 0; d < 6; d += 0.5) {
        ctx.lineWidth = Math.max(0.5, thick * 0.6 ** d);
        ctx.beginPath();
        for (const [x0, y0, x1, y1, depth] of list) {
            if (depth !== d) continue;
            ctx.moveTo(x0, y0);
            ctx.lineTo(x1, y1);
        }
        ctx.stroke();
    }
}

// One walker of height h, feet at (x, y): dragging a leg, head to one side, arms hanging or half raised.
function drawWalker(ctx, w, x, y, h, frame, eyes) {
    const step = Math.sin(frame * 0.022 * w.pace + w.phase);
    const sway = Math.sin(frame * 0.011 * w.pace + w.phase) * h * 0.022;
    const dir = w.dir;
    const hip = [x + sway * 0.4, y - h * 0.46];
    const neck = [x + sway + dir * h * 0.05, y - h * 0.8];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = h * 0.078;
    ctx.beginPath();
    for (const side of [1, -1]) {
        const foot = x + side * step * h * 0.11 + side * h * 0.03;
        ctx.moveTo(hip[0] + side * h * 0.03, hip[1]);
        ctx.lineTo((hip[0] + foot) / 2 + dir * h * 0.03, y - h * 0.22);
        ctx.lineTo(foot, y - Math.max(0, side * step) * h * 0.02);
        ctx.lineTo(foot + dir * h * 0.05, y);
    }
    ctx.stroke();
    // a torn coat
    ctx.beginPath();
    ctx.moveTo(neck[0] - h * 0.115, neck[1] + h * 0.035);
    ctx.quadraticCurveTo(neck[0], neck[1] - h * 0.03, neck[0] + h * 0.115, neck[1] + h * 0.035);
    ctx.lineTo(hip[0] + h * 0.1, hip[1] + h * 0.07);
    ctx.lineTo(hip[0] + h * 0.055, hip[1] + h * 0.03);
    ctx.lineTo(hip[0] + h * 0.02, hip[1] + h * 0.13);
    ctx.lineTo(hip[0] - h * 0.04, hip[1] + h * 0.05);
    ctx.lineTo(hip[0] - h * 0.1, hip[1] + h * 0.15);
    ctx.fill();
    // arms: loose sleeves that narrow to a limp hand
    ctx.beginPath();
    for (const side of [1, -1]) {
        const reach = side > 0 ? w.reach : w.reach * 0.45;
        const swing = Math.sin(frame * 0.017 + w.phase + side) * 0.05;
        const upper = Math.PI / 2 - dir * (reach * 0.95 + 0.08 * side) + swing;
        const fore = upper - dir * reach * 0.35 + swing;
        const [sx, sy] = [neck[0] + side * h * 0.085, neck[1] + h * 0.05];
        const [ex, ey] = [sx + Math.cos(upper) * h * 0.165, sy + Math.sin(upper) * h * 0.165];
        const [hx, hy] = [ex + Math.cos(fore) * h * 0.14, ey + Math.sin(fore) * h * 0.14];
        const [nx, ny] = [Math.cos(upper + Math.PI / 2), Math.sin(upper + Math.PI / 2)];
        ctx.moveTo(sx + nx * h * 0.034, sy + ny * h * 0.034);
        ctx.quadraticCurveTo(ex + nx * h * 0.03, ey + ny * h * 0.03, hx + nx * h * 0.022, hy + ny * h * 0.022);
        ctx.lineTo(hx + Math.cos(fore + dir * 0.9) * h * 0.06, hy + Math.sin(fore + dir * 0.9) * h * 0.06);
        ctx.lineTo(hx - nx * h * 0.014, hy - ny * h * 0.014);
        ctx.quadraticCurveTo(ex - nx * h * 0.026, ey - ny * h * 0.026, sx - nx * h * 0.034, sy - ny * h * 0.034);
        ctx.closePath();
    }
    ctx.fill('nonzero');
    ctx.save();
    ctx.translate(neck[0] + w.tilt * h * 0.05, neck[1] - h * 0.07);
    ctx.rotate(w.tilt * 0.5 + step * 0.04);
    ctx.beginPath();
    ctx.ellipse(0, 0, h * 0.054, h * 0.07, 0, 0, TAU);
    ctx.rect(-h * 0.024, h * 0.03, h * 0.048, h * 0.07);
    ctx.fill();
    ctx.restore();
    if (eyes) {
        const [ex, ey] = [neck[0] + w.tilt * h * 0.05 + dir * h * 0.016, neck[1] - h * 0.08];
        for (const dx of [-0.017, 0.017]) disc(ctx, ex + dx * h, ey, h * 0.0075, 'rgba(222, 255, 160, 0.85)');
    }
}

export default {
    create({ width, height }) {
        const random = rng(1968);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const moon = { x: width * (phone ? 0.52 : 0.56), y: height * 0.34, r: 88 * s };
        const stars = makeStars(random, width, height, { count: 50, share: 0.35, maxSize: 0.7 });
        const clouds = makeClouds(random, 8, 0.14, 0.5, { size: 1.5, speed: 0.08 });
        const near = Math.max(s, 0.62);

        // four planes, each paler the farther it is: ground line, color, trees, graves, walkers
        const planes = [
            { y: 0.66, color: '#6E8B62', size: 62, trees: [0.08, 0.3, 0.47, 0.78, 0.95], tall: 200, walkers: 7, graves: 0 },
            { y: 0.735, color: '#486443', size: 104, trees: [0.18, 0.7], tall: 330, walkers: 5, graves: 9 },
            { y: 0.825, color: '#283D28', size: 168, trees: [], tall: 0, walkers: 3, graves: 7 },
        ].map((p, i) => {
            const base = p.y * height;
            const ground = makeRidge(random, width, base + 10 * s, 20 * s, { rough: 0.45, detail: 5 });
            const count = phone ? Math.ceil(p.walkers * 0.6) : p.walkers;
            return {
                ...p, base, ground, speed: 0.045 + i * 0.035,
                trees: p.trees.filter((_, n) => !phone || n % 2 === 0).map((u) => growTree(random, u * width, base + 8 * s, p.tall * near, (random() - 0.5) * 0.24)),
                graves: Array.from({ length: phone ? Math.ceil(p.graves / 2) : p.graves },
                    (_, n, u = (n + 0.2 + random() * 0.6) / (phone ? Math.ceil(p.graves / 2) : p.graves)) => ({ x: u * width,
                    w: (0.2 + random() * 0.07) * p.size * near, h: (0.3 + random() * 0.17) * p.size * near, lean: (random() - 0.5) * 0.2,
                    kind: Math.floor(random() * 3) })),
                walkers: Array.from({ length: count }, (_, n) => ({ x: ((n + 0.15 + random() * 0.7) / count) * width, dy: random() * 12 * s,
                    dir: random() < 0.7 ? 1 : -1, pace: 0.8 + random() * 0.4, phase: random() * TAU,
                    reach: random() < 0.45 ? 0.8 + random() * 0.45 : random() * 0.25, tilt: (random() - 0.5) * 2, tall: 0.88 + random() * 0.24 })),
            };
        });
        const fog = Array.from({ length: 4 }, (_, i) => makeClouds(random, 6, 0.6 + i * 0.085, 0.69 + i * 0.09, { size: 1.7, speed: 0.12 + i * 0.05 }));
        const front = [growTree(random, width * (phone ? -0.04 : 0.02), height * 1.02, 660 * near, 0.15), growTree(random, width * (phone ? 1.06 : 0.985),
            height * 1.02, 600 * near, -0.17)];
        // crows sit where a strong branch of the front trees ends
        const crows = front.flatMap((tree) => tree.filter(([, , x, y, d]) => d === 2.5 && x > 30 && x < width - 30 && y > 60).slice(0,
            3)).map(([, , x, y]) => ({ x, y, face: x < width / 2 ? 1 : -1, phase: random() * TAU }));

        const drawGrave = (ctx, g, y) => {
            ctx.save();
            ctx.translate(g.x, y + 4 * s);
            ctx.rotate(g.lean);
            ctx.beginPath();
            if (g.kind === 0) {
                ctx.rect(-g.w * 0.13, -g.h * 1.2, g.w * 0.26, g.h * 1.2);
                ctx.rect(-g.w * 0.46, -g.h * 0.92, g.w * 0.92, g.h * 0.2);
            } else if (g.kind === 1) {
                ctx.moveTo(-g.w / 2, 0);
                ctx.lineTo(-g.w / 2, -g.h * 0.66);
                ctx.arc(0, -g.h * 0.66, g.w / 2, Math.PI, TAU);
                ctx.lineTo(g.w / 2, 0);
            } else {
                ctx.moveTo(-g.w * 0.45, 0);
                ctx.lineTo(-g.w * 0.45, -g.h * 0.7);
                ctx.quadraticCurveTo(-g.w * 0.3, -g.h * 0.8, 0, -g.h * 1.08);
                ctx.quadraticCurveTo(g.w * 0.3, -g.h * 0.8, g.w * 0.45, -g.h * 0.7);
                ctx.lineTo(g.w * 0.45, 0);
            }
            ctx.fill();
            ctx.restore();
        };

        // iron railings with spear points, and a scrolled gate standing open in the middle
        const drawFence = (ctx) => {
            const [top, foot] = [height * 0.845, height * 0.99];
            const gap = phone ? 0.27 : 0.16;
            const [l, r] = [width * (0.5 - gap), width * (0.5 + gap)];
            ctx.strokeStyle = '#0B120B';
            ctx.fillStyle = '#0B120B';
            ctx.lineWidth = 2.1 * near;
            ctx.beginPath();
            for (const [from, to] of [[-10, l], [r, width + 10]]) {
                for (const y of [top + 14 * near, top + 21 * near, foot - 14 * near]) {
                    ctx.moveTo(from, y);
                    ctx.lineTo(to, y);
                }
            }
            const step = 17 * near;
            const spears = [];
            for (let x = l - step; x > -step; x -= step) spears.push(x);
            for (let x = r + step; x < width + step; x += step) spears.push(x);
            for (const x of spears) {
                ctx.moveTo(x, top + 2 * near);
                ctx.lineTo(x, foot);
            }
            ctx.stroke();
            ctx.beginPath();
            for (const x of spears) {
                ctx.moveTo(x, top - 9 * near);
                ctx.quadraticCurveTo(x + 5 * near, top, x, top + 5 * near);
                ctx.quadraticCurveTo(x - 5 * near, top, x, top - 9 * near);
            }
            ctx.fill();
            for (const [x, out] of [[l, 1], [r, -1]]) {
                ctx.fillRect(x - 9 * near, top - 30 * near, 18 * near, foot - top + 40 * near);
                ctx.fillRect(x - 13 * near, top - 34 * near, 26 * near, 6 * near);
                disc(ctx, x, top - 42 * near, 8 * near, '#0B120B');
                // the open leaf, seen nearly edge on
                const w = 46 * near * out;
                ctx.lineWidth = 1.9 * near;
                ctx.beginPath();
                for (let i = 1; i <= 5; i += 1) {
                    const t = i / 5;
                    ctx.moveTo(x + w * t, top - lerp(4, 34, t) * near);
                    ctx.lineTo(x + w * t, foot + t * 16 * near);
                }
                ctx.moveTo(x, top - 2 * near);
                ctx.quadraticCurveTo(x + w * 0.6, top - 8 * near, x + w, top - 36 * near);
                for (const [a, b] of [[24, 24], [62, 66]]) {
                    ctx.moveTo(x, top + a * near);
                    ctx.lineTo(x + w, top + b * near);
                }
                ctx.stroke();
                for (const t of [0.3, 0.7]) {
                    ctx.beginPath();
                    ctx.ellipse(x + w * t, top + 44 * near, 7 * near, 15 * near, 0, 0, TAU);
                    ctx.stroke();
                }
            }
        };

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#0A110D'], [0.25, '#1C2D20'], [0.48, '#4B6646'], [0.66, '#93AB78'], [1, '#6C875C']]);
                drawStars(ctx, stars, frame, '226, 240, 210', 0.4);
                const { x, y, r } = moon;
                haze(ctx, x, y, r * 6, r * 5, '222, 246, 170', 0.55);
                disc(ctx, x, y, r, linear(ctx, x - r, y - r, x + r, y + r, [[0, '#FBFFE6'], [1, '#D8EBAE']]));
                for (const [dx, dy, q] of [[-0.32, -0.22, 0.34], [0.28, 0.06, 0.28], [-0.1, 0.44, 0.22], [0.36, -0.42, 0.16]]) haze(ctx, x + dx * r, y + dy * r,
                    q * r * 1.4, q * r, '150, 176, 112', 0.4);
                drawClouds(ctx, clouds, frame, width, height, '30, 46, 32', 0.34);

                for (const [i, p] of planes.entries()) {
                    ctx.fillStyle = p.color;
                    ctx.strokeStyle = p.color;
                    for (const tree of p.trees) drawTree(ctx, tree, p.tall * near * 0.045);
                    for (const g of p.graves) drawGrave(ctx, g, p.base + 6 * s);
                    for (const w of p.walkers) {
                        const wx = wrap(w.x + w.dir * frame * p.speed * w.pace * near, width, p.size);
                        drawWalker(ctx, w, wx, p.base + 8 * s + w.dy, p.size * near * w.tall, frame, i > 0);
                        ctx.fillStyle = p.color;
                    }
                    fillUnder(ctx, p.ground, height, linear(ctx, 0, p.base - 10 * s, 0, p.base + 120 * s, [[0, p.color], [1, planes[Math.min(i + 1, 2)].color]]));
                    drawClouds(ctx, fog[i], frame, width, height, ['206, 226, 168', '176, 200, 144', '132, 160, 112'][i], [0.62, 0.5, 0.42][i]);
                }

                ctx.fillStyle = linear(ctx, 0, height * 0.86, 0, height, [[0, 'rgba(13, 21, 13, 0)'], [1, '#0B120B']]);
                ctx.fillRect(0, height * 0.86, width, height * 0.14);
                drawFence(ctx);
                ctx.strokeStyle = '#0B120B';
                for (const tree of front) drawTree(ctx, tree, 25 * near);
                for (const c of crows) {
                    const nod = Math.max(0, Math.sin(frame * 0.013 + c.phase) - 0.7) * 10 * near;
                    const u = near * 1.15;
                    ctx.fillStyle = '#0B120B';
                    ctx.beginPath();
                    ctx.ellipse(c.x, c.y - 7 * u, 5 * u, 8.5 * u, c.face * 0.5, 0, TAU);
                    ctx.moveTo(c.x - c.face * 2 * u, c.y - 4 * u);
                    ctx.lineTo(c.x - c.face * 11 * u, c.y + 7 * u);
                    ctx.lineTo(c.x - c.face * 5 * u, c.y - 8 * u);
                    ctx.moveTo(c.x + c.face * 13 * u, c.y - 15 * u + nod);
                    ctx.lineTo(c.x + c.face * 5 * u, c.y - 18.5 * u + nod);
                    ctx.lineTo(c.x + c.face * 5 * u, c.y - 13 * u + nod);
                    ctx.fill();
                    disc(ctx, c.x + c.face * 4.4 * u, c.y - 15.5 * u + nod, 4 * u, '#0B120B');
                }
                drawClouds(ctx, fog[3], frame, width, height, '150, 178, 128', 0.22);
                vignette(ctx, width, height, '4, 9, 5', 0.55);
            },
        };
    },
};
