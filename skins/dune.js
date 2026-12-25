/**
 * The heroes skin (its id stays dune: saved matrices keep it): a desert planet at dusk, drawn from scratch. Great dunes with knife-sharp crests roll away in amber
 * and rose under two pale moons. A line of small walkers crosses the nearest crest, sand smokes off the ridges in
 * the wind, the air glints with spice, and far out something enormous rises from the sand and sinks again.
 */

import { rng, TAU, lerp, clamp, haze, linear, disc, skyGradient, makeStars, drawStars, makeClouds, drawClouds, wrap, vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 150,
    label: 'heroes',
    wallpaper: 'desert planet',
    font: 'geometric',
    palette: { bg: '#1E1530', bg2: '#6B3A3A', surface: '#24161A', text: '#F6E7D0', accent: '#F2B46B', accent2: '#78BEFF' },
};

export default {
    create({ width, height }) {
        const random = rng(10191);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const horizon = height * 0.58;
        const stars = makeStars(random, width, height, { count: 90, share: 0.4, maxSize: 0.8 });
        const dust = makeClouds(random, 6, 0.42, 0.6, { size: 1.5, speed: 0.1 });

        // A dune: its crest is a chain of long asymmetric swells; the side away from the sun lies in shadow.
        const makeDune = (base, amp, count, shift) => {
            const peaks = Array.from({ length: count + 2 }, (_, i) => [(i - 0.7 + shift) / count, 0.55 + random() * 0.45]);
            const crest = (u) => {
                let y = 0;
                for (const [p, tall] of peaks) {
                    const d = (u - p) * count;
                    // a slow windward climb and a steeper fall
                    const v = d < 0 ? Math.exp(-((d / 0.62) ** 2)) : Math.exp(-((d / 0.4) ** 2));
                    y = Math.max(y, v * tall);
                }
                return base - y * amp + Math.sin(u * 9 + shift * 7) * amp * 0.04;
            };
            const line = [];
            for (let i = 0; i <= 160; i += 1) line.push([(i / 160) * width, crest(i / 160)]);
            // the shadow of each peak: an S-shaped spine from the summit down toward us
            const shades = peaks.map(([p, tall]) => {
                const x = p * width;
                const y = crest(p);
                const w = width / count;
                return { x, y, w, h: amp * tall * 1.5 + height * 0.05 };
            });
            return { line, shades, crest, base, amp };
        };
        const far = phone ? 2 : 4;
        const dunes = [
            { ...makeDune(horizon + height * 0.035, height * 0.045, far + 1, 0.2), lit: ['#E6A878', '#D08E70'], dark: '140, 74, 88, 0.5' },
            { ...makeDune(horizon + height * 0.115, height * 0.1, far - 0.5, 0.62), lit: ['#E29A5E', '#BE7352'], dark: '112, 48, 66, 0.66' },
            { ...makeDune(horizon + height * 0.235, height * 0.155, phone ? 1.2 : 2.3, 0.36), lit: ['#D98A4B', '#9C5340'], dark: '82, 32, 54, 0.78' },
            { ...makeDune(horizon + height * 0.4, height * 0.16, phone ? 0.9 : 1.5, 0.12), lit: ['#B9693F', '#5C2D36'], dark: '48, 20, 42, 0.88' },
        ];
        const spice = Array.from({ length: 60 }, () => ({ x: random() * width, y: lerp(0.45, 1, random()) * height, z: random(), phase: random() * TAU }));
        const walkers = Array.from({ length: 6 }, (_, i) => ({ gap: i * 19 + random() * 6, tall: 0.88 + random() * 0.24 }));
        const wormX = width * (phone ? 0.3 : 0.24);

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, horizon + height * 0.04, [[0, '#1E1636'], [0.28, '#4C2A4E'], [0.55, '#A3545A'], [0.78, '#E8935F'], [1, '#FFD59A']]);
                drawStars(ctx, stars, frame, '255, 232, 214', 0.55);
                haze(ctx, width * 0.36, horizon, width * 0.55 + 160, height * 0.4, '255, 214, 150', 0.6);

                // a great pale moon and its little one, lit from the horizon
                for (const [x, y, r, a] of [[phone ? 0.62 : 0.69, 0.27, 116, 1], [phone ? 0.24 : 0.525, 0.16, 25, 0.9]]) {
                    const [mx, my, mr] = [width * x, height * y, r * s];
                    haze(ctx, mx, my, mr * 2.4, mr * 2.4, '255, 206, 176', 0.24);
                    ctx.globalAlpha = a;
                    disc(ctx, mx, my, mr, linear(ctx, mx - mr * 0.7, my + mr * 0.7, mx + mr * 0.7, my - mr * 0.7, [[0, '#FFE8C8'], [0.45, '#EDB596'], [1, '#6A3F5C']]));
                    ctx.save();
                    ctx.beginPath();
                    ctx.arc(mx, my, mr, 0, TAU);
                    ctx.clip();
                    for (const [dx, dy, q] of [[-0.3, 0.2, 0.36], [0.24, -0.1, 0.3], [-0.05, 0.58, 0.24], [0.02, -0.5, 0.26], [0.5, 0.42, 0.2]]) haze(ctx,
                        mx + dx * mr, my + dy * mr, q * mr * 1.4, q * mr * 0.9, '140, 74, 82', 0.35);
                    ctx.restore();
                    ctx.globalAlpha = 1;
                }
                drawClouds(ctx, dust, frame, width, height, '255, 196, 150', 0.3);

                for (const [i, d] of dunes.entries()) {
                    const top = d.base - d.amp;
                    if (i === 1) {
                        // the worm: an arch of dark rings, up and down again over a minute
                        const up = clamp(Math.sin(frame * TAU / 3600 + 0.35) * 1.9 - 0.6, 0, 1);
                        if (up > 0) {
                            const [r, w] = [58 * s, 19 * s];
                            const y = d.crest(wormX / width) + r * 0.45 + (1 - up) * (r + w);
                            
                            ctx.lineCap = 'round';
                            ctx.strokeStyle = '#8A4650';
                            ctx.lineWidth = w;
                            ctx.beginPath();
                            ctx.arc(wormX, y, r, Math.PI * 0.98, TAU * 0.955);
                            ctx.stroke();
                            ctx.strokeStyle = 'rgba(255, 190, 140, 0.35)';
                            ctx.lineWidth = 1.1 * s;
                            ctx.beginPath();
                            for (let k = 0; k < 22; k += 1) {
                                const a = lerp(Math.PI * 1.0, TAU * 0.955, k / 21);
                                ctx.moveTo(wormX + Math.cos(a) * (r - w * 0.46), y + Math.sin(a) * (r - w * 0.46));
                                ctx.lineTo(wormX + Math.cos(a) * (r + w * 0.46), y + Math.sin(a) * (r + w * 0.46));
                            }
                            ctx.stroke();
                        }
                    }
                    ctx.save();
                    ctx.beginPath();
                    ctx.moveTo(0, height);
                    for (const [x, y] of d.line) ctx.lineTo(x, y);
                    ctx.lineTo(width, height);
                    ctx.closePath();
                    ctx.fillStyle = linear(ctx, 0, top, 0, d.base + d.amp * 1.3, [[0, d.lit[0]], [1, d.lit[1]]]);
                    ctx.fill();
                    ctx.clip();
                    for (const p of d.shades) {
                        // darkest under the crest, gone by the next valley
                        ctx.fillStyle = linear(ctx, p.x, 0, p.x + p.w * 0.66, p.h * 0.25, [[0, `rgba(${d.dark})`], [0.35, `rgba(${d.dark})`],
                            [1, `rgba(${d.dark.replace(/[^,]+$/, ' 0')})`]]);
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y - 3);
                        ctx.bezierCurveTo(p.x - p.w * 0.02, p.y + p.h * 0.3, p.x + p.w * 0.2, p.y + p.h * 0.42, p.x + p.w * 0.03, p.y + p.h);
                        ctx.quadraticCurveTo(p.x + p.w * 0.4, p.y + p.h * 1.05, p.x + p.w * 0.72, p.y + p.h * 0.95);
                        ctx.lineTo(p.x + p.w * 0.6, p.y - 3);
                        ctx.closePath();
                        ctx.fill();
                    }
                    // wind ripples on the lit flank of the nearest two
                    if (i > 1) {
                        ctx.strokeStyle = `rgba(255, 208, 150, ${i === 2 ? 0.1 : 0.075})`;
                        ctx.lineWidth = s;
                        ctx.beginPath();
                        for (let k = 1; k < 17; k += 1) {
                            const drop = (k / 17) ** 1.25 * height * 0.3;
                            for (let q = 0; q <= 80; q += 1) {
                                const [x, y] = d.line[q * 2];
                                const py = lerp(y, d.base, Math.min(0.8, k / 20)) + drop + Math.sin(q * 0.55 + k * 1.7) * 2.2 * s;
                                if (q) ctx.lineTo(x, py);
                                else ctx.moveTo(x, py);
                            }
                        }
                        ctx.stroke();
                    }
                    ctx.restore();
                    // the crest catches the light, and sand smokes off it
                    ctx.strokeStyle = 'rgba(255, 224, 170, 0.6)';
                    ctx.lineWidth = lerp(0.6, 1.5, i / 3) * s;
                    ctx.beginPath();
                    for (const [x, y] of d.line) ctx.lineTo(x, y);
                    ctx.stroke();
                    if (i > 0) {
                        for (const p of d.shades) {
                            const gust = 0.5 + 0.5 * Math.sin(frame * 0.009 + p.x * 0.01 + i);
                            haze(ctx, p.x + p.w * 0.13, p.y - 3 * s, p.w * 0.2, 12 * s, '255, 222, 176', 0.34 * gust);
                        }
                    }
                    if (i === 1) haze(ctx, wormX, d.crest(wormX / width), 170 * s, 26 * s, '255, 214, 168',
                        0.75 * clamp(Math.sin(frame * TAU / 3600 + 0.35) * 1.9 - 0.4, 0, 1));
                    if (i < 2) haze(ctx, width * 0.4, d.base + height * 0.03, width * 0.9, height * 0.05, '255, 190, 140', 0.3);
                    if (i === 2) {
                        const lead = width * (phone ? 0.72 : 0.5) + (frame * 0.05) % (width * 0.35);
                        ctx.fillStyle = '#2A1428';
                        for (const [n, w] of walkers.entries()) {
                            const x = lead - w.gap * s;
                            const y = d.crest(x / width) + 1 + Math.abs(Math.sin(frame * 0.05 + n)) * -0.8 * s;
                            const h = 15 * s * w.tall;
                            ctx.beginPath();
                            ctx.moveTo(x - h * 0.24, y);
                            ctx.quadraticCurveTo(x - h * 0.2, y - h * 0.66, x - h * 0.05, y - h * 0.78);
                            ctx.lineTo(x + h * 0.08, y - h * 0.76);
                            ctx.quadraticCurveTo(x + h * 0.17, y - h * 0.4, x + h * 0.13, y);
                            ctx.fill();
                            disc(ctx, x + h * 0.02, y - h * 0.86, h * 0.125, '#2A1428');
                            if (n === 0) ctx.fillRect(x + h * 0.27, y - h * 1.12, Math.max(0.7, h * 0.05), h * 1.12);
                        }
                    }
                }
                for (const p of spice) {
                    const x = wrap(p.x + frame * lerp(0.25, 0.8, p.z), width, 10);
                    const y = p.y + Math.sin(frame * 0.012 + p.phase) * 10;
                    disc(ctx, x, y, lerp(0.5, 1.6, p.z) * s, `rgba(255, 214, 140, ${0.25 + 0.5 * Math.max(0, Math.sin(frame * 0.03 + p.phase))})`);
                }
                vignette(ctx, width, height, '24, 10, 34', 0.42);
            },
        };
    },
};
