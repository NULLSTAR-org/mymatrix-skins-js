/**
 * The berlin skin: a quiet winter night in the city, drawn from scratch. The gate stands lit from below with its four
 * horses, mirrored in the wet stone of the square; behind it the television tower disappears into low cloud, blinking
 * slowly, and light snow comes down through the lamplight.
 */

import { rng, TAU, lerp, clamp, glow, haze, linear, disc, skyGradient, makeClouds, drawClouds, makeSkyline, drawSkyline, wrap, vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 45,
    label: 'berlin',
    wallpaper: 'berlin after dark',
    font: 'geometric',
    palette: { bg: '#0E1216', bg2: '#28343C', surface: '#13181D', text: '#F0F1EC', accent: '#FFD60A', accent2: '#FF6B97' },
};

const AMBER = '255, 200, 112';

// The gate, `w` wide, standing on y = 0 around x = 0 (drawn twice: once upside down for the wet square).
function drawGate(ctx, w, frame) {
    const h = w * 0.44;
    const stone = linear(ctx, 0, -h, 0, 0, [[0, '#B98548'], [0.45, '#E9B768'], [1, '#FFE3A8']]);
    // the passages glow behind the columns
    ctx.fillStyle = linear(ctx, 0, -h * 0.72, 0, 0, [[0, '#2A1E1C'], [0.6, '#6B4322'], [1, '#B87632']]);
    ctx.fillRect(-w * 0.46, -h * 0.74, w * 0.92, h * 0.74);
    for (let i = 0; i < 6; i += 1) {
        const x = lerp(-0.43, 0.43, i / 5) * w;
        const half = w * 0.029;
        ctx.fillStyle = linear(ctx, x - half, 0, x + half, 0, [[0, '#8A5A2E'], [0.35, '#FFE0A0'], [0.7, '#D79C52'], [1, '#70451F']]);
        ctx.beginPath();
        ctx.moveTo(x - half, 0);
        ctx.lineTo(x - half * 0.84, -h * 0.7);
        ctx.lineTo(x + half * 0.84, -h * 0.7);
        ctx.lineTo(x + half, 0);
        ctx.fill();
        ctx.fillStyle = 'rgba(96, 56, 22, 0.32)';
        for (const f of [-0.45, -0.05, 0.35, 0.68]) ctx.fillRect(x + half * f, -h * 0.68, Math.max(0.5, w * 0.0022), h * 0.66);
        ctx.fillStyle = stone;
        ctx.fillRect(x - half * 1.25, -h * 0.725, half * 2.5, h * 0.03);
        ctx.fillRect(x - half * 1.3, -h * 0.03, half * 2.6, h * 0.03);
    }
    ctx.fillStyle = stone;
    ctx.fillRect(-w * 0.485, -h * 0.79, w * 0.97, h * 0.065);
    ctx.fillRect(-w * 0.475, -h * 0.87, w * 0.95, h * 0.08);
    ctx.fillRect(-w * 0.5, -h * 0.89, w, h * 0.026);
    ctx.fillRect(-w * 0.27, -h, w * 0.54, h * 0.115);
    ctx.fillRect(-w * 0.285, -h * 1.012, w * 0.57, h * 0.022);
    ctx.fillStyle = 'rgba(90, 52, 20, 0.35)';
    ctx.beginPath();
    for (let i = 0; i < 27; i += 1) ctx.rect(lerp(-0.465, 0.455, i / 26) * w, -h * 0.858, w * 0.011, h * 0.055);
    ctx.fill();

    // four horses abreast, the chariot and its rider with a staff
    const u = w * 0.0125;
    ctx.fillStyle = '#4E8678';
    ctx.strokeStyle = '#4E8678';
    ctx.lineWidth = u * 0.62;
    ctx.lineCap = 'round';
    const y = -h * 1.012;
    for (const [i, x] of [-7, -2.8, 2.8, 7].entries()) {
        const face = i < 2 ? -1 : 1;
        ctx.save();
        ctx.translate(x * u, y);
        ctx.scale(face, 1);
        ctx.beginPath();
        ctx.ellipse(0, -4.6 * u, 1.75 * u, 1.15 * u, -0.25, 0, TAU);
        ctx.moveTo(0.7 * u, -5.2 * u);
        ctx.quadraticCurveTo(1.3 * u, -7.8 * u, 2.1 * u, -8.3 * u);
        ctx.lineTo(3.4 * u, -7 * u);
        ctx.lineTo(2.5 * u, -6.7 * u);
        ctx.quadraticCurveTo(2 * u, -5.4 * u, 1.7 * u, -4.4 * u);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-1.2 * u, -4 * u);
        ctx.lineTo(-1.5 * u, 0);
        ctx.moveTo(-0.6 * u, -4 * u);
        ctx.lineTo(-0.5 * u, 0);
        ctx.moveTo(1 * u, -4 * u);
        ctx.lineTo(1.1 * u, 0);
        ctx.moveTo(1.4 * u, -4.4 * u);
        ctx.lineTo(2.7 * u, -3 * u);
        ctx.lineTo(2.4 * u, -1.8 * u);
        ctx.stroke();
        ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(-1.5 * u, y);
    ctx.lineTo(-1 * u, y - 8 * u);
    ctx.lineTo(1 * u, y - 8 * u);
    ctx.lineTo(1.5 * u, y);
    ctx.fill();
    disc(ctx, 0, y - 9 * u, 0.85 * u, '#5E9A8A');
    ctx.beginPath();
    ctx.moveTo(-0.8 * u, y - 7.6 * u);
    ctx.quadraticCurveTo(-3.4 * u, y - 11 * u, -3 * u, y - 5 * u);
    ctx.lineTo(-0.8 * u, y - 5 * u);
    ctx.fill();
    ctx.lineWidth = u * 0.42;
    ctx.beginPath();
    ctx.moveTo(1.9 * u, y - 3 * u);
    ctx.lineTo(1.9 * u, y - 14.4 * u);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1.9 * u, y - 12.6 * u, 1.1 * u, 0, TAU);
    ctx.stroke();
    haze(ctx, 0, -h * 0.15, w * 0.56, h * 0.6, AMBER, 0.26 + 0.02 * Math.sin(frame * 0.01));
}

function drawTower(ctx, x, foot, tall, frame, s) {
    const steel = (half) => linear(ctx, x - half, 0, x + half, 0, [[0, '#2E3E4A'], [0.38, '#9FB3BD'], [1, '#26333D']]);
    ctx.fillStyle = steel(tall * 0.016);
    ctx.beginPath();
    ctx.moveTo(x - tall * 0.024, foot);
    ctx.quadraticCurveTo(x - tall * 0.0125, foot - tall * 0.16, x - tall * 0.0095, foot - tall * 0.58);
    ctx.lineTo(x + tall * 0.0095, foot - tall * 0.58);
    ctx.quadraticCurveTo(x + tall * 0.0125, foot - tall * 0.16, x + tall * 0.024, foot);
    ctx.fill();
    const r = tall * 0.047;
    const cy = foot - tall * 0.62;
    haze(ctx, x, cy, r * 5, r * 5, '176, 206, 224', 0.26);
    const ball = ctx.createRadialGradient(x - r * 0.35, cy - r * 0.4, r * 0.1, x, cy, r);
    for (const [at, c] of [[0, '#F4FAFC'], [0.35, '#A9BDC8'], [0.8, '#55687A'], [1, '#334353']]) ball.addColorStop(at, c);
    disc(ctx, x, cy, r, ball);
    ctx.fillStyle = '#1D2831';
    ctx.fillRect(x - r * 0.985, cy + r * 0.02, r * 1.97, r * 0.26);
    ctx.fillStyle = `rgba(${AMBER}, 0.95)`;
    ctx.beginPath();
    for (let i = 0; i < 13; i += 1) ctx.rect(x + r * lerp(-0.9, 0.84, i / 12), cy + r * 0.08, r * 0.07, r * 0.13);
    ctx.fill();
    ctx.fillStyle = steel(tall * 0.007);
    ctx.fillRect(x - tall * 0.0065, foot - tall * 0.75, tall * 0.013, tall * 0.085);
    for (let i = 0; i < 9; i += 1) {
        const t = 0.75 + i * 0.026;
        ctx.fillStyle = i % 2 ? '#D8DEE2' : '#B2453F';
        const half = tall * lerp(0.0045, 0.0014, i / 8);
        ctx.fillRect(x - half, foot - tall * (t + 0.0265), half * 2, tall * 0.027);
    }
    const blink = 0.3 + 0.6 * Math.max(0, Math.sin(frame * 0.03));
    glow(ctx, x, foot - tall * 0.99, 26 * s, '255, 82, 82', blink);
    glow(ctx, x, foot - tall * 0.75, 14 * s, '255, 82, 82', blink * 0.7);
}

export default {
    create({ width, height }) {
        const random = rng(1989);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const ground = height * 0.8;
        const gate = { x: width * (phone ? 0.43 : 0.36), w: Math.min(width * (phone ? 0.76 : 0.36), height * 0.62) };
        const tower = { x: width * (phone ? 0.84 : 0.755), tall: height * 0.7 };
        const clouds = makeClouds(random, 8, 0.03, 0.42, { size: 1.6, speed: 0.08 });
        const back = makeSkyline(random, width, { minW: 40 * s, maxW: 100 * s, minH: 40 * s, maxH: 84 * s, lit: 0.08, cell: 9 });
        const front = makeSkyline(random, width, { minW: 60 * s, maxW: 130 * s, minH: 28 * s, maxH: 56 * s, lit: 0.13, cell: 10 });
        // bare linden trees on both sides of the square: branches that split five times
        const trees = [];
        const branch = (list, x, y, a, long, depth) => {
            const [ex, ey] = [x + Math.cos(a) * long, y + Math.sin(a) * long];
            list.push([x, y, ex, ey, depth]);
            if (depth > 5) return;
            for (const turn of [-0.42, 0.36]) branch(list, ex, ey, a + turn + (random() - 0.5) * 0.35, long * (0.68 + random() * 0.14), depth + 1);
        };
        for (const u of phone ? [-0.02, 1.02] : [0.03, 0.115, 0.61, 0.9, 0.985]) {
            const list = [];
            branch(list, width * u, ground + 8 * s, -Math.PI / 2 + (random() - 0.5) * 0.12, (46 + random() * 16) * s, 0);
            trees.push(list);
        }
        const lamps = phone ? [0.05, 0.95] : [0.075, 0.57, 0.655, 0.94];
        const snow = Array.from({ length: 150 }, () => ({ x: random() * width, y: random() * height, z: random(), phase: random() * TAU }));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, ground, [[0, '#0B1118'], [0.4, '#182530'], [0.75, '#324452'], [1, '#6A6C6A']]);
                haze(ctx, gate.x, ground, width * 0.45 + 160, height * 0.4, '255, 196, 120', 0.32);
                drawTower(ctx, tower.x, ground, tower.tall, frame, s);
                drawClouds(ctx, clouds, frame, width, height, '142, 164, 182', 0.2);
                drawSkyline(ctx, back, ground, '#2B3A46', frame, AMBER, 0.45, 2.2 * s);
                haze(ctx, width / 2, ground, width * 0.8, 90 * s, '196, 190, 172', 0.24);
                drawSkyline(ctx, front, ground, '#1A252E', frame, AMBER, 0.75, 2.4 * s);

                // the square: wet stone holding the light
                ctx.fillStyle = linear(ctx, 0, ground, 0, height, [[0, '#3B4348'], [0.3, '#1E2A33'], [1, '#0B1117']]);
                ctx.fillRect(0, ground, width, height - ground);
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, ground, width, height - ground);
                ctx.clip();
                ctx.save();
                ctx.translate(gate.x, ground);
                ctx.scale(1, -0.86);
                ctx.globalAlpha = 0.42;
                drawGate(ctx, gate.w, frame);
                ctx.restore();
                ctx.fillStyle = linear(ctx, 0, ground, 0, height, [[0, 'rgba(14, 21, 28, 0)'], [0.75, 'rgba(12, 18, 24, 0.85)'], [1, '#0B1117']]);
                ctx.fillRect(0, ground, width, height - ground);
                // faint joints between the stones break the reflection up
                ctx.fillStyle = 'rgba(12, 18, 24, 0.34)';
                for (let i = 1; i < 16; i += 1) ctx.fillRect(0, ground + (height - ground) * (i / 16) ** 1.7, width, lerp(0.8, 3.2, i / 16));
                ctx.restore();
                haze(ctx, gate.x, ground + 3, gate.w * 0.8, 26 * s, AMBER, 0.45);

                ctx.save();
                ctx.translate(gate.x, ground);
                drawGate(ctx, gate.w, frame);
                ctx.restore();

                ctx.strokeStyle = '#121A21';
                ctx.lineCap = 'round';
                for (const list of trees) {
                    for (let d = 0; d <= 6; d += 1) {
                        ctx.lineWidth = Math.max(0.5, 5.4 * 0.62 ** d * s);
                        ctx.beginPath();
                        for (const [x0, y0, x1, y1, depth] of list) {
                            if (depth !== d) continue;
                            ctx.moveTo(x0, y0);
                            ctx.lineTo(x1, y1);
                        }
                        ctx.stroke();
                    }
                }
                for (const u of lamps) {
                    const x = width * u;
                    const top = ground - 66 * s;
                    ctx.fillStyle = '#0E151B';
                    ctx.fillRect(x - s, top, 2 * s, 74 * s);
                    glow(ctx, x, top, 56 * s, AMBER, 0.5);
                    disc(ctx, x, top, 3.6 * s, '#FFF0CB');
                    haze(ctx, x, ground + 60 * s, 12 * s, 58 * s, AMBER, 0.32);
                }
                for (const f of snow) {
                    const y = wrap(f.y + frame * lerp(0.22, 0.75, f.z), height, 10);
                    const x = wrap(f.x + frame * lerp(0.05, 0.2, f.z) + Math.sin(frame * 0.012 + f.phase) * 14, width, 10);
                    disc(ctx, x, y, lerp(0.6, 1.9, f.z), `rgba(240, 246, 250, ${lerp(0.3, 0.75, f.z)})`);
                }
                vignette(ctx, width, height, '4, 8, 12', 0.45);
            },
        };
    },
};
