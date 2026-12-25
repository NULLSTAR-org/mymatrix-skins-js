/**
 * The 2027 new year skin: midnight over still black water, drawn from scratch. A fleet of little golden drones holds
 * a fine-lined 2027 in the sky, loosens into a slow ring of stars, and gathers again. Around it gold and rose
 * fireworks open and fall like willows over a low city, and the water keeps every one of them.
 */

import { rng, TAU, lerp, clamp, haze, linear, skyGradient, makeStars, drawStars, makeSkyline, drawSkyline, makeGlints, drawGlints, vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 1,
    label: 'wild year',
    wallpaper: 'midnight drone show',
    font: 'modern',
    palette: { bg: '#04030F', bg2: '#2A1250', surface: '#0B0820', text: '#FFF6E6', accent: '#FFD66E', accent2: '#FF6EC7' },
};

const GOLD = '255, 214, 130';

// The year as single fine strokes in a 1 by 1.5 box per digit, sampled into points.
function yearPoints(step) {
    const two = [];
    for (let a = -Math.PI * 1.02; a <= 0.55; a += 0.02) two.push([0.5 + Math.cos(a) * 0.42, 0.42 + Math.sin(a) * 0.42]);
    const [lx, ly] = two[two.length - 1];
    for (let t = 0; t <= 1; t += 0.02) two.push([(1 - t) ** 2 * lx + 2 * t * (1 - t) * 0.66 + t * t * 0.06, (1 - t) ** 2 * ly + 2 * t * (1 - t) * 1.02 + t * t * 1.5]);
    for (let t = 0; t <= 1; t += 0.02) two.push([lerp(0.06, 0.96, t), 1.5]);
    const zero = [];
    for (let a = 0; a <= TAU; a += 0.02) zero.push([0.5 + Math.cos(a) * 0.46, 0.75 + Math.sin(a) * 0.75]);
    const seven = [];
    for (let t = 0; t <= 1; t += 0.02) seven.push([lerp(0.06, 0.96, t), 0]);
    for (let t = 0; t <= 1; t += 0.015) seven.push([(1 - t) ** 2 * 0.96 + 2 * t * (1 - t) * 0.46 + t * t * 0.36, 1.5 * ((1 - t) * t * 0.9 + t * t)]);
    const points = [];
    [two, zero, two, seven].forEach((digit, i) => {
        let left = 0;
        for (let k = 1; k < digit.length; k += 1) {
            const [ax, ay] = digit[k - 1];
            const [bx, by] = digit[k];
            left += Math.hypot(bx - ax, by - ay);
            if (left >= step) {
                points.push([(bx + i * 1.26 - 2.39) / 4.78, (by - 0.75) / 4.78]);
                left = 0;
            }
        }
    });
    return points;
}

export default {
    create({ width, height }) {
        const random = rng(2027);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const water = height * 0.79;
        const center = { x: width * 0.5, y: height * (phone ? 0.34 : 0.36) };
        const span = Math.min(width * (phone ? 0.86 : 0.5), height * 0.86);
        const stars = makeStars(random, width, height, { count: 130, share: 0.7, maxSize: 0.9 });
        const crowd = (u) => 0.45 + 0.75 * Math.exp(-(((u - 0.24) / 0.17) ** 2)) + 0.7 * Math.exp(-(((u - 0.8) / 0.15) ** 2));
        const back = makeSkyline(random, width, { minW: 14 * s, maxW: 34 * s, minH: 34 * s, maxH: 120 * s, lit: 0.12, cell: 6, shape: crowd });
        const front = makeSkyline(random, width, { minW: 24 * s, maxW: 58 * s, minH: 16 * s, maxH: 74 * s, lit: 0.24, cell: 7, shape: crowd });
        const glints = makeGlints(random, 150);
        const drones = yearPoints(0.036).map(([x, y]) => {
            // each has a place in the year and one in the ring of stars
            const a = random() * TAU;
            const r = 0.3 + random() ** 0.6 * 0.24;
            return { x, y, a, r, wait: random() * 0.35, phase: random() * TAU, rose: random() < 0.12 };
        });
        // fireworks, each on its own slow clock
        const shells = Array.from({ length: 7 }, (_, i) => {
            const left = i % 2 === 0;
            return {
                x: width * (left ? 0.03 + random() * 0.14 : 0.83 + random() * 0.14), y: height * (0.12 + random() * 0.27),
                size: (120 + random() * 95) * s, every: 560 + Math.floor(random() * 260), start: i * 97,
                color: [GOLD, GOLD, '255, 156, 188', '255, 238, 206'][i % 4],
                rays: Array.from({ length: 84 }, () => ({ a: random() * TAU, v: 0.5 + 0.5 * Math.sqrt(random()), hang: 0.8 + random() * 0.4 })),
            };
        });

        const drawShell = (ctx, f, frame) => {
            const age = ((frame + f.start) % f.every) / 300;
            if (age > 1) return;
            const x = f.x;
            if (age < 0.12) {
                // the rocket's thin climb
                const t = age / 0.12;
                const y = lerp(water, f.y, 1 - (1 - t) ** 2);
                ctx.strokeStyle = linear(ctx, 0, y, 0, y + 70 * s, [[0, `rgba(${f.color}, 0.9)`], [1, `rgba(${f.color}, 0)`]]);
                ctx.lineWidth = 1.4 * s;
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineTo(x, y + 70 * s);
                ctx.stroke();
                return;
            }
            const t = (age - 0.12) / 0.88;
            const fade = Math.min(1, (1 - t) * 1.6);
            const open = 1 - (1 - t) ** 3.4;
            haze(ctx, x, f.y, f.size * 1.6, f.size * 1.6, '255, 150, 130', 0.22 * fade);
            haze(ctx, x, water + (height - water) * 0.45, f.size * 0.8, (height - water) * 0.6, f.color, 0.24 * fade);
            const at = (ray, k) => [x + Math.cos(ray.a) * ray.v * f.size * k, f.y + Math.sin(ray.a) * ray.v * f.size * k + f.size * 0.62 * (t * k) ** 2 * ray.hang];
            ctx.lineCap = 'round';
            // long trails: faint from the heart, bright at the tips
            for (const [from, to, a, w] of [[0.2, 0.72, 0.34, 0.9], [0.62, 0.9, 0.75, 1.3], [0.84, 1, 1, 1.9]]) {
                ctx.strokeStyle = `rgba(${f.color}, ${a * fade})`;
                ctx.lineWidth = w * s;
                ctx.beginPath();
                for (const ray of f.rays) {
                    ctx.moveTo(...at(ray, open * from));
                    ctx.quadraticCurveTo(...at(ray, open * (from + to) / 2), ...at(ray, open * to));
                }
                ctx.stroke();
            }
            ctx.fillStyle = `rgba(255, 252, 240, ${fade})`;
            ctx.beginPath();
            for (const [i, ray] of f.rays.entries()) {
                if ((i + Math.floor(frame / 9)) % 3) continue;
                const [px, py] = at(ray, open);
                ctx.rect(px - 0.9 * s, py - 0.9 * s, 1.8 * s, 1.8 * s);
            }
            ctx.fill();
        };

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, water, [[0, '#05040F'], [0.45, '#0F0A2A'], [0.78, '#2A1448'], [1, '#5E2C58']]);
                drawStars(ctx, stars, frame, '255, 240, 226', 0.65);
                haze(ctx, width / 2, water, width * 0.7, height * 0.22, '255, 170, 130', 0.26);
                ctx.fillStyle = linear(ctx, 0, water, 0, height, [[0, '#3A1D48'], [0.25, '#1A0F34'], [1, '#05040F']]);
                ctx.fillRect(0, water, width, height - water);
                for (const f of shells) drawShell(ctx, f, frame);

                // thirty seconds: the year holds for most of it, then opens into the ring and comes back
                const beat = (frame % 1800) / 1800;
                const loose = clamp((beat - 0.62) / 0.12, 0, 1) - clamp((beat - 0.86) / 0.12, 0, 1);
                haze(ctx, center.x, center.y, span * 0.72, span * 0.36, '255, 170, 140', 0.12);
                haze(ctx, center.x, water + (height - water) * 0.4, span * 0.5, (height - water) * 0.5, GOLD, 0.24);
                const light = [[], []];
                for (const d of drones) {
                    const go = clamp((loose - d.wait) / 0.65, 0, 1);
                    const t = go * go * (3 - 2 * go);
                    const a = d.a + frame * 0.0016;
                    const x = center.x + lerp(d.x, Math.cos(a) * d.r * 1.15, t) * span + Math.sin(frame * 0.02 + d.phase) * 0.7;
                    const y = center.y + lerp(d.y, Math.sin(a) * d.r * 0.42, t) * span + Math.cos(frame * 0.017 + d.phase) * 0.7;
                    light[d.rose ? 1 : 0].push([x, y, 0.75 + 0.25 * Math.sin(frame * 0.04 + d.phase)]);
                }
                for (const [i, list] of light.entries()) {
                    const color = i ? '255, 172, 200' : GOLD;
                    for (const [r, a] of [[6.4, 0.12], [3.4, 0.3]]) {
                        ctx.fillStyle = `rgba(${color}, ${a})`;
                        ctx.beginPath();
                        for (const [x, y, k] of list) {
                            ctx.moveTo(x + r * k * s, y);
                            ctx.arc(x, y, r * k * s, 0, TAU);
                        }
                        ctx.fill();
                    }
                    ctx.fillStyle = i ? '#FFE3EC' : '#FFF5DC';
                    ctx.beginPath();
                    for (const [x, y, k] of list) {
                        const r = 1.8 * k * Math.max(s, 0.7);
                        ctx.moveTo(x + r, y);
                        ctx.arc(x, y, r, 0, TAU);
                    }
                    ctx.fill();
                }

                drawSkyline(ctx, back, water, '#2A1844', frame, '255, 190, 150', 0.6, 1.7 * s);
                haze(ctx, width / 2, water, width * 0.8, 50 * s, '255, 150, 140', 0.22);
                drawSkyline(ctx, front, water, '#0E0922', frame, GOLD, 0.85, 1.9 * s);

                ctx.fillStyle = linear(ctx, 0, water, 0, height, [[0, 'rgba(8, 5, 22, 0.7)'], [0.22, 'rgba(8, 5, 22, 0.1)'], [1, 'rgba(5, 4, 15, 0.55)']]);
                ctx.fillRect(0, water, width, height - water);
                drawGlints(ctx, glints, frame, { x: center.x, y0: water + 5, y1: height, near: span * 0.42, far: span * 0.62, color: GOLD, alpha: 0.7 });
                vignette(ctx, width, height, '2, 1, 10', 0.45);
            },
        };
    },
};
