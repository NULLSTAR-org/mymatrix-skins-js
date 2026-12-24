/**
 * The 2027 new year skin: midnight over a neon city on the water, drawn from scratch. Hundreds of little drones
 * fly in formation: they spell a glowing 2027, open into a turning galaxy, count down 3, 2, 1 and burst into 2027
 * again. A ring of sixty lights behind them fills up as midnight comes, fireworks open over the towers, light
 * beams sweep, sky trains slide between the buildings, and all of it shimmers in the water below.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, makeStars, drawStars, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 1,
    label: 'wild year',
    wallpaper: 'midnight drone show',
    font: 'modern',
    palette: { bg: '#04030F', bg2: '#2A1250', surface: '#0B0820', text: '#FFF6E6', accent: '#FFD66E', accent2: '#FF6EC7' },
};

const GOLD = [255, 214, 110];
const PINK = [255, 90, 190];
const CYAN = [90, 225, 255];
const BURSTS = ['255, 214, 110', '255, 96, 180', '110, 220, 255', '180, 140, 255', '140, 255, 190', '255, 150, 90'];

// The show, on a loop: what the drones form, and from which frame.
const LOOP = 1560;
const SHOW = [[0, 'burst'], [60, '2027'], [980, 'galaxy'], [1290, '3'], [1380, '2'], [1470, '1']];
const MORPH = 58;

// Digits as lines in a box one unit wide and 1.5 tall, centered on (0, 0).
const arc = (cx, cy, rx, ry, from, to, n = 18) => Array.from({ length: n + 1 }, (_, i) => {
    const a = lerp(from, to, i / n);
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
const DIGITS = {
    0: arc(0, 0, 0.46, 0.72, 0, TAU, 40),
    1: [[-0.26, -0.44], [0.06, -0.72], [0.06, 0.72]],
    2: [...arc(0, -0.29, 0.44, 0.43, Math.PI * 1.06, Math.PI * 2.16), [-0.44, 0.72], [0.48, 0.72]],
    3: [...arc(-0.02, -0.36, 0.42, 0.36, Math.PI * 1.15, Math.PI * 2.46), ...arc(-0.02, 0.33, 0.46, 0.39, Math.PI * 1.55, Math.PI * 2.86)],
    7: [[-0.46, -0.7], [0.46, -0.7], [-0.12, 0.72]],
};

// The point at `u` (0 to 1) along a line, and its direction.
function along(line, u) {
    const lengths = line.slice(1).map(([x, y], i) => Math.hypot(x - line[i][0], y - line[i][1]));
    let left = u * lengths.reduce((sum, d) => sum + d, 0);
    for (let i = 0; i < lengths.length; i += 1) {
        if (left <= lengths[i] || i === lengths.length - 1) {
            const t = lengths[i] ? clamp(left / lengths[i], 0, 1) : 0;
            const [x0, y0] = line[i];
            const [x1, y1] = line[i + 1];
            return [lerp(x0, x1, t), lerp(y0, y1, t), Math.atan2(y1 - y0, x1 - x0)];
        }
        left -= lengths[i];
    }
    return [0, 0, 0];
}

// Where every drone goes for some digits, side by side, `size` pixels a unit.
function spell(random, count, text, size) {
    const step = 1.22;
    return Array.from({ length: count }, (_, i) => {
        const k = i % text.length;
        const per = Math.ceil(count / text.length);
        const [x, y, a] = along(DIGITS[text[k]], (Math.floor(i / text.length) + random() * 0.6) / per);
        const off = (random() - 0.5) * 0.17;
        return [
            (x + (k - (text.length - 1) / 2) * step - Math.sin(a) * off) * size,
            (y + Math.cos(a) * off) * size,
            (random() - 0.5) * size * 0.3,
        ];
    });
}

// A spiral galaxy lying almost flat, two arms.
function spiral(random, count, reach) {
    return Array.from({ length: count }, (_, i) => {
        const r = 0.06 + 0.94 * random() ** 0.75;
        const a = (i % 2) * Math.PI + r * 5.4 + (random() - 0.5) * 0.7;
        return [Math.cos(a) * r * reach, (random() - 0.5) * reach * 0.12 * (1.2 - r), Math.sin(a) * r * reach];
    });
}

function ball(random, count, reach) {
    return Array.from({ length: count }, () => {
        const a = random() * TAU;
        const z = random() * 2 - 1;
        const r = Math.sqrt(1 - z * z) * reach * (0.75 + random() * 0.4);
        return [Math.cos(a) * r, Math.sin(a) * r * 0.72, z * reach * 0.5];
    });
}

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);

// A repeatable number from 0 to 1 for any whole number: the same firework every time a frame is drawn.
const pick = (n) => {
    const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
    return v - Math.floor(v);
};

/** Fireworks worked out from the frame alone: each slot sends one up every `every` frames. */
function drawFirework(ctx, slot, frame, width, water, small) {
    const run = Math.floor((frame + slot.delay) / slot.every);
    const t = (frame + slot.delay) % slot.every;
    const id = run * 17 + slot.id * 101;
    // the sky goes quiet for the galaxy and the countdown
    const from = (((frame - t) % LOOP) + LOOP) % LOOP;
    if (from > 960 && from < 1540) return;
    const x = width * (0.06 + 0.88 * pick(id));
    const y = water * (0.1 + 0.42 * pick(id + 1));
    const color = BURSTS[Math.floor(pick(id + 2) * BURSTS.length)];
    const second = BURSTS[Math.floor(pick(id + 3) * BURSTS.length)];
    const rise = 46;
    if (t < rise) {
        const u = 1 - (1 - t / rise) ** 2;
        const sy = lerp(water, y, u);
        ctx.strokeStyle = `rgba(${color}, ${0.75 * (1 - u * 0.5)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, sy);
        ctx.lineTo(x, sy + 26 * (1 - u) + 5);
        ctx.stroke();
        return;
    }
    const age = t - rise;
    const life = 105;
    if (age > life) return;
    const fade = 1 - age / life;
    const kind = Math.floor(pick(id + 4) * 4);
    const reach = small * (0.13 + 0.13 * pick(id + 5));
    if (age < 26) glow(ctx, x, y, reach * 2, color, 0.38 * (1 - age / 26));
    const spread = (at) => reach * (1 - Math.exp(-Math.max(0, at) * 0.062));
    const sag = (at) => (kind === 2 ? 0.016 : 0.006) * Math.max(0, at) ** 2;
    for (const [ring, tint] of [[1, color], [0.58, second]]) {
        const count = ring === 1 ? 46 : 26;
        ctx.strokeStyle = `rgba(${tint}, ${fade ** 1.3})`;
        ctx.lineWidth = ring === 1 ? 2.1 : 1.7;
        ctx.beginPath();
        for (let k = 0; k < count; k += 1) {
            const a = (k / count) * TAU + run;
            // round, wobbly, a weeping willow or a five-pointed star
            const far = ring * [1, 0.7 + 0.3 * pick(id + k), 0.75 + 0.25 * pick(id + k), 0.72 + 0.28 * Math.cos(a * 5)][kind];
            const head = spread(age) * far;
            const tail = spread(age - (kind === 2 ? 16 : 8)) * far;
            ctx.moveTo(x + Math.cos(a) * tail, y + Math.sin(a) * tail + sag(age - 8));
            ctx.lineTo(x + Math.cos(a) * head, y + Math.sin(a) * head + sag(age));
        }
        ctx.stroke();
    }
    // the last glitter
    if (age > 55) {
        ctx.fillStyle = `rgba(255, 250, 230, ${fade * 1.4})`;
        for (let k = 0; k < 22; k += 1) {
            if (Math.sin(frame * 0.16 + k * 2.4) < 0.35) continue;
            const a = pick(id + k * 3) * TAU;
            const r = reach * (0.35 + 0.65 * pick(id + k * 5));
            ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r + sag(age), 2, 2);
        }
    }
}

// The towers: dark glass, neon edges, lit floors.
function makeCity(random, width, water, height) {
    const towers = [];
    for (let x = -20; x < width + 10;) {
        const w = 32 + random() * 58;
        const edge = Math.abs((x + w / 2) / width - 0.5) * 2;
        const h = height * (0.05 + random() * 0.09 + edge ** 1.5 * (0.08 + random() * 0.2));
        const lights = [];
        for (let y = 10; y < h - 6; y += 9) for (let wx = 5; wx < w - 6; wx += 7) if (random() < 0.3) lights.push([wx, y, random() < 0.5, random() * TAU]);
        towers.push({
            x,
            w,
            h,
            lights,
            slant: random() < 0.4 ? (random() - 0.5) * w * 0.8 : 0,
            mast: random() < 0.3,
            neon: ['255, 90, 190', '90, 225, 255', '255, 214, 110'][Math.floor(random() * 3)],
            phase: random() * TAU,
        });
        x += w + 2 + random() * 8;
    }
    return towers.map((t) => ({ ...t, y: water - t.h }));
}

function drawCity(ctx, towers, water, frame) {
    for (const { x, y, w, h, slant, mast, neon, phase } of towers) {
        const body = ctx.createLinearGradient(0, y, 0, water);
        body.addColorStop(0, '#1C1440');
        body.addColorStop(1, '#0A0720');
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(x, water);
        ctx.lineTo(x, y + Math.max(0, slant));
        ctx.lineTo(x + w, y + Math.max(0, -slant));
        ctx.lineTo(x + w, water);
        ctx.fill();
        if (mast) ctx.fillRect(x + w / 2 - 1, y - h * 0.22, 2, h * 0.24);
        ctx.strokeStyle = `rgba(${neon}, ${0.5 + 0.22 * Math.sin(frame * 0.02 + phase)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x + 1, water);
        ctx.lineTo(x + 1, y + Math.max(0, slant));
        ctx.lineTo(x + w - 1, y + Math.max(0, -slant));
        ctx.stroke();
    }
    for (const warm of [true, false]) {
        ctx.fillStyle = warm ? 'rgba(255, 220, 150, 0.62)' : 'rgba(150, 215, 255, 0.5)';
        ctx.beginPath();
        for (const { x, y, w, slant, lights } of towers) {
            const roof = Math.abs(slant);
            for (const [wx, wy, isWarm, phase] of lights) {
                if (isWarm !== warm || wy < roof + 6 || wx > w - 6) continue;
                if (Math.sin(frame * 0.005 + phase) > -0.75) ctx.rect(x + wx, y + wy, 3.4, 4.4);
            }
        }
        ctx.fill();
    }
}

export default {
    create({ width, height }) {
        const random = rng(2027);
        const phone = width < 700;
        const small = Math.min(width, height);
        const water = height * 0.8;
        const cx = width / 2;
        const cy = height * (phone ? 0.4 : 0.41);
        const unit = Math.min((width * 0.86) / 4.75, height * 0.2);
        const count = phone ? 520 : 760;
        const reach = Math.min(width * 0.44, height * 0.42);
        const shapes = {
            burst: ball(random, count, reach * 1.25),
            galaxy: spiral(random, count, reach * 1.15),
            2027: spell(random, count, '2027', unit),
            3: spell(random, count, '3', unit * 1.7),
            2: spell(random, count, '2', unit * 1.7),
            1: spell(random, count, '1', unit * 1.7),
        };
        const drones = Array.from({ length: count }, (_, i) => ({ i, late: random() * 24, turn: (random() - 0.5) * 2, phase: random() * TAU, size: 1.1 + random() * 1.3 }));
        const ringR = Math.min(width * 0.46, height * 0.36);
        const stars = makeStars(random, width, height, { count: 150, share: 0.7 });
        const city = makeCity(random, width, water, height);
        const slots = Array.from({ length: phone ? 6 : 9 }, (_, id) => ({ id, every: 172 + id * 19, delay: Math.floor(random() * 190) }));
        const beams = Array.from({ length: 5 }, (_, i) => ({ x: (width * (i + 0.5)) / 5, phase: i * 0.9, color: ['255, 90, 190', '90, 200, 255', '170, 120, 255'][i % 3] }));
        const trains = Array.from({ length: 5 }, (_, i) => ({ y: water - height * (0.045 + i * 0.026), x: random() * width, speed: (i % 2 ? -1 : 1) * (1.4 + random() * 1.6), color: BURSTS[i % 3] }));
        const ripples = Array.from({ length: Math.round(clamp(width / 10, 45, 150)) }, () => ({
            x: random() * width,
            u: random() ** 1.4,
            phase: random() * TAU,
            color: BURSTS[Math.floor(random() * 4)],
        }));
        const confetti = Array.from({ length: phone ? 40 : 80 }, () => ({
            x: random() * width,
            y: random() * height,
            s: 3 + random() * 4,
            speed: 0.5 + random() * 0.9,
            phase: random() * TAU,
            color: BURSTS[Math.floor(random() * BURSTS.length)],
        }));

        // The digits as one glowing line, for the moments they are formed.
        const trace = (ctx, text, size, yaw) => {
            ctx.beginPath();
            for (let k = 0; k < text.length; k += 1) {
                DIGITS[text[k]].forEach(([x, y], i) => {
                    // turned like the drones, so the line stays under them
                    const px = (x + (k - (text.length - 1) / 2) * 1.22) * size;
                    const near = 900 / (900 - px * Math.sin(yaw));
                    if (i) ctx.lineTo(px * Math.cos(yaw) * near, y * size * near);
                    else ctx.moveTo(px * Math.cos(yaw) * near, y * size * near);
                });
            }
        };

        return {
            draw(ctx, frame) {
                const c = frame % LOOP;
                let step = SHOW.length - 1;
                while (step > 0 && c < SHOW[step][0]) step -= 1;
                const [start, form] = SHOW[step];
                const before = SHOW[(step + SHOW.length - 1) % SHOW.length][1];
                const since = c - start;
                const formed = clamp((since - 45) / 40, 0, 1);
                const isText = form !== 'burst' && form !== 'galaxy';
                const yaw = Math.sin(frame * 0.009) * 0.3;
                const party = form === '2027' ? 1 : 0.35;

                skyGradient(ctx, width, height, [[0, '#04030F'], [0.4, '#120A34'], [0.7, '#3C1660'], [0.8, '#8A2F7E']]);
                drawStars(ctx, stars, frame, '235, 235, 255', 0.85);
                glow(ctx, cx, water, Math.min(width, height) * 0.7, '255, 90, 170', 0.3);

                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const { x, phase, color } of beams) {
                    const a = -Math.PI / 2 + Math.sin(frame * 0.007 + phase) * 0.5;
                    const long = height * 0.85;
                    const beam = ctx.createLinearGradient(x, water, x + Math.cos(a) * long, water + Math.sin(a) * long);
                    beam.addColorStop(0, `rgba(${color}, ${0.1 + 0.14 * party})`);
                    beam.addColorStop(1, `rgba(${color}, 0)`);
                    ctx.fillStyle = beam;
                    ctx.beginPath();
                    ctx.moveTo(x, water);
                    ctx.lineTo(x + Math.cos(a - 0.035) * long, water + Math.sin(a - 0.035) * long);
                    ctx.lineTo(x + Math.cos(a + 0.035) * long, water + Math.sin(a + 0.035) * long);
                    ctx.fill();
                }
                ctx.lineCap = 'round';
                for (const slot of slots) drawFirework(ctx, slot, frame, width, water, small);

                // the ring of sixty lights: one more is lit every second or so, all of them at midnight
                const lit = (c / LOOP) * 60;
                for (let k = 0; k < 60; k += 1) {
                    const a = (k / 60) * TAU - Math.PI / 2;
                    const on = k < lit;
                    const long = k % 5 ? 0.035 : 0.075;
                    ctx.strokeStyle = on ? 'rgba(255, 214, 110, 0.75)' : 'rgba(150, 140, 230, 0.2)';
                    ctx.lineWidth = k % 5 ? 2 : 3.4;
                    ctx.beginPath();
                    ctx.moveTo(cx + Math.cos(a) * ringR, cy + Math.sin(a) * ringR);
                    ctx.lineTo(cx + Math.cos(a) * ringR * (1 + long), cy + Math.sin(a) * ringR * (1 + long));
                    ctx.stroke();
                }
                const hand = (lit / 60) * TAU - Math.PI / 2;
                glow(ctx, cx + Math.cos(hand) * ringR * 1.02, cy + Math.sin(hand) * ringR * 1.02, ringR * 0.14, '255, 230, 160', 0.9);

                if (isText && formed > 0) {
                    const size = form === '2027' ? unit : unit * 1.7;
                    ctx.save();
                    ctx.translate(cx, cy);
                    ctx.lineJoin = 'round';
                    const neon = ctx.createLinearGradient(-size * 2.3, 0, size * 2.3, 0);
                    neon.addColorStop(0, `rgba(255, 200, 90, ${formed})`);
                    neon.addColorStop(0.5, `rgba(255, 80, 180, ${formed})`);
                    neon.addColorStop(1, `rgba(80, 215, 255, ${formed})`);
                    ctx.strokeStyle = neon;
                    trace(ctx, form, size, yaw);
                    for (const [wide, alpha] of [[0.42, 0.09], [0.27, 0.16], [0.13, 0.36]]) {
                        ctx.globalAlpha = alpha * (0.92 + 0.08 * Math.sin(frame * 0.05));
                        ctx.lineWidth = size * wide;
                        ctx.stroke();
                    }
                    ctx.restore();
                }

                // the drones, in three dimensions
                const spin = form === 'galaxy' ? since * 0.012 : 0;
                const tilt = form === 'galaxy' ? 0.62 : 0;
                const reflections = [];
                for (const { i, late, turn, phase, size } of drones) {
                    const t = ease(clamp((since - late) / MORPH, 0, 1));
                    const [x0, y0, z0] = shapes[before][i];
                    const [x1, y1, z1] = shapes[form][i];
                    const swirl = Math.sin(Math.PI * t) * reach * 0.34 * turn;
                    let x = lerp(x0, x1, t) + swirl;
                    let y = lerp(y0, y1, t) - Math.abs(swirl) * 0.5 + Math.sin(frame * 0.03 + phase) * 1.6;
                    let z = lerp(z0, z1, t);
                    const a = yaw + spin;
                    [x, z] = [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)];
                    [y, z] = [y * Math.cos(tilt) + z * Math.sin(tilt), z * Math.cos(tilt) - y * Math.sin(tilt)];
                    const near = 900 / (900 + z);
                    const px = cx + x * near;
                    const py = cy + y * near;
                    // gold to pink to cyan across the formation, sliding along
                    const u = (((px / width) * 0.9 + frame * 0.0022) % 1 + 1) % 1 * 3;
                    const [from, to] = [[GOLD, PINK], [PINK, CYAN], [CYAN, GOLD]][Math.floor(u) % 3];
                    const mix = u % 1;
                    const color = `${Math.round(lerp(from[0], to[0], mix))}, ${Math.round(lerp(from[1], to[1], mix))}, ${Math.round(lerp(from[2], to[2], mix))}`;
                    const shine = 0.72 + 0.28 * Math.sin(frame * 0.07 + phase);
                    const r = size * near;
                    ctx.fillStyle = `rgba(${color}, ${0.24 * shine})`;
                    ctx.fillRect(px - r * 2.2, py - r * 2.2, r * 4.4, r * 4.4);
                    ctx.fillStyle = i % 5 ? `rgba(${color}, ${shine})` : `rgba(255, 255, 255, ${shine})`;
                    ctx.fillRect(px - r, py - r, r * 2, r * 2);
                    if (i % 3 === 0) reflections.push([px, py, color]);
                }
                ctx.restore();

                drawCity(ctx, city, water, frame);
                for (const { x, y, speed, color } of trains) {
                    const tx = wrap(x + frame * speed, width, 120);
                    const streak = ctx.createLinearGradient(tx - Math.sign(speed) * 90, 0, tx, 0);
                    streak.addColorStop(0, `rgba(${color}, 0)`);
                    streak.addColorStop(1, `rgba(${color}, 0.9)`);
                    ctx.fillStyle = streak;
                    ctx.fillRect(Math.min(tx, tx - Math.sign(speed) * 90), y, 90, 2.4);
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(tx - 2, y - 0.6, 4, 3.4);
                }

                // the water: the towers' neon, the drones and the sky, all broken up by ripples
                const bay = ctx.createLinearGradient(0, water, 0, height);
                bay.addColorStop(0, '#5B2168');
                bay.addColorStop(0.25, '#241048');
                bay.addColorStop(1, '#060414');
                ctx.fillStyle = bay;
                ctx.fillRect(0, water, width, height - water);
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const { x, w, h, neon } of city) {
                    const streak = ctx.createLinearGradient(0, water, 0, water + h * 0.7);
                    streak.addColorStop(0, `rgba(${neon}, 0.2)`);
                    streak.addColorStop(1, `rgba(${neon}, 0)`);
                    ctx.fillStyle = streak;
                    ctx.fillRect(x + Math.sin(frame * 0.02 + x) * 2, water, w, h * 0.7);
                }
                for (const [px, py, color] of reflections) {
                    const y = water + (water - py) * 0.3;
                    if (y > height || y < water) continue;
                    ctx.fillStyle = `rgba(${color}, ${0.34 * (1 - (y - water) / (height - water))})`;
                    ctx.fillRect(px + Math.sin(frame * 0.05 + y * 0.3) * 5 - 4, y, 8, 1.6);
                }
                for (const { x, u, phase, color } of ripples) {
                    ctx.fillStyle = `rgba(${color}, ${0.1 + 0.14 * (0.5 + 0.5 * Math.sin(frame * 0.035 + phase))})`;
                    ctx.fillRect(x + Math.sin(frame * 0.013 + phase) * 9, water + 3 + u * (height - water), 12 + u * 34, 1.3 + u);
                }
                ctx.restore();

                for (const { x, y, s, speed, phase, color } of confetti) {
                    ctx.fillStyle = `rgba(${color}, ${0.25 + 0.6 * party})`;
                    const flat = Math.abs(Math.cos(frame * 0.045 + phase));
                    ctx.fillRect(x + Math.sin(frame * 0.018 + phase) * 18, wrap(y + frame * speed, height, 12), s, s * 0.65 * flat + 0.6);
                }
                // midnight: one soft flash as everything bursts
                if (c < 34) glow(ctx, cx, cy, Math.max(width, height) * 0.7, '255, 236, 200', 0.5 * (1 - c / 34));
            },
        };
    },
};
