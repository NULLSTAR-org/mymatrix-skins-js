/**
 * San Francisco skin: the bay at golden hour, sliding slowly into dusk and back.
 * On the left the Golden Gate Bridge in International Orange spans the strait from the Marin hills, its deck
 * lights twinkling and its tower lights pulsing, while Karl the fog rolls in through the towers in soft bands.
 * A big low sun sets behind the span and spills a glittering path across the water, where sailboats drift and a
 * lighthouse blinks on a little island. On the right the hilly skyline: a pyramid tower, a fluted tower on its
 * hill, lit windows, and the three-pronged TV tower blinking red on the highest hill, wrapped in its own fog.
 * Along the bottom a cable car climbs a steep street on the left and a row of pastel Victorian houses lines the
 * park on the right. Gulls glide across the sky, and every so often a line of pelicans skims low over the water.
 */

import { rng, TAU, lerp, clamp, makeStars, drawStars, glow } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 30,
    label: 'san francisco',
    wallpaper: 'fog city',
    font: 'modern',
    palette: { bg: '#120F26', bg2: '#3A1A2A', surface: '#18142C', text: '#F1EDF2', accent: '#FF7A4D', accent2: '#E8B26A' },
};

const BRIDGE = '#C0362C';
const BRIDGE_SHADE = '#7A2019';
const GOLD = '255, 196, 112';
const WARM = '255, 214, 150';
const RED = '255, 72, 60';
const CYCLE = 9000; // frames for one gold → dusk → gold swing (about two and a half minutes)
const PASTELS = ['#E9A3B8', '#9ED3C6', '#F4D58D', '#B9A7E3', '#93BCE6', '#F3B48C', '#C9E39A'];
const TRIMS = ['#9A4F72', '#3E7D74', '#A8803A', '#6858A4', '#3E6D9E', '#A86445', '#6E8E3E'];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Mixes two parsed colors: t = 0 gives a, 1 gives b. */
function mix(a, b, t) {
    return `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;
}

/** A position that loops through [lo, hi) as the frames go by: stateless, so the still frame and resizes agree. */
function loop(start, speed, frame, lo, hi) {
    const span = hi - lo;
    return lo + ((((start + speed * frame - lo) % span) + span) % span);
}

/** A soft, lumpy cloud band painted once on a small canvas, then stamped for every fog puff and cloud. */
function makeCloudSprite(doc, color) {
    const canvas = doc?.createElement?.('canvas');
    const g = canvas?.getContext?.('2d');
    if (!g) return null;
    canvas.width = 256;
    canvas.height = 96;
    // Each blob stays inside the canvas, so the stamp never shows a hard edge.
    for (const [x, y, r] of [[62, 52, 40], [100, 46, 44], [146, 48, 44], [192, 52, 40], [128, 52, 44], [84, 56, 36], [172, 56, 36]]) {
        const grad = g.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, `rgba(${color}, 0.34)`);
        grad.addColorStop(0.6, `rgba(${color}, 0.14)`);
        grad.addColorStop(1, `rgba(${color}, 0)`);
        g.fillStyle = grad;
        g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    return canvas;
}

/** One leg of a bridge tower: tapering in steps, lit on its sunward (left) side. */
function drawTowerLeg(ctx, x, base, top, w) {
    const steps = 4;
    const h = (base - top) / steps;
    for (let i = 0; i < steps; i += 1) {
        const lw = w * (1 - i * 0.1);
        const y = base - h * (i + 1);
        ctx.fillStyle = BRIDGE;
        ctx.fillRect(x - lw / 2, y, lw, h + 0.5);
        ctx.fillStyle = BRIDGE_SHADE;
        ctx.fillRect(x + lw * 0.1, y, lw * 0.4, h + 0.5);
    }
}

function drawTower(ctx, x, base, top, legW, frame, lightAlpha) {
    const gap = legW * 1.5;
    drawTowerLeg(ctx, x - gap, base, top, legW);
    drawTowerLeg(ctx, x + gap, base, top, legW);
    // Portal struts between the legs, and an art-deco cap.
    ctx.fillStyle = BRIDGE;
    const h = base - top;
    for (const k of [0.02, 0.27, 0.5, 0.72]) {
        ctx.fillRect(x - gap, top + h * k, gap * 2, legW * 0.9);
    }
    ctx.fillRect(x - gap - legW * 0.6, top - legW * 0.4, gap * 2 + legW * 1.2, legW * 0.6);
    // Aviation lights pulse softly on top.
    const pulse = 0.5 + 0.5 * Math.sin(frame * 0.045);
    glow(ctx, x, top - legW, legW * 4, RED, 0.5 * pulse * lightAlpha);
    ctx.fillStyle = `rgba(${RED}, ${0.4 + 0.6 * pulse})`;
    ctx.fillRect(x - gap - 1, top - legW * 0.9, 2, 2);
    ctx.fillRect(x + gap - 1, top - legW * 0.9, 2, 2);
}

function drawGull(ctx, x, y, s, lift) {
    ctx.beginPath();
    ctx.moveTo(x - s, y + lift);
    ctx.quadraticCurveTo(x - s * 0.45, y - s * 0.4 + lift * 0.2, x, y);
    ctx.quadraticCurveTo(x + s * 0.45, y - s * 0.4 + lift * 0.2, x + s, y + lift);
    ctx.stroke();
}

function drawPelican(ctx, x, y, s, beat) {
    // Broad flat wings with a slight bend, a heavy body and the long bill, flying left.
    const lift = Math.sin(beat) * s * 0.25;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.2, y);
    ctx.quadraticCurveTo(x, y - s * 0.3 - lift, x + s * 0.2, y - s * 0.1);
    ctx.lineTo(x + s * 1.1, y - lift * 0.6 - s * 0.05);
    ctx.lineTo(x + s * 0.25, y + s * 0.06);
    ctx.lineTo(x - s * 0.55, y + s * 0.04);
    ctx.lineTo(x - s * 0.95, y + s * 0.1);
    ctx.lineTo(x - s * 0.5, y - s * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - s * 0.2, y - s * 0.02);
    ctx.lineTo(x - s * 1.05, y - s * 0.02 - lift * 0.6);
    ctx.lineTo(x - s * 0.1, y - s * 0.18);
    ctx.closePath();
    ctx.fill();
}

function drawSailboat(ctx, x, y, s, frame, phase, sunlit) {
    const tilt = Math.sin(frame * 0.02 + phase) * 0.04;
    ctx.save();
    ctx.translate(x, y + Math.sin(frame * 0.03 + phase) * 0.6);
    // Reflection first, faint and stretched.
    ctx.fillStyle = 'rgba(247, 230, 200, 0.12)';
    ctx.beginPath();
    ctx.moveTo(0, s * 0.2);
    ctx.lineTo(0, s * 1.6);
    ctx.lineTo(s * 0.6, s * 0.2);
    ctx.fill();
    ctx.rotate(tilt);
    ctx.fillStyle = '#1c1630';
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, 0);
    ctx.lineTo(s * 0.7, 0);
    ctx.lineTo(s * 0.5, s * 0.2);
    ctx.lineTo(-s * 0.4, s * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = sunlit;
    ctx.beginPath();
    ctx.moveTo(0, -s * 1.5);
    ctx.lineTo(s * 0.62, -s * 0.08);
    ctx.lineTo(0, -s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(-s * 0.06, -s * 1.3);
    ctx.lineTo(-s * 0.06, -s * 0.08);
    ctx.lineTo(-s * 0.5, -s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();
}

/** A Victorian row house: pastel front, pointed gable, a bay window column and white trim. */
function drawLady(ctx, h, lit, frame, dusk) {
    const { x, base, w, ht, body, trim } = h;
    const top = base - ht;
    ctx.fillStyle = body;
    ctx.fillRect(x, top, w, ht);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.04, top + 1);
    ctx.lineTo(x + w / 2, top - w * 0.55);
    ctx.lineTo(x + w * 1.04, top + 1);
    ctx.fill();
    // Trim: gable outline, cornice, the bay column and a round attic window.
    ctx.strokeStyle = trim;
    ctx.lineWidth = Math.max(1, w * 0.03);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.04, top + 1);
    ctx.lineTo(x + w / 2, top - w * 0.55);
    ctx.lineTo(x + w * 1.04, top + 1);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 250, 240, 0.85)';
    ctx.fillRect(x - w * 0.04, top, w * 1.08, Math.max(1.5, w * 0.04));
    ctx.fillRect(x - w * 0.02, top + ht * 0.5, w * 1.04, Math.max(1, w * 0.03));
    ctx.fillStyle = trim;
    ctx.fillRect(x + w * 0.06, top + ht * 0.08, w * 0.46, ht * 0.84);
    ctx.fillRect(x + w * 0.66, top + ht * 0.62, w * 0.24, ht * 0.38);
    // Windows: warm when lit, dusky glass when not.
    const glass = 'rgba(40, 36, 70, 0.85)';
    for (let row = 0; row < 2; row += 1) {
        const wy = top + ht * (0.13 + row * 0.42);
        for (let i = 0; i < 3; i += 1) {
            const on = lit[row * 3 + i] && Math.sin(frame * 0.004 + h.phase + i + row * 2) > -0.8;
            ctx.fillStyle = on ? `rgba(${WARM}, ${0.55 + 0.45 * dusk})` : glass;
            ctx.fillRect(x + w * (0.09 + i * 0.14), wy, w * 0.1, ht * 0.28);
        }
        ctx.fillStyle = lit[6 + row] ? `rgba(${WARM}, ${0.5 + 0.5 * dusk})` : glass;
        ctx.fillRect(x + w * 0.66, wy, w * 0.22, ht * 0.22);
    }
    ctx.beginPath();
    ctx.arc(x + w / 2, top - w * 0.2, w * 0.08, 0, TAU);
    ctx.fillStyle = lit[8] ? `rgba(${WARM}, 0.9)` : glass;
    ctx.fill();
    // Dusk deepens over the pastels.
    ctx.fillStyle = `rgba(28, 20, 60, ${0.1 + 0.35 * dusk})`;
    ctx.fillRect(x - w * 0.05, top - w * 0.6, w * 1.1, ht + w * 0.6);
}

function drawCableCar(ctx, x, y, angle, L, frame, dusk) {
    const H = L * 0.46;
    ctx.save();
    ctx.translate(x, y + Math.sin(frame * 0.25) * 0.4);
    ctx.rotate(angle);
    // Headlight on the uphill end.
    glow(ctx, L * 0.55, -H * 0.35, L * 0.5, WARM, 0.25 + 0.35 * dusk);
    ctx.fillStyle = '#1a1424';
    for (const dx of [-0.3, 0.3]) {
        ctx.beginPath();
        ctx.arc(dx * L, -1, L * 0.05, 0, TAU);
        ctx.fill();
    }
    ctx.fillStyle = '#B3302A';
    ctx.fillRect(-L / 2, -H * 0.42, L, H * 0.36);
    ctx.fillStyle = '#EADDBE';
    ctx.fillRect(-L * 0.34, -H * 0.82, L * 0.68, H * 0.42);
    // Open ends with their poles and a step.
    ctx.fillStyle = '#7d2420';
    ctx.fillRect(-L / 2, -H * 0.82, L * 0.03, H * 0.42);
    ctx.fillRect(L * 0.47, -H * 0.82, L * 0.03, H * 0.42);
    ctx.fillRect(-L * 0.36, -H * 0.82, L * 0.02, H * 0.42);
    ctx.fillRect(L * 0.34, -H * 0.82, L * 0.02, H * 0.42);
    ctx.fillStyle = '#d9b25a';
    ctx.fillRect(-L * 0.52, -H * 0.08, L * 1.04, H * 0.05);
    // Lit windows, a few riders.
    for (let i = 0; i < 5; i += 1) {
        const wx = -L * 0.3 + i * L * 0.125;
        ctx.fillStyle = `rgba(${WARM}, ${0.75 + 0.25 * dusk})`;
        ctx.fillRect(wx, -H * 0.74, L * 0.095, H * 0.26);
        if (i % 2 === 0) {
            ctx.fillStyle = '#3a2a3a';
            ctx.beginPath();
            ctx.arc(wx + L * 0.047, -H * 0.6, L * 0.022, 0, TAU);
            ctx.fill();
        }
    }
    // Riders hanging off the open ends.
    ctx.fillStyle = '#2a1e2e';
    ctx.fillRect(-L * 0.46, -H * 0.72, L * 0.04, H * 0.5);
    ctx.fillRect(L * 0.4, -H * 0.7, L * 0.04, H * 0.48);
    ctx.fillStyle = '#4a2c24';
    ctx.fillRect(-L * 0.54, -H * 0.94, L * 1.08, H * 0.13);
    ctx.fillRect(-L * 0.38, -H * 1.03, L * 0.76, H * 0.1);
    ctx.fillStyle = `rgba(${WARM}, 0.7)`;
    for (let i = 0; i < 6; i += 1) ctx.fillRect(-L * 0.33 + i * L * 0.13, -H * 1.0, L * 0.05, H * 0.05);
    ctx.fillStyle = `rgba(28, 20, 60, ${0.25 * dusk})`;
    ctx.fillRect(-L * 0.55, -H * 1.05, L * 1.1, H * 1.05);
    ctx.restore();
}

export default {
    create({ width, height }) {
        const W = width;
        const H = height;
        const random = rng(415);
        const hy = H * 0.67; // the horizon, where the bay meets the sky

        // Sky, water and land colors for gold (a) and dusk (b).
        const C = {
            marinA: rgb('#4a3358'), marinB: rgb('#211936'),
            cityA: rgb('#3e2c58'), cityB: rgb('#1f1937'),
            nearA: rgb('#2c2140'), nearB: rgb('#141029'),
            sunA: rgb('#FFD98E'), sunB: rgb('#FF8A5B'),
            sailA: rgb('#FBE8C6'), sailB: rgb('#E7B7A8'),
            parkA: rgb('#24352e'), parkB: rgb('#121c1c'),
        };

        const stars = makeStars(random, W, H, { count: 70, share: 0.4, maxSize: 1.2 });

        // The bridge: two towers, the main cable's curve, suspenders, the deck and its lights.
        const t1x = W * 0.085;
        const t2x = W * 0.37;
        const deckY = hy - clamp(H * 0.05, 24, 50);
        const topY = hy - clamp(H * 0.34, 150, 330);
        const legW = clamp(W * 0.006, 3.5, 9);
        const anchorL = -W * 0.04;
        const anchorR = t2x + (t2x - t1x) * 0.42;
        const lowY = deckY - (deckY - topY) * 0.06;
        const cableY = (x) => {
            if (x < t1x) {
                const u = (x - anchorL) / (t1x - anchorL);
                return lerp(deckY - 6, topY, u) + Math.sin(u * Math.PI) * (deckY - topY) * 0.08;
            }
            if (x > t2x) {
                const u = (x - t2x) / (anchorR - t2x);
                return lerp(topY, deckY - 4, u) + Math.sin(u * Math.PI) * (deckY - topY) * 0.08;
            }
            const mid = (t1x + t2x) / 2;
            const k = (x - mid) / ((t2x - t1x) / 2);
            return lowY + (topY - lowY) * k * k;
        };
        const cable = [];
        for (let x = anchorL; x <= anchorR; x += 4) cable.push([x, cableY(x)]);
        cable.push([anchorR, cableY(anchorR)]);
        const hangers = [];
        const hangerStep = clamp(W * 0.007, 5, 10);
        for (let x = anchorL; x < anchorR; x += hangerStep) {
            if (Math.abs(x - t1x) > legW * 2.5 && Math.abs(x - t2x) > legW * 2.5) hangers.push([x, cableY(x)]);
        }
        const deckLights = [];
        for (let x = 4; x < anchorR + W * 0.03; x += clamp(W * 0.01, 7, 14)) deckLights.push({ x, phase: random() * TAU });

        // The sun, low behind the span.
        const sunR = clamp(H * 0.085, 36, 88);
        const sunX = (t1x + t2x) / 2 + W * 0.03;

        // Sunset glitter on the water, in a widening cone below the sun.
        const waterH = H * 0.9 - hy;
        const glints = Array.from({ length: 120 }, () => {
            const v = random();
            return {
                x: sunX + (random() - 0.5) * (sunR * 0.8 + v * sunR * 4),
                y: hy + 2 + Math.pow(v, 1.5) * waterH,
                len: 3 + v * 14 + random() * 6,
                fade: 1 - v * 0.5,
                speed: 0.03 + random() * 0.06,
                phase: random() * TAU,
            };
        });
        const ripples = Array.from({ length: 40 }, () => {
            const v = random();
            return { x: random() * W, y: hy + 4 + v * v * waterH, len: 20 + v * 70, speed: 0.05 + random() * 0.1 };
        });

        // Fog puffs: low over the water behind the bridge, a band rolling through the towers, wisps on the city hill.
        const puffW = clamp(W * 0.2, 150, 320);
        const backFog = Array.from({ length: 6 }, () => ({
            x: random() * W * 0.7, y: hy - H * (0.01 + random() * 0.06), w: puffW * (1.2 + random() * 0.8), h: puffW * 0.3, a: 0.5 + random() * 0.4, speed: 0.08 + random() * 0.12,
        }));
        const towerFog = Array.from({ length: 9 }, () => ({
            x: random() * W * 0.8, y: lerp(topY + (deckY - topY) * 0.3, deckY + 8, random()), w: puffW * (0.8 + random() * 0.7), h: puffW * (0.22 + random() * 0.14), a: 0.7 + random() * 0.5, speed: 0.15 + random() * 0.25,
        }));
        const hillFog = Array.from({ length: 3 }, () => ({
            x: W * (0.8 + random() * 0.3), y: hy - H * (0.03 + random() * 0.05), w: puffW * (0.7 + random() * 0.4), h: puffW * 0.22, a: 0.5 + random() * 0.3, speed: 0.06 + random() * 0.06,
        }));
        const clouds = Array.from({ length: 6 }, (_, i) => ({
            x: random() * W, y: H * (0.08 + i * 0.05 + random() * 0.03), w: clamp(W * 0.3, 200, 520) * (0.7 + random() * 0.6), h: 26 + random() * 26, speed: 0.03 + random() * 0.05, a: 0.6 + random() * 0.4,
        }));

        // The city hills on the right, with the TV-tower hill at the far right and a small hill for the fluted tower.
        const bump = (x, at, spread, tall) => tall * Math.exp(-(((x - at) / spread) ** 2));
        const sutroX = W * 0.95;
        const coitX = W * 0.665;
        const cityY = (x) => hy - H * 0.018 - H * 0.008 * Math.sin(x * 0.02) - bump(x, sutroX, W * 0.06, H * 0.09) - bump(x, coitX, W * 0.025, H * 0.028);
        const cityHill = [];
        for (let x = W * 0.48; x <= W + 12; x += 8) cityHill.push([x, cityY(x)]);
        const peak = clamp(Math.min(H * 0.12, W * 0.12), 50, 120);
        const towerX = W * 0.8;
        const roundX = W * 0.845;
        const buildings = [];
        for (let x = W * 0.715; x < W * 0.905;) {
            const bw = clamp(W * 0.011, 6, 18) * (0.7 + random() * 0.8);
            const near = Math.exp(-(((x - W * 0.81) / (W * 0.06)) ** 2));
            const bh = H * 0.015 + peak * near * (0.4 + random() * 0.6);
            if (Math.abs(x + bw / 2 - towerX) > bw && Math.abs(x + bw / 2 - roundX) > bw * 0.8) buildings.push({ x, w: bw, h: bh });
            x += bw + random() * 2;
        }
        const roundTower = { x: roundX, w: clamp(W * 0.014, 8, 20), h: peak * 1.2 };
        buildings.push({ x: roundTower.x - roundTower.w / 2, w: roundTower.w, h: roundTower.h, round: true });
        // Lit office windows, one flat list so they paint in a single color pass.
        const windows = [];
        for (const b of buildings) {
            const base = cityY(b.x + b.w / 2);
            for (let wy = base - b.h + 4; wy < base - 3; wy += 5) {
                for (let wx = b.x + 2; wx < b.x + b.w - 2; wx += 4) {
                    if (random() < 0.24) windows.push(wx, wy);
                }
            }
        }
        const pyramid = { x: towerX, base: cityY(towerX) + 4, w: clamp(W * 0.022, 12, 30), h: peak * 1.55 };
        const coit = { x: coitX, base: cityY(coitX) + 2, w: clamp(W * 0.005, 3.5, 7), h: clamp(H * 0.045, 20, 42) };
        const sutro = { x: sutroX, base: cityY(sutroX) + 2, h: clamp(Math.min(H * 0.17, W * 0.12), 48, 160) };
        const island = { x: W * 0.56, w: clamp(W * 0.035, 22, 54) };

        // Boats crossing the bay.
        const boats = Array.from({ length: 3 }, (_, i) => ({
            x: random() * W, y: hy + H * (0.012 + i * 0.03 + random() * 0.01), s: clamp(W * 0.009, 7, 13) * (0.75 + i * 0.25), speed: (random() < 0.5 ? -1 : 1) * (0.08 + random() * 0.12), phase: random() * TAU,
        }));

        // Gulls gliding across the sky.
        const gulls = Array.from({ length: Math.max(5, Math.round(W / 220)) }, () => ({
            x: random() * W, y: H * (0.07 + random() * 0.38), s: clamp(W * 0.008, 6, 12) * (0.7 + random() * 0.6), speed: (random() < 0.5 ? -1 : 1) * (0.25 + random() * 0.55), phase: random() * TAU,
        }));

        // The steep street on the left, rising to a crest; row houses step up along it; the cable car climbs it.
        const crestX = Math.max(W * 0.33, Math.min(220, W * 0.6));
        const streetBottom = H * 0.99;
        const crestY = H - Math.min(H * 0.19, crestX * 0.45);
        const streetY = (x) => lerp(streetBottom, crestY, x / crestX);
        const slope = Math.atan2(crestY - streetBottom, crestX);
        const rowW = clamp(W * 0.042, 28, 58);
        const rows = [];
        for (let x = -rowW * 0.3; x + rowW <= crestX + 2; x += rowW) {
            const base = streetY(x + rowW) - 2;
            const lit = Array.from({ length: 6 }, () => random() < 0.45);
            rows.push({ x, base, h: rowW * (1.05 + random() * 0.35), shade: 30 + Math.floor(random() * 16), lit });
        }
        const lamps = [0.12, 0.42, 0.78].map((u) => ({ x: crestX * u, h: clamp(H * 0.05, 26, 44) }));
        const carL = clamp(W * 0.065, 46, 96);

        // The Painted Ladies along the bottom right, stepping up the hill behind the park.
        const ladyW = clamp(W * 0.04, 30, 60);
        const ladyStart = Math.max(W * 0.6, crestX + W * 0.08);
        const ladies = [];
        for (let x = ladyStart, i = 0; x < W + ladyW; x += ladyW * 1.02, i += 1) {
            const u = (x - ladyStart) / Math.max(W - ladyStart, 1);
            ladies.push({
                x, base: lerp(H * 0.93, H * 0.885, u), w: ladyW, ht: ladyW * 1.75,
                body: PASTELS[i % PASTELS.length], trim: TRIMS[i % TRIMS.length],
                lit: Array.from({ length: 9 }, () => random() < 0.55), phase: random() * TAU,
            });
        }
        const treeCount = Math.max(3, Math.round((W - ladyStart) / 160));
        const parkTrees = Array.from({ length: treeCount }, (_, i) => ({
            x: lerp(ladyStart + ladyW * 0.5, W - ladyW * 0.4, i / (treeCount - 1)) + (random() - 0.5) * ladyW,
            r: ladyW * (0.45 + random() * 0.25),
        }));

        let sprites = null;
        let grads = null;
        let back = null; // sky and water, repainted only when the dusk has moved on a little
        let backDusk = -1;

        return {
            draw(ctx, frame) {
                // Gradients and cloud sprites are made once, on the first frame.
                if (!grads) {
                    const sky = (stops) => {
                        const g = ctx.createLinearGradient(0, 0, 0, hy);
                        for (const [at, c] of stops) g.addColorStop(at, c);
                        return g;
                    };
                    const sea = (stops) => {
                        const g = ctx.createLinearGradient(0, hy, 0, H);
                        for (const [at, c] of stops) g.addColorStop(at, c);
                        return g;
                    };
                    grads = {
                        skyA: sky([[0, '#2b2556'], [0.32, '#6a3b72'], [0.6, '#c45c66'], [0.82, '#f08f50'], [1, '#ffc77e']]),
                        skyB: sky([[0, '#0b0d2a'], [0.4, '#261c4c'], [0.75, '#6e2f5e'], [1, '#c85a42']]),
                        seaA: sea([[0, '#d98058'], [0.12, '#8a4a66'], [0.45, '#3a2c5a'], [1, '#15142e']]),
                        seaB: sea([[0, '#7a3550'], [0.15, '#3a2350'], [0.5, '#1c1838'], [1, '#0a0b20']]),
                    };
                    const doc = ctx.canvas?.ownerDocument;
                    sprites = { fog: makeCloudSprite(doc, '240, 234, 244'), cloud: makeCloudSprite(doc, '255, 178, 150') };
                    const ratio = ctx.getTransform?.().a || 1;
                    back = doc?.createElement?.('canvas') || null;
                    if (back) {
                        back.width = Math.ceil(W * ratio);
                        back.height = Math.ceil(H * ratio);
                        back.ctx = back.getContext('2d');
                        back.ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
                        if (!back.ctx) back = null;
                    }
                }
                const dusk = 0.85 * (0.5 - 0.5 * Math.cos(((frame + 1500) / CYCLE) * TAU));
                const fogBreath = 0.8 + 0.2 * Math.sin(frame * 0.0011 + 1);

                // Sky and water: gold with the dusk fading over them, plus the sun's long reflection.
                const paintBack = (g) => {
                    g.fillStyle = grads.skyA;
                    g.fillRect(0, 0, W, hy + 1);
                    g.fillStyle = grads.seaA;
                    g.fillRect(0, hy, W, H - hy);
                    g.globalAlpha = dusk;
                    g.fillStyle = grads.skyB;
                    g.fillRect(0, 0, W, hy + 1);
                    g.fillStyle = grads.seaB;
                    g.fillRect(0, hy, W, H - hy);
                    g.globalAlpha = 1;
                    g.save();
                    g.translate(sunX, hy);
                    g.scale(0.3, 1);
                    glow(g, 0, 0, waterH * 0.8, GOLD, 0.35 * (1 - 0.5 * dusk));
                    g.restore();
                };
                if (back) {
                    if (Math.abs(dusk - backDusk) > 0.008) {
                        paintBack(back.ctx);
                        backDusk = dusk;
                    }
                    ctx.drawImage(back, 0, 0, W, H);
                } else {
                    paintBack(ctx);
                }
                drawStars(ctx, stars, frame, '255, 244, 230', 0.85 * dusk);

                // Sunset-lit cloud streaks drifting very slowly.
                if (sprites.cloud) {
                    for (const c of clouds) {
                        const x = loop(c.x, c.speed, frame, -c.w, W + c.w);
                        ctx.globalAlpha = c.a * (1 - 0.55 * dusk);
                        ctx.drawImage(sprites.cloud, x - c.w / 2, c.y - c.h / 2, c.w, c.h);
                    }
                    ctx.globalAlpha = 1;
                }

                // The sun sinks a little as dusk comes, with haze bands across its lower edge.
                const sunY = hy - sunR * 0.55 + dusk * sunR * 0.55;
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, 0, W, hy);
                ctx.clip();
                glow(ctx, sunX, sunY, sunR * 4.5, GOLD, 0.38 * (1 - 0.5 * dusk));
                ctx.fillStyle = mix(C.sunA, C.sunB, dusk);
                ctx.beginPath();
                ctx.arc(sunX, sunY, sunR, 0, TAU);
                ctx.fill();
                glow(ctx, sunX - sunR * 0.2, sunY - sunR * 0.2, sunR * 0.9, '255, 248, 220', 0.45 * (1 - dusk * 0.6));
                ctx.save();
                ctx.beginPath();
                ctx.arc(sunX, sunY, sunR, 0, TAU);
                ctx.clip();
                ctx.fillStyle = 'rgba(196, 92, 102, 0.35)';
                for (const [dy, th] of [[0.25, 0.06], [0.45, 0.09], [0.62, 0.05]]) {
                    ctx.fillRect(sunX - sunR, sunY + sunR * dy, sunR * 2, sunR * th);
                }
                ctx.restore();

                ctx.restore();

                // Marin hills on the far left.
                const mh = clamp(H * 0.15, 60, 150);
                ctx.fillStyle = mix(C.marinA, C.marinB, dusk);
                ctx.beginPath();
                ctx.moveTo(-10, hy + 1);
                ctx.lineTo(-10, hy - mh);
                ctx.quadraticCurveTo(t1x * 0.3, hy - mh * 1.08, t1x * 0.55, hy - mh * 0.6);
                ctx.quadraticCurveTo(t1x * 0.8, hy - mh * 0.15, t1x * 1.05, hy + 1);
                ctx.fill();

                // City hills with the skyline on the right.
                const cityFill = mix(C.cityA, C.cityB, dusk);
                ctx.fillStyle = cityFill;
                for (const b of buildings) {
                    const base = cityY(b.x + b.w / 2) + 6;
                    if (b.round) {
                        ctx.fillRect(b.x, base - b.h + b.w / 2, b.w, b.h - b.w / 2);
                        ctx.beginPath();
                        ctx.arc(b.x + b.w / 2, base - b.h + b.w / 2, b.w / 2, Math.PI, 0);
                        ctx.fill();
                    } else {
                        ctx.fillRect(b.x, base - b.h, b.w, b.h);
                    }
                }
                // The pyramid tower with its two shoulders and spire.
                const p = pyramid;
                ctx.beginPath();
                ctx.moveTo(p.x - p.w / 2, p.base);
                ctx.lineTo(p.x - p.w * 0.12, p.base - p.h * 0.88);
                ctx.lineTo(p.x, p.base - p.h);
                ctx.lineTo(p.x + p.w * 0.12, p.base - p.h * 0.88);
                ctx.lineTo(p.x + p.w / 2, p.base);
                ctx.fill();
                ctx.fillRect(p.x - p.w * 0.26, p.base - p.h * 0.72, p.w * 0.1, p.h * 0.14);
                ctx.fillRect(p.x + p.w * 0.16, p.base - p.h * 0.72, p.w * 0.1, p.h * 0.14);
                ctx.fillRect(p.x - 0.6, p.base - p.h * 1.12, 1.2, p.h * 0.12);
                // Sunlit west faces.
                ctx.fillStyle = `rgba(${GOLD}, ${0.28 * (1 - dusk)})`;
                ctx.beginPath();
                ctx.moveTo(p.x - p.w / 2, p.base);
                ctx.lineTo(p.x, p.base - p.h);
                ctx.lineTo(p.x - p.w * 0.12, p.base);
                ctx.fill();
                for (const b of buildings) ctx.fillRect(b.x, cityY(b.x + b.w / 2) + 6 - b.h + (b.round ? b.w / 2 : 0), 1.2, b.h);
                ctx.fillStyle = `rgba(${WARM}, ${0.35 + 0.6 * dusk})`;
                for (let i = 0; i < windows.length; i += 2) ctx.fillRect(windows[i], windows[i + 1], 1.6, 2);
                const blink = 0.5 + 0.5 * Math.sin(frame * 0.05);
                glow(ctx, p.x, p.base - p.h * 1.12, 8, RED, 0.6 * blink);
                ctx.fillStyle = cityFill;
                ctx.beginPath();
                ctx.moveTo(cityHill[0][0], hy + 1);
                for (const [x, y] of cityHill) ctx.lineTo(x, y);
                ctx.lineTo(W + 12, hy + 1);
                ctx.fill();
                // The fluted tower on its little hill.
                ctx.fillRect(coit.x - coit.w / 2, coit.base - coit.h, coit.w, coit.h);
                ctx.fillRect(coit.x - coit.w * 0.7, coit.base - coit.h - 2, coit.w * 1.4, 2.5);
                ctx.fillStyle = `rgba(${GOLD}, ${0.45 * (1 - dusk)})`;
                ctx.fillRect(coit.x - coit.w / 2, coit.base - coit.h, coit.w * 0.35, coit.h);
                glow(ctx, coit.x, coit.base - coit.h * 0.5, coit.h * 0.7, WARM, 0.18 * dusk);

                // The three-pronged TV tower with its slow red lights.
                const s = sutro;
                const sh = s.h;
                ctx.strokeStyle = mix(C.nearA, C.nearB, dusk);
                ctx.lineWidth = Math.max(1.2, sh * 0.018);
                ctx.beginPath();
                for (const dx of [-0.15, 0, 0.15]) {
                    ctx.moveTo(s.x + dx * sh, s.base);
                    ctx.lineTo(s.x + dx * sh * 0.35, s.base - sh * 0.62);
                }
                ctx.moveTo(s.x - sh * 0.1, s.base - sh * 0.3);
                ctx.lineTo(s.x + sh * 0.1, s.base - sh * 0.3);
                ctx.moveTo(s.x - sh * 0.17, s.base - sh * 0.62);
                ctx.lineTo(s.x + sh * 0.17, s.base - sh * 0.62);
                ctx.moveTo(s.x - sh * 0.13, s.base - sh * 0.62);
                ctx.lineTo(s.x - sh * 0.16, s.base - sh);
                ctx.moveTo(s.x, s.base - sh * 0.62);
                ctx.lineTo(s.x, s.base - sh * 1.04);
                ctx.moveTo(s.x + sh * 0.13, s.base - sh * 0.62);
                ctx.lineTo(s.x + sh * 0.16, s.base - sh);
                ctx.stroke();
                for (const [dx, dy, ph] of [[-0.16, 1, 0], [0, 1.04, 1.2], [0.16, 1, 2.4], [-0.17, 0.62, 0.6], [0.17, 0.62, 1.8]]) {
                    const a = 0.5 + 0.5 * Math.sin(frame * 0.04 + ph);
                    glow(ctx, s.x + dx * sh, s.base - dy * sh, 7, RED, 0.7 * a);
                    ctx.fillStyle = `rgba(${RED}, ${0.4 + 0.6 * a})`;
                    ctx.fillRect(s.x + dx * sh - 1, s.base - dy * sh - 1, 2, 2);
                }

                // Ripples and glitter on the water.
                ctx.fillStyle = 'rgba(255, 232, 210, 0.07)';
                for (const r of ripples) ctx.fillRect(loop(r.x, r.speed, frame, -r.len, W), r.y, r.len, 1);
                ctx.fillStyle = `rgb(${GOLD})`;
                for (const g of glints) {
                    const t = 0.5 + 0.5 * Math.sin(frame * g.speed + g.phase);
                    ctx.globalAlpha = t * t * t * g.fade * (1 - 0.55 * dusk);
                    ctx.fillRect(g.x - g.len / 2, g.y, g.len, 1.4);
                }
                ctx.globalAlpha = 1;

                // The little island with its lighthouse, blinking every five seconds.
                const iw = island.w;
                ctx.fillStyle = mix(C.cityA, C.cityB, dusk);
                ctx.beginPath();
                ctx.moveTo(island.x - iw / 2, hy + 2);
                ctx.quadraticCurveTo(island.x - iw * 0.3, hy - iw * 0.22, island.x, hy - iw * 0.24);
                ctx.quadraticCurveTo(island.x + iw * 0.35, hy - iw * 0.22, island.x + iw / 2, hy + 2);
                ctx.fill();
                ctx.fillRect(island.x - iw * 0.25, hy - iw * 0.36, iw * 0.4, iw * 0.14);
                ctx.fillRect(island.x + iw * 0.2, hy - iw * 0.5, iw * 0.06, iw * 0.28);
                const flash = Math.max(0, 1 - (frame % 300) / 45);
                glow(ctx, island.x + iw * 0.23, hy - iw * 0.5, iw * 0.7, WARM, 0.15 + 0.55 * flash);

                // Fog lying low behind the bridge.
                const drawPuffs = (puffs, lo, hi, alpha) => {
                    if (!sprites.fog) return;
                    for (const f of puffs) {
                        const x = loop(f.x, f.speed, frame, lo - f.w, hi + f.w);
                        ctx.globalAlpha = f.a * alpha;
                        ctx.drawImage(sprites.fog, x - f.w / 2, f.y - f.h / 2, f.w, f.h);
                    }
                    ctx.globalAlpha = 1;
                };
                drawPuffs(backFog, 0, W * 0.75, 0.8 * fogBreath);

                // Boats on the bay.
                const sail = mix(C.sailA, C.sailB, dusk);
                for (const b of boats) drawSailboat(ctx, loop(b.x, b.speed, frame, -40, W + 40), b.y, b.s, frame, b.phase, sail);

                // Reflections of the towers, wobbling in the water.
                for (const tx of [t1x, t2x]) {
                    for (let k = 0; k < 8; k += 1) {
                        ctx.fillStyle = `rgba(192, 54, 44, ${0.3 * (1 - k / 8)})`;
                        const wob = Math.sin(frame * 0.05 + k * 1.3 + tx) * 2;
                        ctx.fillRect(tx - legW * 2.2 + wob, hy + 2 + k * k * 1.6, legW * 4.4 * (1 - k / 12), 1.6 + k * 0.4);
                    }
                }

                // The bridge: towers, cables, suspenders, deck and lights.
                ctx.strokeStyle = BRIDGE;
                ctx.lineWidth = 0.7;
                ctx.globalAlpha = 0.65;
                ctx.beginPath();
                for (const [x, y] of hangers) {
                    ctx.moveTo(x, y);
                    ctx.lineTo(x, deckY);
                }
                ctx.stroke();
                ctx.globalAlpha = 1;
                drawTower(ctx, t1x, hy + 2, topY, legW, frame, 0.5 + 0.5 * dusk);
                drawTower(ctx, t2x, hy + 2, topY, legW, frame + 40, 0.5 + 0.5 * dusk);
                ctx.lineWidth = Math.max(1.5, legW * 0.35);
                ctx.beginPath();
                ctx.moveTo(cable[0][0], cable[0][1]);
                for (const [x, y] of cable) ctx.lineTo(x, y);
                ctx.stroke();
                const deckT = clamp(H * 0.008, 3.5, 7);
                ctx.fillStyle = BRIDGE_SHADE;
                ctx.fillRect(-10, deckY, anchorR + W * 0.04 + 10, deckT * 1.6);
                ctx.fillStyle = BRIDGE;
                ctx.fillRect(-10, deckY - deckT * 0.4, anchorR + W * 0.04 + 10, deckT);
                ctx.fillStyle = `rgb(${WARM})`;
                for (const l of deckLights) {
                    ctx.globalAlpha = (0.3 + 0.7 * dusk) * (0.6 + 0.4 * Math.sin(frame * 0.05 + l.phase));
                    ctx.fillRect(l.x - 0.8, deckY - deckT * 0.4 - 1.6, 1.6, 1.6);
                }
                ctx.globalAlpha = 1;

                // The headland where the bridge lands.
                ctx.fillStyle = mix(C.marinA, C.marinB, 0.4 + 0.6 * dusk);
                ctx.beginPath();
                ctx.moveTo(t2x + (anchorR - t2x) * 0.5, hy + 1);
                ctx.quadraticCurveTo(anchorR, deckY + deckT * 1.5, anchorR + W * 0.04, deckY + deckT * 1.2);
                ctx.quadraticCurveTo(W * 0.5, deckY + 2, W * 0.53, hy + 1);
                ctx.fill();

                // Karl rolls in through the towers.
                drawPuffs(towerFog, -W * 0.1, W * 0.8, fogBreath);
                drawPuffs(hillFog, W * 0.8, W * 1.1, 0.8 * fogBreath);

                // Gulls.
                ctx.strokeStyle = 'rgba(250, 244, 238, 0.85)';
                ctx.lineWidth = 1.5;
                ctx.lineCap = 'round';
                for (const g of gulls) {
                    const x = loop(g.x, g.speed, frame, -40, W + 40);
                    const y = g.y + Math.sin(frame * 0.012 + g.phase) * 14;
                    const flapping = Math.sin(frame * 0.008 + g.phase) > 0.7;
                    const lift = flapping ? Math.sin(frame * 0.28 + g.phase) * g.s * 0.5 : g.s * (0.12 + 0.08 * Math.sin(frame * 0.03 + g.phase));
                    drawGull(ctx, x, y, g.s, lift);
                }

                // Every 45 seconds a line of pelicans skims low over the water, right to left.
                const pt = ((frame + 1300) % 2700) / 1000;
                if (pt < 1) {
                    ctx.fillStyle = '#2a1e30';
                    const ps = clamp(W * 0.016, 12, 22);
                    for (let i = 0; i < 5; i += 1) {
                        const x = lerp(W + 60, -ps * 12, pt) + i * ps * 3.2;
                        const y = hy + H * 0.03 + i * ps * 0.3 + Math.sin(frame * 0.02 + i) * 2;
                        drawPelican(ctx, x, y, ps, frame * 0.05 + i * 0.7);
                    }
                }

                // Foreground land: the steep street's hill on the left falling to the park on the right.
                const near = mix(C.nearA, C.nearB, dusk);
                ctx.fillStyle = near;
                ctx.beginPath();
                ctx.moveTo(-10, H + 1);
                ctx.lineTo(-10, streetBottom - 40);
                ctx.lineTo(crestX, crestY - 40);
                ctx.quadraticCurveTo(crestX + W * 0.06, crestY - 38, crestX + W * 0.13, H + 1);
                ctx.fill();

                // Row houses stepping up the street.
                for (const r of rows) {
                    const top = r.base - r.h;
                    ctx.fillStyle = `rgb(${r.shade + 10}, ${r.shade}, ${r.shade + 30})`;
                    ctx.fillRect(r.x, top, rowW + 1, r.h + rowW);
                    ctx.fillStyle = `rgb(${r.shade - 8}, ${r.shade - 12}, ${r.shade + 14})`;
                    ctx.fillRect(r.x - 1, top - 3, rowW + 2, 4);
                    ctx.fillRect(r.x + rowW * 0.08, top + r.h * 0.12, rowW * 0.4, r.h * 0.7);
                    r.lit.forEach((on, i) => {
                        ctx.fillStyle = on ? `rgba(${WARM}, ${0.5 + 0.5 * dusk})` : 'rgba(20, 16, 40, 0.8)';
                        const col = i % 3;
                        const row = Math.floor(i / 3);
                        ctx.fillRect(r.x + rowW * (0.12 + col * 0.28), top + r.h * (0.18 + row * 0.38), rowW * 0.16, r.h * 0.22);
                    });
                }

                // The street, its rails, the lamps and the cable car.
                ctx.fillStyle = '#1b1528';
                ctx.beginPath();
                ctx.moveTo(-10, streetBottom - 8);
                ctx.lineTo(crestX, crestY - 8);
                ctx.quadraticCurveTo(crestX + W * 0.04, crestY - 7, crestX + W * 0.09, H + 1);
                ctx.lineTo(-10, H + 1);
                ctx.fill();
                ctx.strokeStyle = `rgba(${GOLD}, 0.55)`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(-10, streetBottom - 4);
                ctx.lineTo(crestX, crestY - 4);
                ctx.moveTo(-10, streetBottom + 1);
                ctx.lineTo(crestX, crestY + 1);
                ctx.stroke();
                for (const l of lamps) {
                    const ly = streetY(l.x) - 8;
                    ctx.strokeStyle = '#120e1e';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.moveTo(l.x, ly);
                    ctx.lineTo(l.x, ly - l.h);
                    ctx.stroke();
                    glow(ctx, l.x, ly - l.h, l.h * 0.7, WARM, 0.15 + 0.4 * dusk);
                    ctx.fillStyle = `rgba(${WARM}, ${0.6 + 0.4 * dusk})`;
                    ctx.fillRect(l.x - 2.5, ly - l.h - 4, 5, 5);
                }
                const carT = (frame % 2100) / 1500;
                if (carT < 1) {
                    ctx.save();
                    ctx.beginPath();
                    ctx.rect(-20, 0, crestX + carL * 0.2, H);
                    ctx.clip();
                    const cx = lerp(-carL, crestX + carL * 0.6, carT);
                    drawCableCar(ctx, cx, streetY(cx) - 3, slope, carL, frame, dusk);
                    ctx.restore();
                }

                // The Painted Ladies, then the park hill and its trees in front of them.
                for (const h of ladies) drawLady(ctx, h, h.lit, frame, dusk);
                ctx.fillStyle = mix(C.parkA, C.parkB, dusk);
                ctx.beginPath();
                ctx.moveTo(ladyStart - ladyW * 1.5, H + 1);
                ctx.quadraticCurveTo(ladyStart + ladyW, H * 0.94, W * 0.8, H * 0.95);
                ctx.quadraticCurveTo(W * 0.92, H * 0.955, W + 10, H * 0.935);
                ctx.lineTo(W + 10, H + 1);
                ctx.fill();
                for (const t of parkTrees) {
                    const ty = H * 0.95;
                    ctx.beginPath();
                    ctx.arc(t.x, ty - t.r * 0.6, t.r, 0, TAU);
                    ctx.arc(t.x - t.r * 0.6, ty - t.r * 0.2, t.r * 0.7, 0, TAU);
                    ctx.arc(t.x + t.r * 0.6, ty - t.r * 0.25, t.r * 0.75, 0, TAU);
                    ctx.fill();
                }
            },
        };
    },
};
