/**
 * The paris skin: the blue hour over the rooftops, drawn from scratch. The iron tower stands lit in gold and
 * sparkles for a while every so often, its beam turning slowly. Pale stone houses with zinc roofs, chimney pots
 * and warm windows line the river, a stone bridge crosses it, a glass-roofed boat glides under the lamps and two
 * striped balloons float by.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, makeStars, drawStars, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 44,
    label: 'paris',
    wallpaper: 'paris at the blue hour',
    font: 'serif',
    palette: { bg: '#1F1B3D', bg2: '#8A5F86', surface: '#211C3E', text: '#FBF1EC', accent: '#F7B8B0', accent2: '#F6D38C' },
};

const SPARKLE_EVERY = 1200;
const SPARKLE_LONG = 560;

// Half the tower's width at `u` (0 the ground, 1 the tip), in parts of its height.
const flare = (u) => 0.006 + 0.19 * (1 - u) ** 3.1 + 0.022 * (1 - u);

function drawTower(ctx, { x, base, h, sparks }, frame) {
    glow(ctx, x, base - h * 0.4, h * 0.62, '255, 196, 110', 0.3);
    // two slow beams from the top
    const tip = base - h;
    for (const turn of [0, Math.PI]) {
        const a = frame * 0.006 + turn;
        const reach = Math.cos(a) * h * 1.5;
        const beam = ctx.createLinearGradient(x, 0, x + reach, 0);
        beam.addColorStop(0, `rgba(255, 244, 210, ${0.1 + 0.2 * Math.abs(Math.cos(a))})`);
        beam.addColorStop(1, 'rgba(255, 244, 210, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(x, tip + h * 0.02);
        ctx.lineTo(x + reach, tip - h * 0.05);
        ctx.lineTo(x + reach, tip + h * 0.09);
        ctx.fill();
    }
    const gold = ctx.createLinearGradient(0, tip, 0, base);
    gold.addColorStop(0, '#FFE9B0');
    gold.addColorStop(0.5, '#F0B45E');
    gold.addColorStop(1, '#C9803C');
    ctx.fillStyle = 'rgba(94, 52, 44, 0.5)';
    ctx.beginPath();
    for (let k = 8; k <= 40; k += 1) ctx.lineTo(x - flare(k / 40) * h, base - (k / 40) * h);
    for (let k = 40; k >= 8; k -= 1) ctx.lineTo(x + flare(k / 40) * h, base - (k / 40) * h);
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'butt';
    // the four legs' outer and inner edges
    ctx.lineWidth = Math.max(1.6, h * 0.0085);
    for (const side of [-1, 1]) {
        ctx.beginPath();
        for (let k = 0; k <= 40; k += 1) ctx.lineTo(x + side * flare(k / 40) * h, base - (k / 40) * h);
        ctx.stroke();
        ctx.beginPath();
        for (let k = 0; k <= 22; k += 1) {
            const u = (k / 22) * 0.56;
            ctx.lineTo(x + side * flare(u) * h * lerp(0.56, 0.12, u / 0.56), base - u * h);
        }
        ctx.stroke();
    }
    // the lattice
    ctx.lineWidth = Math.max(0.8, h * 0.0028);
    ctx.beginPath();
    for (let k = 0; k < 30; k += 1) {
        const u = k / 30;
        const v = (k + 1) / 30;
        const y0 = base - u * h;
        const y1 = base - v * h;
        for (const side of [-1, 1]) {
            const inner = u < 0.56 ? lerp(0.56, 0.12, u / 0.56) : -1;
            const over = v < 0.56 ? lerp(0.56, 0.12, v / 0.56) : -1;
            if (inner < 0 && side > 0) continue;
            ctx.moveTo(x + side * flare(u) * h, y0);
            ctx.lineTo(x + side * flare(v) * h * over, y1);
            ctx.moveTo(x + side * flare(u) * h * inner, y0);
            ctx.lineTo(x + side * flare(v) * h, y1);
        }
    }
    ctx.stroke();
    // the arch between the legs and the three floors
    ctx.lineWidth = h * 0.011;
    ctx.beginPath();
    ctx.ellipse(x, base - h * 0.035, flare(0.02) * h * 0.6, h * 0.128, 0, Math.PI, TAU);
    ctx.stroke();
    ctx.fillStyle = '#FFD68A';
    for (const [u, wide, thick] of [[0.18, 1.22, 0.024], [0.38, 1.35, 0.017], [0.88, 2.3, 0.013]]) {
        ctx.fillRect(x - flare(u) * h * wide, base - u * h - thick * h, flare(u) * h * wide * 2, thick * h);
    }
    ctx.fillRect(x - h * 0.002, tip - h * 0.05, h * 0.004, h * 0.055);
    glow(ctx, x, tip, h * 0.07, '255, 244, 210', 0.8);

    // the sparkle: a few small lights at a time, each fading in and out softly
    const at = (frame + 200) % SPARKLE_EVERY;
    if (at < SPARKLE_LONG) {
        const fade = Math.min(1, at / 50, (SPARKLE_LONG - at) / 50);
        for (const { dx, dy, r, phase } of sparks) {
            const a = fade * Math.max(0, Math.sin(frame * 0.09 + phase)) ** 3;
            if (a < 0.05) continue;
            ctx.fillStyle = `rgba(255, 252, 235, ${a})`;
            ctx.fillRect(x + dx - r, base - dy - r * 0.22, r * 2, r * 0.44);
            ctx.fillRect(x + dx - r * 0.22, base - dy - r, r * 0.44, r * 2);
        }
    }
}

// A row of stone houses: floors of tall windows, a zinc roof with dormers, chimney pots.
function makeHouses(random, width, base, unit) {
    const houses = [];
    for (let x = -unit * random(); x < width;) {
        const cols = 3 + Math.floor(random() * 4);
        const floors = 3 + Math.floor(random() * 2);
        const w = cols * unit;
        const h = floors * unit * 1.25;
        const lit = Array.from({ length: cols * floors + cols }, () => (random() < 0.45 ? 0.55 + random() * 0.45 : 0));
        houses.push({ x, w, h, cols, floors, lit, roof: unit * (1 + random() * 0.35), stone: random(), chimneys: [0.12, 0.84].map((u) => u + random() * 0.06) });
        x += w;
    }
    return { houses, base, unit };
}

function drawHouses(ctx, { houses, base, unit }, frame, stones, roofColor) {
    for (const [i, { x, w, h, cols, floors, lit, roof, stone, chimneys }] of houses.entries()) {
        const eaves = base - h;
        ctx.fillStyle = '#7B5061';
        for (const u of chimneys) {
            ctx.fillRect(x + u * w - unit * 0.18, eaves - roof * 1.42, unit * 0.36, roof * 0.7);
            ctx.fillStyle = '#C07A62';
            for (const k of [-1, 0, 1]) ctx.fillRect(x + u * w + k * unit * 0.13 - unit * 0.04, eaves - roof * 1.6, unit * 0.08, roof * 0.2);
            ctx.fillStyle = '#7B5061';
        }
        ctx.fillStyle = stones[Math.floor(stone * stones.length)];
        ctx.fillRect(x, eaves, w + 0.5, h + 2);
        ctx.fillStyle = roofColor;
        ctx.beginPath();
        ctx.moveTo(x, eaves);
        ctx.quadraticCurveTo(x + unit * 0.08, eaves - roof * 0.8, x + unit * 0.32, eaves - roof);
        ctx.lineTo(x + w - unit * 0.32, eaves - roof);
        ctx.quadraticCurveTo(x + w - unit * 0.08, eaves - roof * 0.8, x + w, eaves);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 236, 220, 0.35)';
        ctx.fillRect(x, eaves - unit * 0.04, w, unit * 0.09);
        ctx.fillRect(x, eaves + unit * 1.22, w, unit * 0.05);
        for (let row = 0; row <= floors; row += 1) {
            for (let c = 0; c < cols; c += 1) {
                const on = lit[row * cols + c];
                const wx = x + (c + 0.31) * unit;
                const wy = row === 0 ? eaves - roof * 0.68 : eaves + (row - 1) * unit * 1.25 + unit * 0.28;
                const tall = row === 0 ? roof * 0.46 : unit * 0.76;
                ctx.fillStyle = on ? `rgba(255, 208, 128, ${on * (0.9 + 0.1 * Math.sin(frame * 0.01 + i + c * 3 + row))})` : 'rgba(44, 34, 70, 0.75)';
                ctx.fillRect(wx, wy, unit * 0.38, tall);
                if (row > 0) {
                    ctx.fillStyle = 'rgba(40, 28, 56, 0.7)';
                    ctx.fillRect(wx - unit * 0.07, wy + tall * 0.78, unit * 0.52, unit * 0.045);
                }
            }
        }
    }
}

function drawBalloon(ctx, x, y, r, colors) {
    ctx.save();
    ctx.translate(x, y);
    const [first, second] = colors;
    ctx.fillStyle = first;
    ctx.beginPath();
    ctx.arc(0, 0, r, Math.PI, TAU);
    ctx.quadraticCurveTo(r * 0.92, r * 0.72, r * 0.22, r * 1.3);
    ctx.lineTo(-r * 0.22, r * 1.3);
    ctx.quadraticCurveTo(-r * 0.92, r * 0.72, -r, 0);
    ctx.fill();
    ctx.fillStyle = second;
    for (const k of [-0.62, 0, 0.62]) {
        ctx.beginPath();
        ctx.moveTo(k * r * 0.3, -r);
        ctx.quadraticCurveTo(k * r * 1.45 - r * 0.2, 0, k * r * 0.3 - r * 0.05, r * 1.3);
        ctx.lineTo(k * r * 0.3 + r * 0.05, r * 1.3);
        ctx.quadraticCurveTo(k * r * 1.45 + r * 0.2, 0, k * r * 0.3, -r);
        ctx.fill();
    }
    ctx.strokeStyle = 'rgba(60, 40, 60, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-r * 0.2, r * 1.3);
    ctx.lineTo(-r * 0.14, r * 1.62);
    ctx.moveTo(r * 0.2, r * 1.3);
    ctx.lineTo(r * 0.14, r * 1.62);
    ctx.stroke();
    ctx.fillStyle = '#7A4A36';
    ctx.fillRect(-r * 0.17, r * 1.6, r * 0.34, r * 0.26);
    ctx.restore();
}

function drawLamp(ctx, x, y, h, frame) {
    ctx.fillStyle = '#17122C';
    ctx.fillRect(x - h * 0.017, y - h * 0.8, h * 0.034, h * 0.8);
    ctx.fillRect(x - h * 0.05, y - h * 0.07, h * 0.1, h * 0.07);
    ctx.fillRect(x - h * 0.16, y - h * 0.72, h * 0.32, h * 0.022);
    for (const [dx, dy] of [[-0.15, 0.78], [0, 0.9], [0.15, 0.78]]) {
        glow(ctx, x + dx * h, y - dy * h, h * 0.24, '255, 214, 140', 0.42 + 0.03 * Math.sin(frame * 0.05 + dx * 20));
        ctx.fillStyle = '#FFE9BA';
        ctx.beginPath();
        ctx.arc(x + dx * h, y - dy * h, h * 0.045, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#17122C';
    }
}

export default {
    create({ width, height }) {
        const random = rng(1889);
        const phone = width < 700;
        const small = Math.min(width, height);
        const quay = height * 0.83;
        const h = Math.min(height * 0.66, width * 1.15);
        const stars = makeStars(random, width, height, { count: 70, share: 0.4, maxSize: 1.1 });
        const sparks = Array.from({ length: 130 }, () => {
            const u = random() * 0.94;
            const side = random() < 0.5 ? -1 : 1;
            return { dx: side * flare(u) * h * (u < 0.5 ? 0.6 + random() * 0.4 : random()), dy: u * h, r: 2 + random() * 3.4, phase: random() * TAU };
        });
        const tower = { x: width * (phone ? 0.62 : 0.7), base: quay - height * 0.02, h, sparks };
        const far = makeHouses(random, width, quay, clamp(small * 0.02, 10, 20));
        const near = makeHouses(random, width, quay, clamp(small * 0.032, 14, 30));
        // the near row leaves the tower's foot open
        near.houses = near.houses.filter((house) => house.x + house.w < tower.x - h * 0.2 || house.x > tower.x + h * 0.2);
        const clouds = Array.from({ length: 9 }, () => ({ x: random() * width, y: height * (0.14 + random() * 0.4), w: width * (0.09 + random() * 0.15) + 50, speed: 0.03 + random() * 0.06 }));
        const ripples = Array.from({ length: Math.round(clamp(width / 8, 50, 180)) }, () => ({ x: random() * width, u: random(), phase: random() * TAU }));
        const lampCount = phone ? 3 : 6;
        const lamps = Array.from({ length: lampCount }, (_, i) => ({ x: (width * (i + 0.5)) / lampCount }));
        const lampH = height * 0.12;
        const boat = clamp(small / 800, 0.6, 1.2);

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#1D1B47'], [0.35, '#544A8C'], [0.6, '#C4809A'], [0.83, '#FFC9A4']]);
                drawStars(ctx, stars, frame, '255, 245, 235', 0.75);
                for (const { x, y, w, speed } of clouds) {
                    const cx = wrap(x + frame * speed, width, w);
                    ctx.fillStyle = 'rgba(255, 200, 200, 0.17)';
                    ctx.beginPath();
                    ctx.ellipse(cx, y, w, w * 0.05, 0, 0, TAU);
                    ctx.ellipse(cx + w * 0.15, y - w * 0.04, w * 0.5, w * 0.06, 0, 0, TAU);
                    ctx.fill();
                }
                drawBalloon(ctx, wrap(width * 0.16 + frame * 0.09, width, 90), height * 0.26 + Math.sin(frame * 0.008) * 10, small * 0.048, ['#E5677A', '#FCE3CF']);
                drawBalloon(ctx, wrap(width * 0.4 + frame * 0.06, width, 90), height * 0.42 + Math.sin(frame * 0.007 + 2) * 8, small * 0.026, ['#5F78C4', '#F9D48B']);

                drawHouses(ctx, far, frame, ['#A37B8D', '#97718A', '#AE8691'], '#6C5E8C');
                drawTower(ctx, tower, frame);
                drawHouses(ctx, near, frame, ['#D9B3A6', '#CBA39F', '#E2C0AC'], '#57527F');

                // the river, with the tower's gold in it
                const river = ctx.createLinearGradient(0, quay, 0, height);
                river.addColorStop(0, '#94688C');
                river.addColorStop(1, '#231E48');
                ctx.fillStyle = river;
                ctx.fillRect(0, quay, width, height - quay);
                for (const { x, u, phase } of ripples) {
                    const y = quay + 10 + u * (height - quay);
                    const gold = Math.abs(x - tower.x) < h * 0.17;
                    ctx.fillStyle = `rgba(${gold ? '255, 206, 120' : '255, 214, 214'}, ${(gold ? 0.35 : 0.13) + 0.13 * Math.sin(frame * 0.03 + phase)})`;
                    ctx.fillRect(x + Math.sin(frame * 0.012 + phase) * 7, y, 10 + u * 30, 1.3 + u * 1.2);
                }
                ctx.fillStyle = '#6B4D6B';
                ctx.fillRect(0, quay - 2, width, height * 0.018);
                ctx.fillStyle = '#A17B86';
                ctx.fillRect(0, quay - 2, width, 3);

                // the boat, all windows
                const bx = wrap(width * 0.05 + frame * 0.38, width, 150);
                const by = height * 0.9 + Math.sin(frame * 0.02) * 1.5;
                ctx.save();
                ctx.translate(bx, by);
                ctx.scale(boat, boat);
                ctx.fillStyle = '#FFE1A4';
                ctx.fillRect(-72, -20, 134, 14);
                ctx.fillStyle = '#2B2350';
                for (let k = 0; k <= 11; k += 1) ctx.fillRect(-73 + k * 12.2, -21, 2, 16);
                ctx.fillRect(-76, -23, 142, 3);
                ctx.fillStyle = '#F7EDE6';
                ctx.beginPath();
                ctx.moveTo(-88, -7);
                ctx.lineTo(96, -7);
                ctx.quadraticCurveTo(84, 7, 66, 8);
                ctx.lineTo(-78, 8);
                ctx.fill();
                ctx.fillStyle = 'rgba(255, 220, 150, 0.22)';
                ctx.fillRect(-70, 11, 130, 4);
                ctx.fillRect(-52, 18, 94, 3);
                ctx.restore();

                // the near bank and its lamps
                ctx.fillStyle = '#17122C';
                ctx.fillRect(0, height * 0.975, width, height * 0.03);
                for (const { x } of lamps) drawLamp(ctx, x, height * 0.98, lampH, frame);
            },
        };
    },
};
