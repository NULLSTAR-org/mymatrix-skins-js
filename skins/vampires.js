/**
 * The vampires skin: the castle at midnight, drawn from scratch. Thin gothic spires rise from a crag in front of an
 * enormous garnet moon, a few windows still awake. A long arched bridge leads to the gate, with one caped figure
 * standing on it, and all of it lies mirrored in the lake. Bats circle the towers and mist walks over the water.
 */

import { rng, TAU, clamp, glow, haze, linear, disc, skyGradient, makeStars, drawStars, makeClouds, drawClouds, makeRidge, fillUnder, makeGlints, drawGlints,
    vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 161,
    label: 'vampires',
    wallpaper: 'the castle at midnight',
    font: 'serif',
    palette: { bg: '#0C0408', bg2: '#3B0A18', surface: '#16070C', text: '#F7EAE4', accent: '#FF5266', accent2: '#DDB56E' },
};

// Towers: [x, foot, width, wall height, roof height] in a box about 2 wide, standing on 0.
const TOWERS = [
    [-0.02, 0, 0.2, 0.98, 0.62], [-0.2, 0, 0.13, 0.74, 0.44], [0.17, 0, 0.14, 0.8, 0.5], [-0.36, 0, 0.12, 0.5, 0.36], [0.34, 0, 0.12, 0.58, 0.4],
    [0.5, 0, 0.1, 0.36, 0.3], [-0.5, 0, 0.09, 0.28, 0.26], [0.085, 0.72, 0.05, 0.36, 0.26], [-0.115, 0.62, 0.05, 0.34, 0.24], [0.27, 0.42, 0.045, 0.3, 0.2],
        [-0.29, 0.36, 0.045, 0.26, 0.18],
];
const WALLS = [[-0.52, 0.2], [-0.3, 0.4], [-0.1, 0.62], [0.12, 0.5], [0.3, 0.3]];
const WINDOWS = [[-0.02, 0.8, 1], [-0.02, 0.56, 1.2], [-0.2, 0.6, 0.8], [0.17, 0.64, 0.9], [0.34, 0.44, 0.8], [-0.36, 0.38, 0.8], [0.17, 0.36, 0.8],
    [0.5, 0.25, 0.6], [0.06, 0.3, 0.8], [-0.12, 0.3, 0.8]];

function drawCastle(ctx, x, base, k, frame) {
    ctx.beginPath();
    for (const [tx, foot, w, wall, roof] of TOWERS) {
        const [l, r] = [x + (tx - w / 2) * k, x + (tx + w / 2) * k];
        const eave = base - (foot + wall) * k;
        const lip = w * 0.13 * k;
        ctx.moveTo(l, base - foot * k + 2);
        ctx.lineTo(l, eave + lip);
        ctx.lineTo(l - lip, eave);
        // the spire bows in a little on its way up
        ctx.quadraticCurveTo(x + (tx - w * 0.16) * k, eave - roof * 0.36 * k, x + tx * k, eave - roof * k);
        ctx.quadraticCurveTo(x + (tx + w * 0.16) * k, eave - roof * 0.36 * k, r + lip, eave);
        ctx.lineTo(r, eave + lip);
        ctx.lineTo(r, base - foot * k + 2);
        ctx.closePath();
        ctx.rect(x + tx * k - 0.6, eave - (roof + 0.07) * k, 1.2, 0.08 * k);
    }
    for (const [wx, top] of WALLS) {
        ctx.rect(x + wx * k, base - top * k, 0.23 * k, top * k + 2);
        for (let i = 0; i < 5; i += 1) ctx.rect(x + (wx + i * 0.048) * k, base - (top + 0.024) * k, 0.027 * k, 0.03 * k);
    }
    ctx.fill('nonzero');
    for (const [i, [wx, wy, size]] of WINDOWS.entries()) {
        const a = 0.78 + 0.22 * Math.sin(frame * 0.017 + i * 2.1);
        const [w, h] = [0.017 * size * k, 0.07 * size * k];
        const [cx, cy] = [x + wx * k, base - wy * k];
        haze(ctx, cx, cy, h * 1.5, h * 1.6, '255, 120, 70', 0.4 * a);
        ctx.fillStyle = linear(ctx, 0, cy - h / 2, 0, cy + h / 2, [[0, `rgba(255, 150, 84, ${a})`], [1, `rgba(255, 220, 150, ${a})`]]);
        ctx.beginPath();
        ctx.moveTo(cx - w, cy + h / 2);
        ctx.lineTo(cx - w, cy - h * 0.15);
        ctx.quadraticCurveTo(cx - w, cy - h * 0.38, cx, cy - h / 2);
        ctx.quadraticCurveTo(cx + w, cy - h * 0.38, cx + w, cy - h * 0.15);
        ctx.lineTo(cx + w, cy + h / 2);
        ctx.fill();
    }
}

function drawBat(ctx, x, y, size, flap) {
    const lift = flap * size * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y - size * 0.14);
    for (const side of [1, -1]) {
        ctx.moveTo(x, y - size * 0.12);
        ctx.quadraticCurveTo(x + side * size * 0.4, y - size * 0.3 - lift, x + side * size, y - lift);
        ctx.quadraticCurveTo(x + side * size * 0.8, y - lift * 0.5 + size * 0.02, x + side * size * 0.66, y + size * 0.2 - lift * 0.4);
        ctx.quadraticCurveTo(x + side * size * 0.48, y + size * 0.02 - lift * 0.2, x + side * size * 0.32, y + size * 0.24);
        ctx.quadraticCurveTo(x + side * size * 0.16, y + size * 0.1, x, y + size * 0.28);
    }
    ctx.fill();
}

export default {
    create({ width, height }) {
        const random = rng(1897);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const lake = height * 0.77;
        const cx = width * (phone ? 0.56 : 0.64);
        const k = Math.min(height * 0.31, width * 0.62);
        const base = lake - height * 0.115;
        const moon = { x: cx - k * 0.12, y: height * 0.36, r: Math.min(height * 0.265, width * 0.44) };
        const stars = makeStars(random, width, height, { count: 80, share: 0.55, maxSize: 0.8 });
        const clouds = makeClouds(random, 9, 0.12, 0.6, { size: 1.4, speed: 0.09 });
        const mist = makeClouds(random, 9, 0.75, 0.83, { size: 1.3, speed: 0.12 });
        const far = makeRidge(random, width, lake, height * 0.17, { rough: 0.55 });
        const near = makeRidge(random, width, lake + 3, height * 0.075, { rough: 0.55 });
        const crag = Array.from({ length: 41 }, (_, i) => {
            const t = i / 40;
            const u = Math.abs(t * 2 - 1);
            const rise = u < 0.52 ? 1 : 1 - ((u - 0.52) / 0.48) ** 0.75;
            return [cx + (t * 2 - 1) * k * 1.12, lake + 4 - rise * (lake - base + 3) - (u < 0.52 ? 0 : random() * 10 * s * rise)];
        });
        const bats = Array.from({ length: 11 }, () => ({ r: 0.7 + random() * 0.9, tilt: 0.22 + random() * 0.2, a: random() * TAU, speed: 0.0028 + random() * 0.0022,
            size: (7 + random() * 9) * s, phase: random() * TAU }));
        const glints = makeGlints(random, 110);
        const span = 58 * s;
        const deck = lake - height * 0.05;
        const bridgeEnd = cx - k * 0.72;

        const drawLand = (ctx, frame) => {
            fillUnder(ctx, far, lake, linear(ctx, 0, lake - height * 0.17, 0, lake, [[0, '#4A1022'], [1, '#7A2030']]));
            haze(ctx, width / 2, lake, width * 0.8, 54 * s, '232, 92, 84', 0.24);
            fillUnder(ctx, near, lake, '#26080F');
            ctx.fillStyle = '#12050B';
            drawCastle(ctx, cx, base, k, frame);
            fillUnder(ctx, crag, lake, linear(ctx, 0, base, 0, lake, [[0, '#12050B'], [1, '#1E0810']]));
            // the bridge: narrow arches walking out to the shore
            ctx.fillStyle = '#1A0710';
            ctx.beginPath();
            ctx.moveTo(-10, deck);
            ctx.lineTo(bridgeEnd, deck);
            ctx.lineTo(cx - k * 0.5, base + 6 * s);
            ctx.lineTo(cx - k * 0.4, lake);
            ctx.lineTo(-10, lake);
            ctx.closePath();
            for (let x = bridgeEnd - span * 0.4; x > -span; x -= span) {
                ctx.moveTo(x + span * 0.36, lake + 1);
                ctx.lineTo(x + span * 0.36, deck + 24 * s);
                ctx.quadraticCurveTo(x + span * 0.34, deck + 11 * s, x, deck + 7 * s);
                ctx.quadraticCurveTo(x - span * 0.34, deck + 11 * s, x - span * 0.36, deck + 24 * s);
                ctx.lineTo(x - span * 0.36, lake + 1);
                ctx.closePath();
            }
            ctx.fill('evenodd');
            ctx.fillRect(-10, deck - 4 * s, bridgeEnd + 10, 1.6 * s);
            for (let x = bridgeEnd; x > 0; x -= 8 * s) ctx.fillRect(x, deck - 4 * s, 1.2 * s, 5 * s);
            // the count, small and very still; only the cape moves
            const fx = Math.max(bridgeEnd - (phone ? 26 : 190) * s, 24);
            const h = 38 * s;
            const stir = Math.sin(frame * 0.014) * 3 * s;
            ctx.fillStyle = '#0B0307';
            ctx.beginPath();
            ctx.moveTo(fx - 1.5 * s, deck - h * 0.82);
            ctx.quadraticCurveTo(fx - 8 * s, deck - h * 0.55, fx - 12 * s - stir, deck - 1);
            ctx.lineTo(fx + 7 * s, deck);
            ctx.quadraticCurveTo(fx + 7 * s, deck - h * 0.5, fx + 2 * s, deck - h * 0.82);
            ctx.lineTo(fx + 5 * s, deck - h * 0.92);
            ctx.lineTo(fx, deck - h * 0.84);
            ctx.lineTo(fx - 5 * s, deck - h * 0.92);
            ctx.fill();
            disc(ctx, fx, deck - h * 0.91, 3 * s, '#0B0307');
        };

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, lake, [[0, '#0B0308'], [0.35, '#260814'], [0.7, '#5A1424'], [1, '#9C3034']]);
                drawStars(ctx, stars, frame, '255, 214, 206', 0.5);

                const { x, y, r } = moon;
                haze(ctx, x, y, r * 2.5, r * 2.3, '255, 74, 66', 0.42);
                const face = ctx.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
                for (const [at, c] of [[0, '#FFC9A0'], [0.4, '#F47A5E'], [0.8, '#CC3A40'], [1, '#A3262F']]) face.addColorStop(at, c);
                disc(ctx, x, y, r, face);
                ctx.save();
                ctx.beginPath();
                ctx.arc(x, y, r, 0, TAU);
                ctx.clip();
                for (const [dx, dy, q] of [[-0.4, -0.28, 0.36], [0.08, -0.48, 0.24], [0.42, -0.12, 0.34], [-0.52, 0.24, 0.26], [0.55, 0.36, 0.22],
                    [-0.14, 0.12, 0.2]]) haze(ctx, x + dx * r, y + dy * r, q * r * 1.35, q * r, '130, 18, 34', 0.36);
                ctx.restore();
                drawClouds(ctx, clouds, frame, width, height, '44, 8, 20', 0.55);
                drawClouds(ctx, clouds.slice(0, 4), frame + 500, width, height * 0.98, '255, 128, 104', 0.13);

                drawLand(ctx, frame);
                ctx.fillStyle = '#140409';
                for (const b of bats) {
                    const a = b.a + frame * b.speed;
                    const bx = cx + Math.cos(a) * b.r * k * 0.95;
                    const by = base - k * 1.05 + Math.sin(a) * b.r * k * b.tilt - Math.sin(a * 3 + b.phase) * 12 * s;
                    drawBat(ctx, bx, by, b.size * (1 + 0.25 * Math.sin(a)), Math.sin(frame * 0.16 + b.phase));
                }

                // the lake, with the whole shore upside down in it
                ctx.fillStyle = linear(ctx, 0, lake, 0, height, [[0, '#8A2A30'], [0.35, '#4A1220'], [1, '#10040A']]);
                ctx.fillRect(0, lake, width, height - lake);
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, lake, width, height - lake);
                ctx.clip();
                ctx.translate(0, lake * 1.42);
                ctx.scale(1, -0.42);
                ctx.globalAlpha = 0.6;
                drawLand(ctx, frame);
                ctx.restore();
                ctx.fillStyle = linear(ctx, 0, lake, 0, height, [[0, 'rgba(24, 6, 14, 0)'], [1, 'rgba(12, 3, 8, 0.9)']]);
                ctx.fillRect(0, lake, width, height - lake);
                haze(ctx, x, lake + 30 * s, r * 0.8, 70 * s, '255, 110, 84', 0.24);
                drawGlints(ctx, glints, frame, { x, y0: lake + 5, y1: height, near: r * 0.5, far: r * 0.85, color: '255, 156, 118', alpha: 0.6 });
                drawClouds(ctx, mist, frame, width, height, '236, 150, 142', 0.26);
                glow(ctx, cx - k * 0.02, base - k * 0.1, k * 0.16, '255, 130, 74', 0.22);
                vignette(ctx, width, height, '8, 0, 5', 0.5);
            },
        };
    },
};
