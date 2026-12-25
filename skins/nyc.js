/**
 * The nyc skin: new york at dusk, drawn from scratch. The skyline stands in three depths of violet haze around one
 * lit deco spire, and the great stone bridge comes in from the left, its web of cables running down to the water.
 * Windows glow and dim, the clouds drift, and the river carries the last of the light.
 */

import { rng, TAU, lerp, clamp, glow, haze, linear, skyGradient, makeStars, drawStars, makeClouds, drawClouds, makeSkyline, drawSkyline, makeGlints, drawGlints,
    vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 41,
    label: 'nyc',
    wallpaper: 'new york at dusk',
    font: 'modern',
    palette: { bg: '#15122C', bg2: '#5C2F4C', surface: '#181432', text: '#FAF0E6', accent: '#FFC52E', accent2: '#FF9166' },
};

const WARM = '255, 208, 140';

// The deco tower: setbacks rising to a lit crown and a mast.
function drawSpire(ctx, x, base, tall, frame) {
    const steps = [[0, 0.13], [0.3, 0.105], [0.58, 0.085], [0.74, 0.068], [0.8, 0.052], [0.84, 0.036]];
    const stone = linear(ctx, x - tall * 0.13, 0, x + tall * 0.13, 0, [[0, '#6E4A72'], [0.45, '#432F5C'], [1, '#251D42']]);
    for (const [i, [t, half]] of steps.entries()) {
        const next = steps[i + 1]?.[0] ?? 0.87;
        ctx.fillStyle = stone;
        ctx.fillRect(x - half * tall, base - next * tall, half * tall * 2, (next - t) * tall + 1);
    }
    // tall ribs, brighter toward the crown
    ctx.fillStyle = linear(ctx, 0, base - tall * 0.8, 0, base, [[0, `rgba(${WARM}, 0.75)`], [0.4, `rgba(${WARM}, 0.28)`], [1, `rgba(${WARM}, 0.1)`]]);
    ctx.beginPath();
    for (const rib of [-3, -2, -1, 0, 1, 2, 3]) {
        const top = Math.abs(rib) > 2 ? 0.57 : 0.79;
        ctx.rect(x + rib * tall * 0.022 - tall * 0.0028, base - tall * top, tall * 0.0056, tall * top);
    }
    ctx.fill();
    const lit = 0.88 + 0.12 * Math.sin(frame * 0.01);
    haze(ctx, x, base - tall * 0.88, tall * 0.28, tall * 0.28, WARM, 0.5 * lit);
    ctx.fillStyle = linear(ctx, 0, base - tall * 0.95, 0, base - tall * 0.74, [[0, '#FFF6DC'], [1, '#F0A95E']]);
    ctx.beginPath();
    ctx.moveTo(x - tall * 0.044, base - tall * 0.8);
    ctx.lineTo(x - tall * 0.03, base - tall * 0.865);
    ctx.lineTo(x - tall * 0.017, base - tall * 0.875);
    ctx.lineTo(x - tall * 0.011, base - tall * 0.925);
    ctx.lineTo(x - tall * 0.002, base - tall * 0.945);
    ctx.lineTo(x - tall * 0.0013, base - tall * 1.06);
    ctx.lineTo(x + tall * 0.0013, base - tall * 1.06);
    ctx.lineTo(x + tall * 0.002, base - tall * 0.945);
    ctx.lineTo(x + tall * 0.011, base - tall * 0.925);
    ctx.lineTo(x + tall * 0.017, base - tall * 0.875);
    ctx.lineTo(x + tall * 0.03, base - tall * 0.865);
    ctx.lineTo(x + tall * 0.044, base - tall * 0.8);
    ctx.fill();
}

// The other crown: a stack of shining arches under a needle.
function drawNeedle(ctx, x, base, tall) {
    ctx.fillStyle = '#4B3664';
    ctx.fillRect(x - tall * 0.085, base - tall * 0.66, tall * 0.17, tall * 0.66);
    ctx.fillRect(x - tall * 0.065, base - tall * 0.72, tall * 0.13, tall * 0.08);
    for (let i = 0; i < 6; i += 1) {
        const half = tall * 0.062 * (1 - i * 0.155);
        ctx.fillStyle = `rgba(${lerp(196, 255, i / 5)}, ${lerp(158, 226, i / 5)}, ${lerp(180, 200, i / 5)}, 0.9)`;
        ctx.beginPath();
        ctx.ellipse(x, base - tall * (0.72 + i * 0.024), half, tall * 0.055, 0, Math.PI, TAU);
        ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(x - tall * 0.011, base - tall * 0.875);
    ctx.lineTo(x, base - tall * 1.03);
    ctx.lineTo(x + tall * 0.011, base - tall * 0.875);
    ctx.fill();
}

export default {
    create({ width, height }) {
        const random = rng(1931);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const river = height * 0.8;
        const ex = width * (phone ? 0.7 : 0.63);
        const tall = Math.min(height * 0.52, width * 1.15);
        const stars = makeStars(random, width, height, { count: 60, share: 0.35, maxSize: 0.8 });
        const clouds = makeClouds(random, 7, 0.16, 0.52, { size: 1.2 });
        const glints = makeGlints(random, 110);
        const crowd = (u) => 0.55 + 0.5 * Math.exp(-(((u - 0.62) / 0.24) ** 2)) + 0.32 * Math.exp(-(((u - 0.12) / 0.12) ** 2));
        const rows = [
            [makeSkyline(random, width, { minW: 12 * s, maxW: 30 * s, minH: 70 * s, maxH: 230 * s, lit: 0, shape: crowd }), '#8E5A7C', '', 0],
            [makeSkyline(random, width, { minW: 20 * s, maxW: 44 * s, minH: 54 * s, maxH: 200 * s, lit: 0.14, shape: crowd }), '#573A68', WARM, 0.55],
            [makeSkyline(random, width, { minW: 28 * s, maxW: 62 * s, minH: 26 * s, maxH: 112 * s, lit: 0.2, cell: 7.5, shape: crowd }), '#241B40', WARM, 0.85],
        ];

        // the bridge: one tower near us, the deck and cables running away to the right
        const b = { x: width * (phone ? 0.2 : 0.17), top: height * 0.36, w: 92 * s };
        const end = width * (phone ? 1.25 : 0.94);
        const deckAt = (x) => lerp(height * 0.755, river - 4 * s, clamp((x - b.x) / (end - b.x), -1, 1));
        const cableAt = (x) => {
            if (x < b.x) return lerp(b.top, deckAt(0) - 30 * s, clamp((b.x - x) / Math.max(b.x * 1.25, 1), 0, 1) ** 0.8);
            const t = clamp((x - b.x) / (end - b.x), 0, 1);
            return lerp(b.top, deckAt(end) - 3 * s, 1 - (1 - t) ** 2.3);
        };
        const lines = [];
        for (let x = -10; x < end; x += lerp(13, 6, clamp((x - b.x) / (end - b.x), 0, 1)) * s) lines.push([x, cableAt(x), deckAt(x)]);
        const stays = Array.from({ length: 22 }, (_, i) => (i + 1) * 15 * s);

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, river, [[0, '#1A1638'], [0.3, '#46305F'], [0.55, '#94506F'], [0.76, '#E28867'], [0.92, '#FBBF7C'], [1, '#FFDFA6']]);
                drawStars(ctx, stars, frame, '255, 236, 240', 0.5);
                haze(ctx, ex, river, width * 0.6 + 160, height * 0.4, '255, 214, 140', 0.5);
                drawClouds(ctx, clouds, frame, width, height, '255, 164, 146', 0.28);

                drawSkyline(ctx, rows[0][0], river, rows[0][1]);
                haze(ctx, width * 0.6, river, width * 0.9, 130 * s, '255, 190, 134', 0.42);
                drawNeedle(ctx, ex + tall * (phone ? -0.36 : 0.44), river, tall * 0.8);
                drawSkyline(ctx, rows[1][0], river, rows[1][1], frame, rows[1][2], rows[1][3], 1.8 * s);
                drawSpire(ctx, ex, river, tall, frame);
                haze(ctx, width * 0.6, river, width * 0.9, 84 * s, '255, 170, 130', 0.3);
                drawSkyline(ctx, rows[2][0], river, rows[2][1], frame, rows[2][2], rows[2][3], 2 * s);

                ctx.fillStyle = linear(ctx, 0, river, 0, height, [[0, '#8C5064'], [0.16, '#6E416A'], [0.55, '#33244F'], [1, '#141029']]);
                ctx.fillRect(0, river, width, height - river);
                ctx.fillStyle = linear(ctx, 0, river, 0, river + 34 * s, [[0, 'rgba(28, 20, 50, 0.8)'], [1, 'rgba(28, 20, 50, 0)']]);
                ctx.fillRect(0, river, width, 34 * s);
                haze(ctx, ex, river + height * 0.08, 90 * s, height * 0.16, WARM, 0.45);
                drawGlints(ctx, glints, frame, { x: ex, y0: river + 6, y1: height, near: 60 * s, far: 280 * s, color: '255, 206, 150', alpha: 0.75 });

                // cables first, stone after
                ctx.strokeStyle = 'rgba(38, 22, 48, 0.62)';
                ctx.lineWidth = Math.max(0.6, 0.9 * s);
                ctx.beginPath();
                for (const [x, y0, y1] of lines) {
                    ctx.moveTo(x, y0);
                    ctx.lineTo(x, y1);
                }
                for (const d of stays) {
                    ctx.moveTo(b.x, b.top + 8 * s);
                    ctx.lineTo(b.x + d, deckAt(b.x + d));
                    ctx.moveTo(b.x, b.top + 8 * s);
                    ctx.lineTo(b.x - d, deckAt(b.x - d));
                }
                ctx.stroke();
                ctx.strokeStyle = '#2A1B3A';
                ctx.lineWidth = 3.4 * s;
                ctx.beginPath();
                for (const [x, y] of lines) ctx.lineTo(x, y);
                ctx.stroke();
                ctx.strokeStyle = 'rgba(255, 190, 140, 0.55)';
                ctx.lineWidth = 0.9 * s;
                ctx.beginPath();
                for (const [x, y] of lines) ctx.lineTo(x, y - 1.6 * s);
                ctx.stroke();
                ctx.fillStyle = '#251936';
                ctx.beginPath();
                ctx.moveTo(-10, deckAt(-10));
                ctx.lineTo(end, deckAt(end));
                ctx.lineTo(end, deckAt(end) + 2 * s);
                ctx.lineTo(-10, deckAt(-10) + 16 * s);
                ctx.fill();

                const { x, top, w } = b;
                const foot = height * 0.93;
                ctx.fillStyle = linear(ctx, x - w / 2, 0, x + w / 2, 0, [[0, '#33223F'], [0.62, '#5A3A52'], [1, '#B06D62']]);
                ctx.beginPath();
                ctx.rect(x - w * 0.5, top, w, foot - top);
                // two pointed arches above the deck, two below
                for (const [springs, bottom, peak] of [[top + 78 * s, deckAt(x), top + 34 * s], [deckAt(x) + 52 * s, foot, deckAt(x) + 26 * s]]) {
                    for (const side of [-1, 1]) {
                        const cx = x + side * w * 0.215;
                        const half = w * 0.13;
                        ctx.moveTo(cx - half, bottom);
                        ctx.lineTo(cx - half, springs);
                        ctx.quadraticCurveTo(cx - half, peak + 12 * s, cx, peak);
                        ctx.quadraticCurveTo(cx + half, peak + 12 * s, cx + half, springs);
                        ctx.lineTo(cx + half, bottom);
                        ctx.closePath();
                    }
                }
                ctx.fill('evenodd');
                ctx.fillStyle = '#6A4558';
                ctx.fillRect(x - w * 0.55, top - 5 * s, w * 1.1, 7 * s);
                ctx.fillRect(x - w * 0.53, top + 9 * s, w * 1.06, 3 * s);
                ctx.fillStyle = '#251936';
                ctx.fillRect(x - w * 0.56, deckAt(x), w * 1.12, 14 * s);
                ctx.fillStyle = '#20152F';
                ctx.fillRect(x - w * 0.6, foot, w * 1.2, height - foot);
                for (let i = 0; i < 16; i += 1) {
                    const lx = lerp(b.x + 60 * s, end, i / 16);
                    glow(ctx, lx, deckAt(lx) - 4 * s, lerp(13, 5, i / 16) * s, WARM, 0.75);
                }
                vignette(ctx, width, height, '14, 8, 34', 0.4);
            },
        };
    },
};
