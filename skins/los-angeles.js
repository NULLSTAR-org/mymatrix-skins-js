/**
 * The los angeles skin: a long california sunset, drawn from scratch. A big sun sinks behind the hills, where the
 * city's name stands in white letters and an observatory keeps watch. Downtown glitters in the haze, tall palms
 * sway on both sides, rivers of red and white lights flow along the freeway, and a flock of birds passes by.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, makeHills, fillHills, hillY, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 42,
    label: 'los angeles',
    wallpaper: 'palms at sunset',
    font: 'modern',
    palette: { bg: '#2B1239', bg2: '#A83F6B', surface: '#2A1337', text: '#FFF1E6', accent: '#FF8F66', accent2: '#FFD37D' },
};

function makePalm(random, x, base, h) {
    const count = 15;
    return {
        x, base, h,
        lean: (random() - 0.5) * h * 0.16,
        phase: random() * TAU,
        fronds: Array.from({ length: count }, (_, i) => ({ a: lerp(-Math.PI * 1.13, Math.PI * 0.13, i / (count - 1)), long: 0.85 + random() * 0.3 })),
    };
}

function drawPalm(ctx, { x, base, h, lean, phase, fronds }, frame) {
    const sway = Math.sin(frame * 0.012 + phase) * h * 0.012;
    const cx = x + lean + sway;
    const cy = base - h;
    ctx.strokeStyle = '#1B0B26';
    ctx.fillStyle = '#1B0B26';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2.5, h * 0.018);
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + lean * 0.1, base - h * 0.6, cx, cy);
    ctx.stroke();
    // the skirt of old leaves under the crown
    ctx.beginPath();
    ctx.ellipse(cx, cy + h * 0.035, h * 0.022, h * 0.05, 0, 0, TAU);
    ctx.fill();
    for (const [i, { a, long }] of fronds.entries()) {
        const r = h * 0.17 * long;
        const turn = a + Math.sin(frame * 0.02 + phase + i) * 0.05;
        const tx = cx + Math.cos(turn) * r;
        const ty = cy + Math.sin(turn) * r * 0.85 + r * 0.32;
        const mx = cx + Math.cos(turn) * r * 0.55;
        const my = cy + Math.sin(turn) * r * 0.85;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(mx, my - r * 0.14, tx, ty);
        ctx.quadraticCurveTo(mx, my + r * 0.12, cx, cy);
        ctx.fill();
        // leaflets
        ctx.lineWidth = Math.max(1, h * 0.0035);
        ctx.beginPath();
        for (let k = 2; k < 7; k += 1) {
            const u = k / 7;
            const px = (1 - u) * (1 - u) * cx + 2 * u * (1 - u) * mx + u * u * tx;
            const py = (1 - u) * (1 - u) * cy + 2 * u * (1 - u) * my + u * u * ty;
            ctx.moveTo(px, py);
            ctx.lineTo(px + Math.cos(turn) * r * 0.1, py + r * 0.17);
        }
        ctx.stroke();
    }
}

function drawObservatory(ctx, x, y, s) {
    ctx.fillStyle = '#F3D6C4';
    ctx.fillRect(x - s, y - s * 0.34, s * 2, s * 0.4);
    ctx.fillRect(x - s * 0.36, y - s * 0.52, s * 0.72, s * 0.5);
    ctx.fillStyle = '#5B4A5E';
    for (const [dx, dy, r] of [[-0.8, 0.34, 0.17], [0, 0.52, 0.32], [0.8, 0.34, 0.17]]) {
        ctx.beginPath();
        ctx.arc(x + dx * s, y - dy * s, r * s, Math.PI, TAU);
        ctx.fill();
    }
    ctx.fillStyle = '#FFE0A0';
    for (let k = 0; k < 7; k += 1) ctx.fillRect(x - s * 0.84 + k * s * 0.27, y - s * 0.22, s * 0.07, s * 0.16);
}

function makeDowntown(random, cx, base, size) {
    const towers = Array.from({ length: 17 }, (_, i) => {
        const u = (i / 16) * 2 - 1;
        const w = size * (0.07 + random() * 0.05);
        const h = size * (0.16 + (1 - Math.abs(u)) ** 1.2 * (0.35 + random() * 0.4));
        const lights = [];
        for (let y = 7; y < h - 5; y += 8) for (let x = 4; x < w - 4; x += 6) if (random() < 0.4) lights.push([x, y, random() * TAU]);
        return { x: cx + u * size * 0.78 - w / 2, y: base - h, w, h, lights, cap: random() };
    });
    return towers;
}

export default {
    create({ width, height }) {
        const random = rng(213);
        const phone = width < 700;
        const small = Math.min(width, height);
        const back = makeHills(random, width, height * 0.63, height * 0.055);
        const front = makeHills(random, width, height * 0.72, height * 0.04);
        const base = height * 0.83;
        const sun = { x: width * 0.5, y: height * 0.5, r: small * (phone ? 0.27 : 0.2) };
        const downtown = makeDowntown(random, width * (phone ? 0.5 : 0.62), base, small * (phone ? 0.52 : 0.36));
        const word = 'LOS ANGELES';
        const letter = clamp(width * 0.024, 13, 34);
        const signX = width * (phone ? 0.36 : 0.27);
        const palms = (phone ? [[0.05, 0.5], [0.15, 0.3], [0.94, 0.56], [0.84, 0.3]] : [[0.035, 0.62], [0.1, 0.46], [0.16, 0.27], [0.965, 0.66], [0.9, 0.5], [0.84, 0.35], [0.78, 0.27]])
            .map(([u, h]) => makePalm(random, width * u, height * 1.01, height * h * 1.1));
        const bands = Array.from({ length: 8 }, () => ({ x: random() * width, y: height * (0.1 + random() * 0.42), w: width * (0.12 + random() * 0.2) + 50, speed: 0.03 + random() * 0.06 }));
        const cars = Array.from({ length: Math.round(clamp(width / 9, 44, 170)) }, (_, i) => ({ u: random(), lane: random(), way: i % 2, speed: 0.00055 + random() * 0.0005 }));
        const birds = Array.from({ length: 9 }, (_, i) => ({ dx: -Math.abs(i - 4) * 22 + random() * 8, dy: (i - 4) * 12, phase: random() * TAU }));
        const ground = Array.from({ length: Math.round(clamp(width / 7, 60, 220)) }, () => ({
            x: random() * width,
            y: lerp(base + 4, height * 0.9, random()),
            r: 0.7 + random(),
            phase: random() * TAU,
        }));

        // The freeway: from the front of the picture, narrowing as it bends toward downtown.
        const road = (u, side) => {
            const x = lerp(width * (phone ? 0.42 : 0.36), downtown[8].x, u ** 0.75) + Math.sin(u * Math.PI) * width * 0.07;
            const half = lerp(width * (phone ? 0.3 : 0.15), 5, u ** 0.6);
            return [x + side * half, lerp(height + 6, base + 4, u ** 0.62)];
        };

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#34185A'], [0.25, '#8A2F7B'], [0.45, '#F0597A'], [0.62, '#FFA662'], [0.8, '#FFD98E']]);
                glow(ctx, sun.x, sun.y, sun.r * 2.8, '255, 226, 150', 0.5);
                const disc = ctx.createLinearGradient(0, sun.y - sun.r, 0, sun.y + sun.r);
                disc.addColorStop(0, '#FFF0A8');
                disc.addColorStop(1, '#FF7E6B');
                ctx.fillStyle = disc;
                ctx.beginPath();
                ctx.arc(sun.x, sun.y, sun.r, 0, TAU);
                ctx.fill();
                for (const { x, y, w, speed } of bands) {
                    const bx = wrap(x + frame * speed, width, w);
                    ctx.fillStyle = 'rgba(255, 190, 170, 0.2)';
                    ctx.beginPath();
                    ctx.ellipse(bx, y, w, w * 0.03, 0, 0, TAU);
                    ctx.ellipse(bx - w * 0.25, y + w * 0.035, w * 0.6, w * 0.022, 0, 0, TAU);
                    ctx.fill();
                }

                // birds in a loose arrow
                const flockX = wrap(width * 0.15 + frame * 0.5, width, 160);
                ctx.strokeStyle = '#4A1E4F';
                ctx.lineWidth = 1.8;
                ctx.lineCap = 'round';
                ctx.beginPath();
                for (const { dx, dy, phase } of birds) {
                    const bx = flockX + dx;
                    const by = height * 0.2 + dy * 0.7 + Math.sin(frame * 0.02 + phase) * 4;
                    const flap = Math.sin(frame * 0.12 + phase) * 4;
                    ctx.moveTo(bx - 8, by - flap);
                    ctx.quadraticCurveTo(bx - 3, by - 3, bx, by);
                    ctx.quadraticCurveTo(bx + 3, by - 3, bx + 8, by - flap);
                }
                ctx.stroke();

                fillHills(ctx, back, height, '#9A3F72');
                const ox = width * (phone ? 0.74 : 0.47);
                drawObservatory(ctx, ox, hillY(back, ox) + 4, small * 0.045);
                fillHills(ctx, front, height, '#6E2C60');
                // the name on the hill, each letter standing on the slope
                ctx.font = `800 ${letter}px 'Space Grotesk', system-ui, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'alphabetic';
                for (let k = 0; k < word.length; k += 1) {
                    const x = signX + (k - (word.length - 1) / 2) * letter * 0.84;
                    const y = hillY(back, x) + letter * 1.3 + (k % 3) * letter * 0.05;
                    ctx.fillStyle = 'rgba(60, 15, 55, 0.5)';
                    ctx.fillText(word[k], x + 2, y + 2);
                    ctx.fillStyle = '#FFF4EA';
                    ctx.fillText(word[k], x, y);
                }

                for (const { x, y, w, h, lights, cap } of downtown) {
                    ctx.fillStyle = '#3E1D4C';
                    ctx.fillRect(x, y, w, h + 2);
                    if (cap < 0.3) ctx.fillRect(x + w / 2 - 1, y - h * 0.14, 2, h * 0.14);
                    else if (cap < 0.55) ctx.fillRect(x + w * 0.2, y - 6, w * 0.6, 7);
                    for (const [lx, ly, phase] of lights) {
                        ctx.fillStyle = `rgba(255, 217, 150, ${0.5 + 0.28 * Math.sin(frame * 0.008 + phase)})`;
                        ctx.fillRect(x + lx, y + ly, 2.6, 3.6);
                    }
                }
                const plain = ctx.createLinearGradient(0, base, 0, height);
                plain.addColorStop(0, '#54234F');
                plain.addColorStop(1, '#230E31');
                ctx.fillStyle = plain;
                ctx.fillRect(0, base, width, height - base);
                for (const { x, y, r, phase } of ground) {
                    ctx.fillStyle = `rgba(255, 206, 130, ${0.4 + 0.3 * Math.sin(frame * 0.03 + phase)})`;
                    ctx.fillRect(x, y, r * 2, r * 2);
                }

                // the freeway and its lights
                ctx.fillStyle = '#1D0C2A';
                ctx.beginPath();
                for (let k = 0; k <= 20; k += 1) ctx.lineTo(...road(k / 20, -1));
                for (let k = 20; k >= 0; k -= 1) ctx.lineTo(...road(k / 20, 1));
                ctx.fill();
                for (const { u, lane, way, speed } of cars) {
                    const at = (((u + (way ? 1 : -1) * frame * speed) % 1) + 1) % 1;
                    const [x, y] = road(at, way ? 0.12 + lane * 0.76 : -0.12 - lane * 0.76);
                    const r = lerp(4.4, 0.8, at ** 0.6);
                    const color = way ? '255, 70, 80' : '255, 244, 214';
                    ctx.fillStyle = `rgba(${color}, 0.22)`;
                    ctx.beginPath();
                    ctx.arc(x, y, r * 2.4, 0, TAU);
                    ctx.fill();
                    ctx.fillStyle = `rgba(${color}, 0.95)`;
                    ctx.fillRect(x - r, y - r * 0.4, r * 0.75, r * 0.75);
                    ctx.fillRect(x + r * 0.3, y - r * 0.4, r * 0.75, r * 0.75);
                }
                for (const palm of palms) drawPalm(ctx, palm, frame);
            },
        };
    },
};
