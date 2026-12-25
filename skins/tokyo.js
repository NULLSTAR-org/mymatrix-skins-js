/**
 * Tokyo skin: a clear spring night, drawn from scratch. The tower glows like a lantern over layer on layer of dim
 * city, the mountain sleeps far behind under a big pale moon, and a cherry branch in bloom leans in from the corner,
 * letting go of a petal now and then. The river below keeps all the lights.
 */

import { rng, TAU, lerp, clamp, glow, haze, linear, disc, skyGradient, makeStars, drawStars, makeClouds, drawClouds, makeSkyline, drawSkyline, makeGlints,
    drawGlints, wrap, vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 40,
    label: 'tokyo',
    wallpaper: 'tokyo nights',
    font: 'mono',
    palette: { bg: '#07071C', bg2: '#1B1846', surface: '#0D0B26', text: '#F2EEFA', accent: '#FF4FA3', accent2: '#3FE6FF' },
};

const spread = (t) => 0.005 + 0.15 * (1 - t) ** 2.5 + 0.02 * (1 - t);

function drawTower(ctx, x, foot, tall) {
    const color = linear(ctx, 0, foot - tall, 0, foot, [[0, '#FFE9D2'], [0.35, '#FFAE72'], [0.75, '#FF7A45'], [1, '#E2512F']]);
    ctx.fillStyle = 'rgba(150, 48, 44, 0.86)';
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, tall * 0.004);
    ctx.beginPath();
    for (let i = 0; i <= 40; i += 1) ctx.lineTo(x - spread(i / 40) * tall, foot - (i / 40) * tall);
    for (let i = 40; i >= 0; i -= 1) ctx.lineTo(x + spread(i / 40) * tall, foot - (i / 40) * tall);
    // the open arch between its feet
    ctx.lineTo(x + spread(0) * tall * 0.62, foot);
    ctx.quadraticCurveTo(x, foot - tall * 0.2, x - spread(0) * tall * 0.62, foot);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = Math.max(0.5, tall * 0.0017);
    ctx.beginPath();
    for (let t = 0.13; t < 0.9;) {
        const next = t + 0.012 + 0.03 * (1 - t);
        const a = spread(t) * tall;
        const b = spread(next) * tall;
        const [y0, y1] = [foot - t * tall, foot - next * tall];
        ctx.moveTo(x - a, y0);
        ctx.lineTo(x + b, y1);
        ctx.moveTo(x + a, y0);
        ctx.lineTo(x - b, y1);
        ctx.lineTo(x + b, y1);
        t = next;
    }
    ctx.stroke();
    ctx.fillStyle = '#FFF1DF';
    for (const [t, wide, thick] of [[0.41, 1.5, 0.034], [0.69, 1.9, 0.016]]) {
        const half = spread(t) * tall * wide;
        ctx.fillRect(x - half, foot - (t + thick) * tall, half * 2, thick * tall);
        ctx.fillStyle = 'rgba(196, 74, 46, 0.7)';
        ctx.fillRect(x - half, foot - (t + thick * 0.55) * tall, half * 2, thick * tall * 0.22);
        ctx.fillStyle = '#FFF1DF';
    }
    ctx.fillRect(x - tall * 0.0022, foot - tall * 1.09, tall * 0.0044, tall * 0.1);
}

function drawBlossom(ctx, x, y, r, turn, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
        const a = turn + (i / 5) * TAU;
        const px = x + Math.cos(a) * r * 0.58;
        const py = y + Math.sin(a) * r * 0.58;
        ctx.moveTo(px, py);
        ctx.ellipse(px, py, r * 0.56, r * 0.4, a, 0, TAU);
    }
    ctx.fill();
    disc(ctx, x, y, r * 0.2, '#D9487F');
}

export default {
    create({ width, height }) {
        const random = rng(333);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const river = height * 0.83;
        const tx = width * (phone ? 0.68 : 0.7);
        const tall = Math.min(height * 0.56, width * 1.1);
        const moon = { x: width * (phone ? 0.36 : 0.45), y: height * (phone ? 0.32 : 0.3), r: 74 * s };
        const fuji = { x: width * (phone ? 0.3 : 0.4), y: height * 0.5, half: Math.max(width * 0.3, 260) };
        const stars = makeStars(random, width, height, { count: 90, share: 0.5, maxSize: 0.8 });
        const clouds = makeClouds(random, 6, 0.36, 0.62, { size: 1.2 });
        const glints = makeGlints(random, 90);
        const moonGlints = makeGlints(random, 40);
        const layers = [
            { row: makeSkyline(random, width, { minW: 14 * s, maxW: 36 * s, minH: 50 * s, maxH: 135 * s, lit: 0.1, cell: 6 }), y: 0, fill: '#3A3272',
                light: '255, 190, 210', a: 0.45 },
            { row: makeSkyline(random, width, { minW: 24 * s, maxW: 54 * s, minH: 38 * s, maxH: 128 * s, lit: 0.14, cell: 7 }), y: 0, fill: '#221F54',
                light: '255, 206, 168', a: 0.65 },
            { row: makeSkyline(random, width, { minW: 36 * s, maxW: 84 * s, minH: 20 * s, maxH: 74 * s, lit: 0.18, cell: 8 }), y: 0, fill: '#100F33',
                light: '255, 214, 160', a: 0.85 },
        ];
        // the branch: a bough with twigs, and blossoms gathered along them
        const reach = clamp(width * 0.42, 210, 640);
        const bough = (t) => [lerp(-20, reach, t), height * 0.05 + Math.sin(t * 2.6) * 70 * s + t * 40 * s];
        const twigs = Array.from({ length: 13 }, (_, i) => {
            const t = 0.08 + i * 0.072;
            const [x, y] = bough(t);
            const long = (42 + random() * 60) * s * (1.2 - t * 0.5);
            const a = (i % 2 ? 0.95 : -0.35) + random() * 0.4;
            return [x, y, x + Math.cos(a) * long, y + Math.sin(a) * long];
        });
        const blossoms = [];
        const colors = ['#FFE3EE', '#FFC9DE', '#FFB0CE', '#F48FB9'];
        const grow = (x, y, n, out) => {
            for (let i = 0; i < n; i += 1) {
                blossoms.push({ x: x + (random() - 0.5) * out, y: y + (random() - 0.5) * out * 0.8, r: (4.5 + random() * 5) * s, turn: random() * TAU,
                    color: colors[Math.floor(random() * 4)] });
            }
        };
        for (const [x0, y0, x1, y1] of twigs) {
            grow(x1, y1, 9, 44 * s);
            grow((x0 + x1) / 2, (y0 + y1) / 2, 5, 34 * s);
            grow(x0, y0, 3, 36 * s);
        }
        grow(...bough(1), 12, 46 * s);
        blossoms.sort((a, b) => a.r - b.r);
        const petals = Array.from({ length: 26 }, () => ({ x: random() * width, y: random() * height, r: (2.4 + random() * 2.6) * s, fall: 0.25 + random() * 0.35,
            phase: random() * TAU }));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, river, [[0, '#080A26'], [0.35, '#17184C'], [0.62, '#3B2F78'], [0.82, '#8A4F92'], [1, '#E08AA2']]);
                drawStars(ctx, stars, frame, '225, 225, 255', 0.7);
                haze(ctx, moon.x, moon.y, 330 * s, 330 * s, '214, 208, 255', 0.38);
                disc(ctx, moon.x, moon.y, moon.r, linear(ctx, moon.x - moon.r, moon.y - moon.r, moon.x + moon.r, moon.y + moon.r, [[0, '#FFFDF4'], [1, '#E9DDF2']]));
                for (const [dx, dy, r] of [[-0.3, -0.2, 0.34], [0.26, 0.1, 0.26], [-0.08, 0.42, 0.22], [0.36, -0.36, 0.16]]) {
                    haze(ctx, moon.x + dx * moon.r, moon.y + dy * moon.r, r * moon.r * 1.3, r * moon.r * 1.1, '172, 156, 204', 0.4);
                }

                // the mountain: one long quiet curve with snow running down it
                const { x, y, half } = fuji;
                const slope = (side) => [x + side * half * 0.42, lerp(y, river, 0.62), x + side * half * 1.3, river];
                ctx.beginPath();
                ctx.moveTo(x - half * 1.3, river);
                ctx.quadraticCurveTo(slope(-1)[0], slope(-1)[1], x - half * 0.085, y);
                ctx.quadraticCurveTo(x, y + 7 * s, x + half * 0.085, y);
                ctx.quadraticCurveTo(slope(1)[0], slope(1)[1], x + half * 1.3, river);
                ctx.closePath();
                ctx.save();
                ctx.clip();
                ctx.fillStyle = linear(ctx, 0, y, 0, river, [[0, '#5A4E9C'], [0.5, '#6A4C94'], [1, '#A5618F']]);
                ctx.fillRect(0, y - 10, width, river - y + 10);
                ctx.fillStyle = linear(ctx, 0, y, 0, y + 96 * s, [[0, '#F3EDFF'], [0.55, 'rgba(214, 202, 246, 0.9)'], [1, 'rgba(170, 152, 220, 0.2)']]);
                ctx.beginPath();
                ctx.moveTo(x - half * 0.5, y - 10);
                for (let i = 0; i <= 24; i += 1) ctx.lineTo(x + lerp(-0.45, 0.45, i / 24) * half, y + (i % 2 ? 92 - (i % 5) * 9 : 46 + (i % 7) * 4) * s);
                ctx.lineTo(x + half * 0.5, y - 10);
                ctx.fill();
                ctx.restore();
                drawClouds(ctx, clouds, frame, width, height, '226, 150, 190', 0.24);

                for (const [i, l] of layers.entries()) {
                    if (i === 2) {
                        haze(ctx, tx, river - tall * 0.42, tall * 0.5, tall * 0.62, '255, 132, 84', 0.42);
                        drawTower(ctx, tx, river, tall);
                    }
                    drawSkyline(ctx, l.row, river, l.fill, frame, l.light, l.a, 1.9 * s);
                    if (i < 2) haze(ctx, width / 2, river, width * 0.8, 74 * s, '224, 120, 164', 0.26);
                }
                const blink = 0.25 + 0.55 * Math.max(0, Math.sin(frame * 0.035));
                glow(ctx, tx, river - tall * 1.09, 15 * s, '255, 90, 90', blink);

                ctx.fillStyle = linear(ctx, 0, river, 0, height, [[0, '#0D0C2C'], [0.2, '#2A2358'], [1, '#090920']]);
                ctx.fillRect(0, river, width, height - river);
                haze(ctx, tx, river + height * 0.07, 80 * s, height * 0.15, '255, 124, 76', 0.55);
                drawGlints(ctx, glints, frame, { x: tx, y0: river + 3, y1: height, near: 26 * s, far: 110 * s, color: '255, 170, 120', alpha: 0.75 });
                drawGlints(ctx, moonGlints, frame, { x: moon.x, y0: river + 3, y1: height, near: 40 * s, far: 130 * s, color: '216, 206, 255', alpha: 0.45 });

                // the branch sways a hair's breadth
                ctx.save();
                ctx.rotate(Math.sin(frame * 0.008) * 0.006);
                ctx.strokeStyle = '#4A2F4C';
                ctx.lineCap = 'round';
                for (let i = 0; i < 24; i += 1) {
                    ctx.lineWidth = lerp(11, 2, i / 24) * s;
                    ctx.beginPath();
                    ctx.moveTo(...bough(i / 24));
                    ctx.lineTo(...bough((i + 1) / 24));
                    ctx.stroke();
                }
                ctx.lineWidth = 2 * s;
                ctx.beginPath();
                for (const [x0, y0, x1, y1] of twigs) {
                    ctx.moveTo(x0, y0);
                    ctx.quadraticCurveTo((x0 + x1) / 2 + 6 * s, (y0 + y1) / 2 - 6 * s, x1, y1);
                }
                ctx.stroke();
                for (const b of blossoms) drawBlossom(ctx, b.x, b.y, b.r, b.turn, b.color);
                ctx.restore();

                for (const p of petals) {
                    const py = wrap(p.y + frame * p.fall, height, 20);
                    const px = wrap(p.x + frame * p.fall * 0.7 + Math.sin(frame * 0.015 + p.phase) * 22, width, 20);
                    ctx.fillStyle = 'rgba(255, 200, 222, 0.8)';
                    ctx.beginPath();
                    ctx.ellipse(px, py, p.r, p.r * (0.3 + 0.35 * Math.abs(Math.sin(frame * 0.02 + p.phase))), p.phase + frame * 0.012, 0, TAU);
                    ctx.fill();
                }
                vignette(ctx, width, height, '4, 4, 22', 0.4);
            },
        };
    },
};
