/**
 * The nyc skin: new york at golden dusk, drawn from scratch. The skyline glows across the river with its art deco
 * spires and a glassy tower downtown, windows coming on one by one. A stone bridge with its web of cables crosses
 * in front, yellow cabs driving over it, a statue with a torch stands on her little island, a ferry goes by on
 * the shimmering water and a helicopter blinks over the roofs.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, makeStars, drawStars, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 41,
    label: 'nyc',
    wallpaper: 'new york at dusk',
    font: 'modern',
    palette: { bg: '#15122C', bg2: '#5C2F4C', surface: '#181432', text: '#FAF0E6', accent: '#FFC52E', accent2: '#FF9166' },
};

const WINDOWS = ['255, 214, 140', '255, 236, 190', '190, 215, 255'];

// A row of plain towers, each with the windows that may light up.
function makeTowers(random, width, base, { min, max, low, high, cell }) {
    const towers = [];
    for (let x = -random() * max; x < width;) {
        const w = lerp(min, max, random());
        const h = lerp(low, high, random() ** 1.6);
        const lights = [];
        for (let wy = base - h + cell; wy < base - cell; wy += cell * 1.5) {
            for (let wx = x + cell * 0.7; wx < x + w - cell; wx += cell * 1.2) {
                if (random() < 0.36) lights.push([wx, wy, WINDOWS[Math.floor(random() * 3)], random() * TAU]);
            }
        }
        towers.push({ x, w, h, lights, tank: random() < 0.35 });
        x += w + random() * 4;
    }
    return towers;
}

function drawTowers(ctx, towers, base, ink, cell, frame) {
    ctx.fillStyle = ink;
    for (const { x, w, h, tank } of towers) {
        ctx.fillRect(x, base - h, w, h + 2);
        if (!tank) continue;
        // a water tank on its legs
        const r = w * 0.13;
        const tx = x + w * 0.62;
        ctx.fillRect(tx - r, base - h - r * 3.2, r * 2, r * 2);
        ctx.fillRect(tx - r * 0.8, base - h - r * 1.4, r * 0.3, r * 1.4);
        ctx.fillRect(tx + r * 0.5, base - h - r * 1.4, r * 0.3, r * 1.4);
        ctx.beginPath();
        ctx.moveTo(tx - r * 1.2, base - h - r * 3.1);
        ctx.lineTo(tx, base - h - r * 4.3);
        ctx.lineTo(tx + r * 1.2, base - h - r * 3.1);
        ctx.fill();
    }
    for (const { lights } of towers) {
        for (const [x, y, color, phase] of lights) {
            ctx.fillStyle = `rgba(${color}, ${0.42 + 0.3 * Math.sin(frame * 0.006 + phase)})`;
            ctx.fillRect(x, y, cell * 0.55, cell * 0.8);
        }
    }
}

// Stacked blocks, wide to narrow: [half width, height], in parts of the tower's size.
function drawBlocks(ctx, x, base, size, blocks) {
    let y = base;
    for (const [half, h] of blocks) {
        ctx.fillRect(x - half * size, y - h * size, half * size * 2, h * size + 1);
        y -= h * size;
    }
    return y;
}

function drawStripes(ctx, x, base, half, h, color) {
    ctx.fillStyle = color;
    for (let k = -3; k <= 3; k += 1) ctx.fillRect(x + (k / 3.6) * half - half * 0.045, base - h, half * 0.09, h);
}

// The art deco tower with its long mast, its crown lit in gold.
function drawMastTower(ctx, x, base, size, frame) {
    ctx.fillStyle = '#33224A';
    const crown = drawBlocks(ctx, x, base, size, [[0.15, 0.2], [0.115, 0.46], [0.08, 0.07], [0.052, 0.05]]);
    drawStripes(ctx, x, base - size * 0.03, size * 0.115, size * 0.6, 'rgba(255, 210, 140, 0.24)');
    glow(ctx, x, crown, size * 0.2, '255, 190, 100', 0.5);
    ctx.fillStyle = '#FFD890';
    drawBlocks(ctx, x, crown + size * 0.05, size, [[0.052, 0.05], [0.03, 0.045], [0.014, 0.05], [0.005, 0.13]]);
    ctx.fillStyle = `rgba(255, 90, 90, ${0.5 + 0.5 * Math.sin(frame * 0.05)})`;
    ctx.beginPath();
    ctx.arc(x, crown - size * 0.225, Math.max(1.5, size * 0.006), 0, TAU);
    ctx.fill();
}

// The tower with a steel crown: arches inside arches, then a needle.
function drawArchTower(ctx, x, base, size) {
    ctx.fillStyle = '#3B274F';
    const crown = drawBlocks(ctx, x, base, size, [[0.12, 0.2], [0.088, 0.38]]);
    drawStripes(ctx, x, base, size * 0.088, size * 0.56, 'rgba(255, 220, 170, 0.2)');
    for (let k = 0; k < 5; k += 1) {
        const r = size * (0.088 - k * 0.016);
        ctx.fillStyle = k % 2 ? '#8E7C9C' : '#D9C7CF';
        ctx.beginPath();
        ctx.ellipse(x, crown - k * size * 0.026, r, r * 1.35, 0, Math.PI, TAU);
        ctx.fill();
    }
    ctx.fillStyle = '#F0DDD6';
    ctx.beginPath();
    ctx.moveTo(x - size * 0.013, crown - size * 0.12);
    ctx.lineTo(x, crown - size * 0.34);
    ctx.lineTo(x + size * 0.013, crown - size * 0.12);
    ctx.fill();
}

// The tall glass tower downtown: long triangles that catch the last light.
function drawGlassTower(ctx, x, base, size) {
    const half = size * 0.12;
    const roof = base - size * 0.92;
    const body = ctx.createLinearGradient(x - half, 0, x + half, 0);
    body.addColorStop(0, '#53617F');
    body.addColorStop(1, '#C2828A');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(x - half, base);
    ctx.lineTo(x - half * 0.72, roof);
    ctx.lineTo(x + half * 0.72, roof);
    ctx.lineTo(x + half, base);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 226, 200, 0.3)';
    ctx.beginPath();
    ctx.moveTo(x - half, base);
    ctx.lineTo(x, roof);
    ctx.lineTo(x + half * 0.2, base);
    ctx.fill();
    ctx.fillStyle = '#E9D5D0';
    ctx.fillRect(x - size * 0.004, roof - size * 0.2, size * 0.008, size * 0.2);
}

// The statue on her island, about `s` tall with the pedestal.
function drawStatue(ctx, x, y, s, frame) {
    ctx.fillStyle = '#2A2038';
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.55, s * 0.06, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(x - s * 0.17, y - s * 0.16, s * 0.34, s * 0.16);
    ctx.fillRect(x - s * 0.1, y - s * 0.4, s * 0.2, s * 0.26);
    ctx.fillStyle = '#5E9C8E';
    ctx.beginPath();
    ctx.moveTo(x - s * 0.095, y - s * 0.4);
    ctx.quadraticCurveTo(x - s * 0.06, y - s * 0.6, x - s * 0.065, y - s * 0.75);
    ctx.lineTo(x + s * 0.065, y - s * 0.75);
    ctx.quadraticCurveTo(x + s * 0.06, y - s * 0.6, x + s * 0.095, y - s * 0.4);
    ctx.fill();
    ctx.strokeStyle = '#5E9C8E';
    ctx.lineCap = 'round';
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.045, y - s * 0.73);
    ctx.lineTo(x + s * 0.1, y - s * 0.96);
    ctx.moveTo(x - s * 0.05, y - s * 0.72);
    ctx.lineTo(x - s * 0.085, y - s * 0.6);
    ctx.stroke();
    ctx.fillRect(x - s * 0.125, y - s * 0.68, s * 0.055, s * 0.09);
    ctx.beginPath();
    ctx.arc(x, y - s * 0.8, s * 0.038, 0, TAU);
    ctx.fill();
    ctx.lineWidth = s * 0.01;
    ctx.beginPath();
    for (let k = 0; k < 7; k += 1) {
        const a = Math.PI + ((k + 0.5) / 7) * Math.PI;
        ctx.moveTo(x + Math.cos(a) * s * 0.035, y - s * 0.815 + Math.sin(a) * s * 0.035);
        ctx.lineTo(x + Math.cos(a) * s * 0.085, y - s * 0.815 + Math.sin(a) * s * 0.085);
    }
    ctx.stroke();
    glow(ctx, x + s * 0.1, y - s * 1.01, s * 0.24, '255, 200, 100', 0.6 + 0.12 * Math.sin(frame * 0.06));
    ctx.fillStyle = '#FFD773';
    ctx.beginPath();
    ctx.ellipse(x + s * 0.1, y - s * 1.01, s * 0.025, s * 0.045, 0, 0, TAU);
    ctx.fill();
}

function drawCab(ctx, x, y, s, way) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(way * s, s);
    ctx.fillStyle = '#FFC52E';
    ctx.beginPath();
    ctx.moveTo(-15, -3);
    ctx.lineTo(-15, -9);
    ctx.lineTo(-8, -10);
    ctx.lineTo(-5, -15);
    ctx.lineTo(5, -15);
    ctx.lineTo(9, -10);
    ctx.lineTo(16, -8);
    ctx.lineTo(16, -3);
    ctx.fill();
    ctx.fillRect(-2.5, -18, 5, 2.4);
    ctx.fillStyle = '#2A2440';
    ctx.fillRect(-5, -13.5, 4.6, 3.5);
    ctx.fillRect(0.6, -13.5, 4.6, 3.5);
    for (let k = 0; k < 6; k += 1) ctx.fillRect(-11 + k * 4, -8 + (k % 2) * 1.6, 2, 1.6);
    ctx.beginPath();
    ctx.arc(-9, -2.6, 3, 0, TAU);
    ctx.arc(10, -2.6, 3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 244, 200, 0.28)';
    ctx.beginPath();
    ctx.moveTo(16, -7);
    ctx.lineTo(46, -11);
    ctx.lineTo(46, 0);
    ctx.fill();
    ctx.restore();
}

// The bridge: two stone towers with pointed arches, the main cable and its web, the deck.
function drawBridge(ctx, { towers, deck, peak, thick, width }) {
    const [a, b] = towers;
    const spans = [[a - (b - a), a], [a, b], [b, b + (b - a)]];
    ctx.strokeStyle = 'rgba(243, 214, 196, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [from, to] of spans) {
        for (let k = 1; k < 24; k += 1) {
            const u = k / 24;
            const x = lerp(from, to, u);
            if (x < -10 || x > width + 10) continue;
            const y = peak + (deck - peak) * 0.93 * 4 * u * (1 - u);
            ctx.moveTo(x, y);
            ctx.lineTo(x, deck);
        }
    }
    for (const t of towers) {
        for (let k = 1; k < 8; k += 1) {
            for (const side of [-1, 1]) {
                ctx.moveTo(t, peak + 6);
                ctx.lineTo(t + side * k * (b - a) * 0.055, deck);
            }
        }
    }
    ctx.stroke();
    ctx.strokeStyle = '#EBCDBD';
    ctx.lineWidth = Math.max(2, thick * 0.09);
    ctx.beginPath();
    for (const [from, to] of spans) {
        ctx.moveTo(from, peak);
        ctx.quadraticCurveTo((from + to) / 2, peak + (deck - peak) * 1.86, to, peak);
    }
    ctx.stroke();
    ctx.fillStyle = '#1B1430';
    ctx.fillRect(0, deck, width, thick * 0.34);
    ctx.fillStyle = '#E0A07E';
    ctx.fillRect(0, deck, width, 2);
}

function drawBridgeTower(ctx, x, { deck, peak, thick, water }) {
    const stone = ctx.createLinearGradient(x - thick, 0, x + thick, 0);
    stone.addColorStop(0, '#7A4F55');
    stone.addColorStop(1, '#4A2F48');
    ctx.fillStyle = stone;
    const arch = peak + (deck - peak) * 0.3;
    const gap = thick * 0.36;
    ctx.fillRect(x - thick, peak - thick * 0.16, thick * 2, thick * 0.2);
    ctx.beginPath();
    ctx.moveTo(x - thick * 0.88, water);
    ctx.lineTo(x - thick * 0.88, peak);
    ctx.lineTo(x + thick * 0.88, peak);
    ctx.lineTo(x + thick * 0.88, water);
    ctx.lineTo(x - thick * 0.88, water);
    // the two pointed openings, cut out (drawn the other way round)
    for (const cx of [x - thick * 0.4, x + thick * 0.4]) {
        ctx.moveTo(cx - gap / 2, deck);
        ctx.lineTo(cx + gap / 2, deck);
        ctx.lineTo(cx + gap / 2, arch + gap);
        ctx.quadraticCurveTo(cx + gap / 2, arch + gap * 0.3, cx, arch - gap * 0.2);
        ctx.quadraticCurveTo(cx - gap / 2, arch + gap * 0.3, cx - gap / 2, arch + gap);
        ctx.lineTo(cx - gap / 2, deck);
    }
    ctx.fill('evenodd');
}

export default {
    create({ width, height }) {
        const random = rng(1883);
        const phone = width < 700;
        const water = height * 0.83;
        const cell = clamp(width / 200, 4, 7);
        const stars = makeStars(random, width, height, { count: 50, share: 0.3, maxSize: 1 });
        const far = makeTowers(random, width, water, { min: 24, max: 60, low: height * 0.1, high: height * 0.3, cell });
        const near = makeTowers(random, width, water, { min: 34, max: 78, low: height * 0.05, high: height * 0.19, cell });
        const size = Math.min(height * 0.5, width * 0.85);
        const thick = clamp(width * 0.028, 17, 40);
        const deck = height * 0.905;
        const bridge = { towers: phone ? [width * 0.3, width * 1.12] : [width * 0.34, width * 0.86], deck, peak: height * 0.645, thick, width, water: height };
        const clouds = Array.from({ length: 9 }, () => ({ x: random() * width, y: height * (0.12 + random() * 0.38), w: width * (0.1 + random() * 0.16) + 60, speed: 0.04 + random() * 0.08 }));
        const ripples = Array.from({ length: Math.round(clamp(width / 9, 50, 170)) }, () => ({
            x: random() * width,
            u: random(),
            phase: random() * TAU,
            color: random() < 0.6 ? '255, 190, 130' : '255, 240, 220',
        }));
        const cabs = Array.from({ length: phone ? 4 : 8 }, (_, i) => ({ x: random() * width, way: i % 2 ? 1 : -1, speed: 0.7 + random() * 0.7 }));
        const scale = clamp(height / 900, 0.8, 1.15);

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#1B1740'], [0.35, '#5D3568'], [0.62, '#D86F62'], [0.83, '#FFC07A']]);
                drawStars(ctx, stars, frame, '255, 240, 225', 0.6);
                glow(ctx, width * 0.52, water, Math.max(width, height) * 0.45, '255, 214, 130', 0.5);
                for (const { x, y, w, speed } of clouds) {
                    ctx.fillStyle = 'rgba(255, 196, 168, 0.16)';
                    ctx.beginPath();
                    ctx.ellipse(wrap(x + frame * speed, width, w), y, w, w * 0.045, 0, 0, TAU);
                    ctx.ellipse(wrap(x + frame * speed, width, w) + w * 0.2, y - w * 0.03, w * 0.5, w * 0.045, 0, 0, TAU);
                    ctx.fill();
                }

                drawTowers(ctx, far, water, '#6B4163', cell, frame);
                drawGlassTower(ctx, width * (phone ? 0.16 : 0.2), water, size * 0.92);
                drawMastTower(ctx, width * (phone ? 0.56 : 0.6), water, size, frame);
                drawArchTower(ctx, width * (phone ? 0.86 : 0.75), water, size * 0.86);
                drawTowers(ctx, near, water, '#291B3C', cell, frame);

                // a helicopter crossing slowly over the roofs
                const hx = wrap(width * 0.1 + frame * 0.55, width, 200);
                const hy = height * 0.2 + Math.sin(frame * 0.01) * 14;
                ctx.fillStyle = '#251A38';
                ctx.beginPath();
                ctx.ellipse(hx, hy, 9, 4.6, 0, 0, TAU);
                ctx.fill();
                ctx.fillRect(hx - 22, hy - 2, 16, 2);
                ctx.fillRect(hx - 23, hy - 6, 2, 6);
                const blade = 7 + 8 * Math.abs(Math.sin(frame * 0.4));
                ctx.fillRect(hx - blade, hy - 7.5, blade * 2, 1.4);
                ctx.fillStyle = `rgba(255, 80, 80, ${0.5 + 0.5 * Math.sin(frame * 0.08)})`;
                ctx.fillRect(hx + 6, hy + 3, 2.4, 2.4);

                const river = ctx.createLinearGradient(0, water, 0, height);
                river.addColorStop(0, '#E08A6C');
                river.addColorStop(0.3, '#7C4668');
                river.addColorStop(1, '#231A40');
                ctx.fillStyle = river;
                ctx.fillRect(0, water, width, height - water);
                for (const { x, u, phase, color } of ripples) {
                    ctx.fillStyle = `rgba(${color}, ${0.12 + 0.2 * (0.5 + 0.5 * Math.sin(frame * 0.03 + phase))})`;
                    ctx.fillRect(x + Math.sin(frame * 0.01 + phase) * 8, water + u * (height - water), 10 + u * 34, 1.4 + u);
                }
                drawStatue(ctx, width * (phone ? 0.1 : 0.09), height * 0.875, height * (phone ? 0.13 : 0.19), frame);

                // the ferry
                const fx = wrap(width * 0.7 - frame * 0.22, width, 80);
                const fy = height * 0.862;
                ctx.fillStyle = '#F08A3C';
                ctx.fillRect(fx - 26 * scale, fy - 9 * scale, 52 * scale, 9 * scale);
                ctx.fillRect(fx - 18 * scale, fy - 16 * scale, 36 * scale, 7 * scale);
                ctx.fillStyle = '#FFE9B8';
                for (let k = 0; k < 6; k += 1) ctx.fillRect(fx + (-15 + k * 5.4) * scale, fy - 14 * scale, 3 * scale, 3 * scale);

                drawBridge(ctx, bridge);
                for (const x of bridge.towers) drawBridgeTower(ctx, x, bridge);
                for (const { x, way, speed } of cabs) drawCab(ctx, wrap(x + way * frame * speed, width, 60), deck + 1, scale, way);
            },
        };
    },
};
