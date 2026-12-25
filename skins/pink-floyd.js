/**
 * Pink Floyd skin: one beam of light in the dark, an homage drawn from scratch. A tall glass prism floats over black
 * water, takes a thin white beam and opens it into a slow, breathing spectrum. The moon stands in eclipse above, its
 * corona alive, and far off, over the four chimneys of an old power station, a small pink pig drifts on its line.
 */

import { rng, TAU, lerp, clamp, glow, haze, linear, skyGradient, makeStars, drawStars, makeGlints, drawGlints, vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 139,
    label: 'pink floyd',
    wallpaper: 'prism and flying pig',
    font: 'modern',
    palette: { bg: '#05030D', bg2: '#1A0E3A', surface: '#0A0718', text: '#ECE8F7', accent: '#FF6FB5', accent2: '#5CE1E6' },
};

const COLORS = ['255, 74, 92', '255, 150, 66', '255, 224, 98', '92, 222, 134', '74, 172, 255', '150, 104, 240'];

function drawPig(ctx, x, y, u) {
    ctx.fillStyle = linear(ctx, 0, y - 6 * u, 0, y + 6 * u, [[0, '#FFC3DA'], [0.55, '#F48DB6'], [1, '#A8497F']]);
    ctx.beginPath();
    ctx.ellipse(x, y, 9 * u, 5.4 * u, 0, 0, TAU);
    ctx.ellipse(x - 8.4 * u, y - 1.6 * u, 4 * u, 3.7 * u, 0, 0, TAU);
    ctx.rect(x - 13.6 * u, y - 2.6 * u, 2.4 * u, 2.8 * u);
    for (const dx of [-5.6, -2.8, 3, 5.8]) ctx.rect(x + dx * u, y + 3.6 * u, 1.7 * u, 3.6 * u);
    ctx.moveTo(x - 8.6 * u, y - 4.6 * u);
    ctx.lineTo(x - 7.4 * u, y - 7.6 * u);
    ctx.lineTo(x - 5.4 * u, y - 4.4 * u);
    ctx.fill();
}

export default {
    create({ width, height }) {
        const random = rng(1973);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const water = height * 0.82;
        const prism = { x: width * (phone ? 0.4 : 0.37), size: Math.min(height * 0.42, width * 0.52) };
        prism.top = height * (phone ? 0.4 : 0.31);
        prism.foot = prism.top + prism.size * 0.866;
        const moon = { x: width * (phone ? 0.68 : 0.76), y: height * (phone ? 0.2 : 0.24), r: 62 * s };
        const plant = { x: width * (phone ? 0.2 : 0.115), u: 0.95 * s };
        const stars = makeStars(random, width, height, { count: 230, share: 0.8, maxSize: 1 });
        const dust = Array.from({ length: 46 }, () => ({ t: random(), band: random(), speed: 0.0004 + random() * 0.0008, phase: random() * TAU }));
        const glints = COLORS.map(() => makeGlints(random, 16));
        const rays = Array.from({ length: 110 }, () => ({ a: random() * TAU, long: 0.2 + random() ** 2 * 1.9, phase: random() * TAU }));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, water, [[0, '#04030C'], [0.5, '#0A0820'], [0.85, '#1A1138'], [1, '#2C1A48']]);
                haze(ctx, width * 0.7, height * 0.42, width * 0.5 + 140, height * 0.3, '88, 60, 170', 0.16);
                drawStars(ctx, stars, frame, '228, 226, 255', 0.75);

                // the eclipse: corona streamers, a bright rim, and the black disc
                const { x: mx, y: my, r } = moon;
                haze(ctx, mx, my, r * 4.4, r * 4.4, '196, 190, 255', 0.34);
                for (const c of rays) {
                    const long = r * (1.25 + c.long * 0.75 + 0.14 * Math.sin(frame * 0.012 + c.phase));
                    const [dx, dy] = [Math.cos(c.a), Math.sin(c.a)];
                    ctx.fillStyle = linear(ctx, mx + dx * r, my + dy * r, mx + dx * long, my + dy * long,
                        [[0, 'rgba(236, 232, 255, 0.13)'], [1, 'rgba(236, 232, 255, 0)']]);
                    ctx.beginPath();
                    ctx.moveTo(mx + dx * r - dy * r * 0.13, my + dy * r + dx * r * 0.13);
                    ctx.lineTo(mx + dx * long, my + dy * long);
                    ctx.lineTo(mx + dx * r + dy * r * 0.13, my + dy * r - dx * r * 0.13);
                    ctx.fill();
                }
                glow(ctx, mx, my, r * 1.28, '255, 250, 255', 1);
                ctx.fillStyle = '#05040E';
                ctx.beginPath();
                ctx.arc(mx, my, r, 0, TAU);
                ctx.fill();
                ctx.strokeStyle = 'rgba(255, 252, 255, 0.85)';
                ctx.lineWidth = 1.4 * s;
                ctx.stroke();
                glow(ctx, mx - r * 0.72, my - r * 0.7, r * 0.5, '255, 255, 255', 0.55 + 0.25 * Math.sin(frame * 0.015));

                // far shore and the power station
                ctx.fillStyle = '#0D0920';
                ctx.fillRect(0, water - 5 * s, width, 6 * s);
                const { x: px, u } = plant;
                haze(ctx, px, water, 150 * u, 90 * u, '150, 92, 170', 0.4);
                ctx.fillStyle = '#0D0920';
                ctx.beginPath();
                ctx.rect(px - 50 * u, water - 36 * u, 100 * u, 36 * u);
                ctx.rect(px - 32 * u, water - 45 * u, 64 * u, 12 * u);
                for (const side of [-46, -31, 31, 46]) {
                    ctx.moveTo(px + (side - 4.4) * u, water - 34 * u);
                    ctx.lineTo(px + (side - 2.8) * u, water - 104 * u);
                    ctx.lineTo(px + (side + 2.8) * u, water - 104 * u);
                    ctx.lineTo(px + (side + 4.4) * u, water - 34 * u);
                }
                ctx.fill();
                ctx.fillStyle = 'rgba(255, 190, 120, 0.55)';
                ctx.beginPath();
                for (let i = 0; i < 11; i += 1) ctx.rect(px + (-27 + i * 5) * u, water - 24 * u, 1.7 * u, 11 * u);
                ctx.fill();
                for (const [i, side] of [-46, -31, 31, 46].entries()) {
                    for (let k = 0; k < 3; k += 1) {
                        const t = ((frame * 0.0014 + k / 3 + i * 0.21) % 1);
                        haze(ctx, px + (side + t * 34) * u, water - (106 + t * 44) * u, (6 + t * 22) * u, (4 + t * 10) * u, '176, 156, 208',
                            0.26 * Math.sin(t * Math.PI));
                    }
                }
                const pigX = px + Math.sin(frame * 0.0045) * 17 * u;
                const pigY = water - (150 + Math.sin(frame * 0.008) * 7) * u;
                ctx.strokeStyle = 'rgba(255, 190, 214, 0.3)';
                ctx.lineWidth = 0.7;
                ctx.beginPath();
                ctx.moveTo(px, water - 45 * u);
                ctx.quadraticCurveTo(px + 14 * u, water - 95 * u, pigX, pigY + 5 * u);
                ctx.stroke();
                haze(ctx, pigX, pigY, 34 * u, 26 * u, '255, 130, 180', 0.3);
                drawPig(ctx, pigX, pigY, 1.35 * u);

                // black water
                ctx.fillStyle = linear(ctx, 0, water, 0, height, [[0, '#1C1336'], [0.3, '#0D0922'], [1, '#04030C']]);
                ctx.fillRect(0, water, width, height - water);

                // the light: in from the left, bent inside the glass, out as a fan
                const { x, top, foot, size } = prism;
                const breathe = Math.sin(frame * 0.006);
                const enter = [x - size * 0.215, lerp(top, foot, 0.57)];
                const leave = [x + size * 0.2, lerp(top, foot, 0.5)];
                const from = [-10, enter[1] + (enter[0] + 10) * 0.2];
                for (const [w, a] of [[15, 0.06], [6, 0.16], [2, 0.95]]) {
                    ctx.strokeStyle = `rgba(255, 255, 255, ${a})`;
                    ctx.lineWidth = w * s;
                    ctx.beginPath();
                    ctx.moveTo(...from);
                    ctx.lineTo(...enter);
                    ctx.stroke();
                }
                const slope = (i) => 0.02 + (i / 6) * (0.3 + breathe * 0.022);
                const thick = (i) => (i - 3) * 2.6 * s;
                const right = width + 20;
                for (const [i, color] of COLORS.entries()) {
                    const [a, b] = [slope(i), slope(i + 1.02)];
                    ctx.fillStyle = linear(ctx, leave[0], 0, right, 0, [[0, `rgba(${color}, 0.95)`], [0.5, `rgba(${color}, 0.72)`], [1, `rgba(${color}, 0.42)`]]);
                    ctx.beginPath();
                    ctx.moveTo(leave[0] + i * 1.5 * s, leave[1] + thick(i));
                    ctx.lineTo(right, leave[1] + thick(i) + (right - leave[0]) * a);
                    ctx.lineTo(right, leave[1] + thick(i + 1) + (right - leave[0]) * b);
                    ctx.lineTo(leave[0] + (i + 1) * 1.5 * s, leave[1] + thick(i + 1));
                    ctx.fill();
                }
                for (const d of dust) {
                    const t = (d.t + frame * d.speed) % 1;
                    const px2 = lerp(leave[0], right, t);
                    const py = leave[1] + (px2 - leave[0]) * slope(d.band * 6) + thick(d.band * 6);
                    ctx.fillStyle = `rgba(255, 255, 255, ${0.6 * Math.sin(t * Math.PI) * (0.5 + 0.5 * Math.sin(frame * 0.04 + d.phase))})`;
                    ctx.fillRect(px2, py, 1.6 * s, 1.6 * s);
                }

                // the glass itself: nearly clear, brighter at its edges
                const corners = [[x, top], [x + size / 2, foot], [x - size / 2, foot]];
                const triangle = (k = 1) => {
                    const cy = lerp(top, foot, 2 / 3);
                    ctx.beginPath();
                    for (const [cx0, cy0] of corners) ctx.lineTo(x + (cx0 - x) * k, cy + (cy0 - cy) * k);
                    ctx.closePath();
                };
                haze(ctx, x, lerp(top, foot, 0.6), size * 0.95, size * 0.85, '150, 170, 255', 0.2);
                triangle();
                ctx.fillStyle = linear(ctx, x - size / 2, foot, x + size / 2, top, [[0, 'rgba(120, 150, 230, 0.34)'], [0.45, 'rgba(34, 32, 84, 0.5)'],
                    [1, 'rgba(190, 200, 255, 0.3)']]);
                ctx.fill();
                ctx.save();
                ctx.clip();
                ctx.fillStyle = linear(ctx, enter[0], 0, leave[0], 0, [[0, 'rgba(255, 255, 255, 0.85)'], [1, 'rgba(255, 255, 255, 0.16)']]);
                ctx.beginPath();
                ctx.moveTo(enter[0], enter[1] - s);
                ctx.lineTo(leave[0], leave[1] + thick(0));
                ctx.lineTo(leave[0] + 9 * s, leave[1] + thick(6));
                ctx.lineTo(enter[0], enter[1] + s);
                ctx.fill();
                ctx.restore();
                ctx.lineJoin = 'round';
                for (const [k, w, a] of [[1, 7, 0.1], [1, 2, 0.85], [0.93, 0.8, 0.28]]) {
                    triangle(k);
                    ctx.strokeStyle = `rgba(224, 232, 255, ${a})`;
                    ctx.lineWidth = w * s;
                    ctx.stroke();
                }

                // what the water keeps of it
                for (const [i, list] of glints.entries()) {
                    drawGlints(ctx, list, frame, { x: lerp(x + size * 0.5, width * 0.97, (i + 0.5) / 6), y0: water + 5, y1: height, near: width * 0.06,
                        far: width * 0.09, color: COLORS[i], alpha: 0.75 });
                }
                haze(ctx, width * 0.72, water + (height - water) * 0.5, width * 0.4, (height - water) * 0.5, '150, 110, 210', 0.2);
                haze(ctx, x, water + 16 * s, size * 0.45, 24 * s, '190, 200, 255', 0.22);
                vignette(ctx, width, height, '0, 0, 6', 0.4);
            },
        };
    },
};
