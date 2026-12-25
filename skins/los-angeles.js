/**
 * The los angeles skin: the city from the hills at sunset, drawn from scratch. Slim palms stand against a long
 * peach and plum sky, the sun sits in the haze beside downtown, and the whole basin comes on below in a carpet of
 * little lights running to the horizon. The fronds stir, the lights shimmer, the sky takes its time.
 */

import { rng, TAU, lerp, clamp, glow, haze, linear, disc, skyGradient, makeStars, drawStars, makeClouds, drawClouds, makeRidge, fillUnder, makeSkyline, drawSkyline,
    vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 42,
    label: 'los angeles',
    wallpaper: 'palms at sunset',
    font: 'geometric',
    palette: { bg: '#2B1239', bg2: '#A83F6B', surface: '#2A1337', text: '#FFF1E6', accent: '#FF8F66', accent2: '#FFD37D' },
};

// A palm: a long thin leaning trunk and a crown of drooping feathered fronds.
function makePalm(random, x, foot, tall) {
    const fronds = Array.from({ length: 15 }, (_, i) => ({
        a: lerp(-Math.PI - 0.75, 0.75, i / 14) + (random() - 0.5) * 0.16, long: tall * (0.13 + random() * 0.035), phase: random() * TAU,
    }));
    return { x, foot, tall, lean: (random() - 0.5) * 0.12, fronds, phase: random() * TAU };
}

function drawPalm(ctx, p, frame, color) {
    const sway = Math.sin(frame * 0.007 + p.phase) * p.tall * 0.006;
    const tx = p.x + p.lean * p.tall + sway;
    const ty = p.foot - p.tall;
    const thick = Math.max(1.2, p.tall * 0.0085);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(p.x - thick, p.foot);
    ctx.quadraticCurveTo(p.x - thick * 0.7, p.foot - p.tall * 0.55, tx - thick * 0.42, ty);
    ctx.lineTo(tx + thick * 0.42, ty);
    ctx.quadraticCurveTo(p.x + thick * 0.8, p.foot - p.tall * 0.55, p.x + thick, p.foot);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    for (const f of p.fronds) {
        const a = f.a + Math.sin(frame * 0.012 + f.phase) * 0.035;
        const [ex, ey] = [tx + Math.cos(a) * f.long, ty + Math.sin(a) * f.long * 0.8 + f.long * 0.34];
        const [cx, cy] = [tx + Math.cos(a) * f.long * 0.62, ty + Math.sin(a) * f.long * 0.92 - f.long * 0.08];
        ctx.lineWidth = Math.max(0.6, p.tall * 0.0026);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo(cx, cy, ex, ey);
        // leaflets hang from the rib, longest in the middle
        for (let i = 2; i < 17; i += 1) {
            const t = i / 17;
            const px = (1 - t) ** 2 * tx + 2 * t * (1 - t) * cx + t * t * ex;
            const py = (1 - t) ** 2 * ty + 2 * t * (1 - t) * cy + t * t * ey;
            const leaf = f.long * 0.2 * Math.sin(t * Math.PI) ** 0.7;
            const out = Math.sign(Math.cos(a)) || 1;
            ctx.moveTo(px, py);
            ctx.lineTo(px + out * leaf * 0.42, py + leaf);
            ctx.moveTo(px, py);
            ctx.lineTo(px + out * leaf * 0.95, py - leaf * 0.1);
        }
        ctx.stroke();
    }
}

export default {
    create({ width, height }) {
        const random = rng(213);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const horizon = height * 0.66;
        const sun = { x: width * (phone ? 0.42 : 0.4), y: horizon - 62 * s, r: 58 * s };
        const downtown = width * (phone ? 0.72 : 0.62);
        const stars = makeStars(random, width, height, { count: 50, share: 0.28, maxSize: 0.8 });
        const clouds = makeClouds(random, 8, 0.14, 0.52, { size: 1.3, speed: 0.04 });
        const far = makeRidge(random, width, horizon + 4, height * 0.055, { rough: 0.46 });
        const hill = makeRidge(random, width, height * 1.0, height * 0.075, { rough: 0.42, detail: 6 });
        const towers = makeSkyline(random, 150 * s, { minW: 7 * s, maxW: 14 * s, minH: 26 * s, maxH: 92 * s, lit: 0.22, cell: 4,
            shape: (u) => 0.35 + 0.75 * Math.sin(clamp(u, 0, 1) * Math.PI) });
        // the basin: streets run to a vanishing point, lights thicken along them
        const lights = [];
        for (let i = 0; i < 4200; i += 1) {
            const z = random() ** 1.9;
            const y = lerp(horizon + 3, height * 0.95, z);
            let u = random() * 2 - 1;
            if (random() < 0.72) u = Math.round(u * 17) / 17;
            const x = width * 0.5 + u * (width * 0.52 + z * width * 0.95 + 80);
            if (x < 0 || x > width) continue;
            const cool = random();
            lights.push({ x, y, r: lerp(0.7, 1.9, z) * (0.7 + random() * 0.6) * Math.max(s, 0.75), group: Math.floor(random() * 5),
                kind: cool < 0.7 ? 0 : cool < 0.88 ? 1 : 2 });
        }
        const colors = ['255, 204, 138', '255, 240, 220', '255, 128, 118'];
        const spots = phone ? [[0.1, 0.62], [0.27, 0.45], [0.92, 0.54]] : [[0.06, 0.7], [0.125, 0.56], [0.2, 0.42], [0.86, 0.5], [0.94, 0.74]];
        const palms = spots.map(([u, t]) => makePalm(random, width * u, height * 0.99, height * t));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, horizon + 6, [[0, '#2A1644'], [0.24, '#5E2B63'], [0.5, '#B54C72'], [0.72, '#F07F68'], [0.89, '#FFB878'], [1, '#FFDDA0']]);
                drawStars(ctx, stars, frame, '255, 230, 240', 0.45);
                haze(ctx, sun.x, sun.y, width * 0.5 + 170, height * 0.42, '255, 214, 140', 0.55);
                drawClouds(ctx, clouds, frame, width, height, '255, 150, 142', 0.3);
                glow(ctx, sun.x, sun.y, sun.r * 3.4, '255, 236, 186', 0.6);
                disc(ctx, sun.x, sun.y, sun.r, linear(ctx, 0, sun.y - sun.r, 0, sun.y + sun.r, [[0, '#FFF8E0'], [1, '#FFC987']]));
                fillUnder(ctx, far, horizon + 8, linear(ctx, 0, horizon - height * 0.055, 0, horizon, [[0, '#B3587A'], [1, '#E08A7C']]));

                ctx.fillStyle = linear(ctx, 0, horizon, 0, height, [[0, '#C06A78'], [0.1, '#7E3F6C'], [0.4, '#41235A'], [1, '#1B0F33']]);
                ctx.fillRect(0, horizon, width, height - horizon);
                ctx.save();
                ctx.translate(downtown - 75 * s, 0);
                drawSkyline(ctx, towers, horizon + 9 * s, '#6E3768', frame, '255, 214, 150', 0.9, 1.3 * s);
                ctx.restore();
                haze(ctx, width / 2, horizon + 8 * s, width * 0.8, 34 * s, '255, 190, 140', 0.4);

                for (let kind = 0; kind < 3; kind += 1) {
                    for (let g = 0; g < 5; g += 1) {
                        ctx.fillStyle = `rgba(${colors[kind]}, ${0.74 + 0.24 * Math.sin(frame * 0.018 + g * 1.3 + kind)})`;
                        ctx.beginPath();
                        for (const l of lights) if (l.kind === kind && l.group === g) ctx.rect(l.x, l.y, l.r * 1.5, l.r * 1.2);
                        ctx.fill();
                    }
                }
                haze(ctx, downtown, horizon + 40 * s, 420 * s, 90 * s, '255, 190, 130', 0.4);
                haze(ctx, width * 0.5, horizon + (height - horizon) * 0.4, width * 0.7, 120 * s, '255, 150, 110', 0.2);

                fillUnder(ctx, hill, height, '#160B28');
                for (const p of palms) drawPalm(ctx, p, frame, '#1A0D2C');
                vignette(ctx, width, height, '20, 6, 36', 0.35);
            },
        };
    },
};
