/**
 * The linux skin: a cozy hackers' den in an ice cave, under a huge aurora. Every shape and character is our own.
 * The cave's faceted ice frames a night sky where green, teal and violet curtains fold and shimmer over snowy
 * peaks and a frozen lake that mirrors them. On the right Nilo, a slim young penguin with indigo feathers, a
 * knitted raspberry hat, a mustard scarf and big glowing headphones, types at a terminal: made-up commands, a
 * progress bar and a small system panel with a snowflake in letters scroll by, under a warm swinging lantern.
 * On the left little servers blink behind the ice that froze over them, and cables carry pulses of light to
 * the desk. The small crew keeps the place running: two carry glowing packages, one solders in goggles, one
 * naps on a warm server, one fishes parcels out of the lake and one slides past on its belly.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, makeStars, drawStars, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 90,
    label: 'linux',
    wallpaper: 'penguin den under the aurora',
    font: 'mono',
    palette: { bg: '#050B1A', bg2: '#10304A', surface: '#0A1426', text: '#EAF4F8', accent: '#FFC24D', accent2: '#5FF0B4' },
};

const MINT = '95, 240, 180';
const AMBER = '255, 178, 84';
const VIOLET = '176, 132, 255';
const SKY_BLUE = '110, 205, 255';
const MONO = '\'Martian Mono\', ui-monospace, monospace';

// What scrolls in the terminal: '$' lines are typed, '%' lines are progress bars, the rest is printed at once.
const SHELL = [
    '$ls', 'aurora/  fish/  mittens/  plans.txt', '$thaw --gently pond', '%', 'pond is ready for skating',
    '$warm cocoa', 'marshmallows: 3', '$count snowflakes', '1,048,577 and still falling', '$pack glow/ --with-care', '%',
    '12 parcels wrapped', '$send parcels --by penguin', '%', 'all home before sunrise', '$say hello', 'hello, snow',
];
const LINE_EVERY = 44;
const FLAKE = ['    .|.', ' \\_ \\|/ _/', '  _\\_|_/_', ' ---(*)---', '   / | \\', ' _/ /|\\ \\_', '    \'|\''];
const FACTS = [['nilo', 'ice den'], ['host', 'glacier 4'], ['up', '3 winters'], ['temp', '-12 C'], ['cocoa', '86%'], ['slips', '0']];

const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const rgb = (c) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 255))).join(', ')})`;

function ell(ctx, x, y, rx, ry, fill, turn = 0) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
    ctx.fill();
}

/** Many ellipses [x, y, rx, ry] of one color in one go: far quicker than one by one. */
function ells(ctx, list, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (const [x, y, rx, ry] of list) {
        ctx.moveTo(x + rx, y);
        ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    }
    ctx.fill();
}

function poly(ctx, points, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
}

/** A soft closed shape through every point (a Catmull-Rom curve): what the penguins are made of. */
function blob(ctx, points, fill) {
    const n = points.length;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 0; i < n; i += 1) {
        const a = points[(i + n - 1) % n];
        const b = points[i];
        const c = points[(i + 1) % n];
        const d = points[(i + 2) % n];
        ctx.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
    }
    ctx.closePath();
    if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
    }
}

function box(ctx, x, y, w, h, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}

function line(ctx, points, color, w) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
}

function shade(ctx, x0, y0, x1, y1, ...stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    return g;
}

/* ---------- the sky, the peaks and the lake ---------- */

function makeCurtains(width, height, portrait) {
    const n = Math.round(clamp(width / 9, 80, 200));
    const few = Math.round(n * 0.32);
    const k = portrait ? 0.62 : 1;
    return [
        {
            n: few, streaks: 0.06, base: 0.33, amp: 0.075, len: 0.19, power: 0.44, waves: [5 * k, 11 * k, 4 * k, 9 * k], phase: 4.1, slow: 0.0032,
            tint: ['120, 90, 255', '70, 150, 255', '70, 220, 235'],
        },
        {
            n, streaks: 0.4, base: 0.42, amp: 0.105, len: 0.32, power: 1, waves: [6.3 * k, 14 * k, 5 * k, 11 * k], phase: 0.6, slow: 0.0044,
            tint: ['190, 90, 255', '40, 200, 190', '110, 255, 170'],
        },
        {
            n: few, streaks: 0.06, base: 0.55, amp: 0.045, len: 0.15, power: 0.4, waves: [5 * k, 9 * k, 6 * k, 13 * k], phase: 2.4, slow: 0.0055,
            tint: ['255, 110, 190', '60, 210, 180', '150, 255, 190'],
        },
    ].map((c) => ({ ...c, from: portrait ? 0.02 : 0.09, base: c.base * height, amp: c.amp * height, len: c.len * height, width }));
}

/** One curtain of light: thin upright rays along a folding path, brightest where the path turns edge-on. */
function drawCurtain(ctx, c, frame, every = 1) {
    if (!c.fill) {
        const [high, middle, low] = c.tint;
        c.fill = ctx.createLinearGradient(0, 0, 0, 1);
        c.fill.addColorStop(0, `rgba(${high}, 0)`);
        c.fill.addColorStop(0.3, `rgba(${high}, 0.16)`);
        c.fill.addColorStop(0.62, `rgba(${middle}, 0.42)`);
        c.fill.addColorStop(0.88, `rgba(${low}, 0.95)`);
        c.fill.addColorStop(0.94, `rgba(${low}, 0.7)`);
        c.fill.addColorStop(1, `rgba(${low}, 0)`);
    }
    const [k1, k2, k3, k4] = c.waves;
    const at = frame * c.slow;
    const streaks = every > 1 ? 0.06 : c.streaks;
    const step = (c.width * every) / c.n;
    ctx.fillStyle = c.fill;
    let x0 = null;
    let y0 = 0;
    for (let i = 0; i <= c.n; i += every) {
        const t = i / c.n;
        const x1 = c.width * (t + 0.075 * Math.sin(t * k1 + at + c.phase) + 0.045 * Math.sin(t * k2 - at * 1.6 + c.phase));
        const y1 = c.base + c.amp * (Math.sin(t * k3 + at * 1.2 + c.phase) + 0.45 * Math.sin(t * k4 - at * 1.7));
        // upright edges on whole pixels (no seams, and quicker), the foot slanting from one ray to the next
        const from = Math.round(x0 ?? x1);
        const dx = Math.round(x1) - from;
        if (dx && x1 > c.width * c.from && x1 < c.width * (1 - c.from)) {
            const rays = 0.5 + 0.3 * Math.sin(t * 61 + 5 * Math.sin(t * 13 + at * 3) + at * 4) + 0.2 * Math.sin(t * 137 + 3 * Math.sin(t * 23) - at * 5);
            const drift = 0.5 + 0.5 * Math.sin(t * 7.5 - at * 2.3 + c.phase * 2);
            const tall = c.len * (0.6 + 0.3 * drift + streaks * 0.5 * rays);
            const ends = clamp(Math.min(t, 1 - t) * 7, 0, 1);
            const folded = clamp(step / (Math.abs(x1 - x0) + 1), 0.7, 1.6);
            ctx.globalAlpha = clamp(c.power * ends * (0.4 - streaks * 0.5 + 0.5 * drift + streaks * rays) * folded, 0, 1);
            ctx.save();
            ctx.transform(dx, y1 - y0, 0, tall, from, y0 - tall);
            ctx.fillRect(0, 0, 1, 1);
            ctx.restore();
        }
        x0 = x1;
        y0 = y1;
    }
    ctx.globalAlpha = 1;
}

function makePeaks(random, width, base, tall, count) {
    return Array.from({ length: count }, (_, i) => {
        const h = tall * (0.5 + random() * 0.5);
        const half = (width / count) * (0.75 + random() * 0.4);
        const x = ((i + 0.5 + (random() - 0.5) * 0.5) / count) * width;
        const lean = (random() - 0.5) * half * 0.3;
        const ridge = [];
        for (let k = 1; k <= 5; k += 1) ridge.push([x + lean + (k % 2 ? 0.075 : -0.02) * half * (0.7 + random() * 0.6) * (0.5 + k * 0.25), base - h + (h * k) / 5]);
        return { x, h, half, lean, ridge, base };
    });
}

function drawPeaks(ctx, peaks, dark, lit, snow) {
    for (const p of peaks) {
        const tip = [p.x + p.lean, p.base - p.h];
        poly(ctx, [tip, [p.x + p.half, p.base], [p.x - p.half, p.base]], dark);
        poly(ctx, [tip, ...p.ridge, [p.x - p.half, p.base]], lit);
        const at = (side, k) => [lerp(tip[0], p.x + side * p.half, k), lerp(tip[1], p.base, k)];
        poly(ctx, [tip, at(1, 0.3), at(0.5, 0.24), at(0.25, 0.36), at(-0.1, 0.25), at(-0.45, 0.38), at(-0.7, 0.26), at(-1, 0.34)], snow);
    }
}

/* ---------- the cave ---------- */

/** The cave's ice: rings of jittered points around the opening, joined into facets shaded by the lights nearby. */
function makeCave(random, { width, height, portrait, lamp, rackX, rackY }) {
    const cx = width * 0.5;
    const cy = height * (portrait ? 0.62 : 0.7);
    const rx = width * (portrait ? 0.45 : 0.375);
    const ry = height * (portrait ? 0.57 : 0.635);
    const rings = [1, 1.09, 1.22, 1.4, 1.7, 2.5];
    const n = portrait ? 30 : 40;
    const mesh = rings.map((k, r) => Array.from({ length: n + 1 }, (_, i) => {
        const a = Math.PI - 0.5 + ((Math.PI + 1) * (i + (r % 2) * 0.5)) / n;
        const c = Math.cos(a);
        const s = Math.sin(a);
        const rough = 1 + (random() - 0.5) * (r ? 0.075 : 0.06);
        return [cx + Math.sign(c) * Math.abs(c) ** 0.72 * rx * k * rough, cy + Math.sign(s) * Math.abs(s) ** 0.85 * ry * k * rough];
    }));
    const reach = Math.min(width, height) * 0.55;
    const shades = new Map();
    const add = (a, b, c, r) => {
        const mx = (a[0] + b[0] + c[0]) / 3;
        const my = (a[1] + b[1] + c[1]) / 3;
        const xs = [a[0], b[0], c[0]];
        const ys = [a[1], b[1], c[1]];
        if (Math.max(...xs) < 0 || Math.min(...xs) > width || Math.max(...ys) < 0 || Math.min(...ys) > height * 0.76) return;
        // how deep in shadow, how warm from the lantern and how cool from the servers, in steps: facets of the
        // same shade are then filled together
        const near = (x, y) => clamp(1 - Math.hypot(mx - x, my - y) / reach, 0, 1);
        const depth = clamp((clamp((r + random() * 0.9) / 3.7, 0, 1) ** 0.75) + (random() - 0.5) * 0.42, -0.15, 1.15);
        const steps = [Math.round(depth * 11), Math.round(near(lamp.x, lamp.y) ** 1.7 * 7 + random() * 0.5), Math.round(near(rackX, rackY) ** 1.5 * 2)];
        const [warm, cool] = [steps[1] / 7, steps[2] / 2];
        const base = mix([74, 156, 186], [12, 27, 58], steps[0] / 11);
        const lit = 1.12 - steps[0] / 28;
        const color = rgb([
            base[0] * (1 - warm * 0.3) + 205 * warm * lit,
            base[1] * (1 - warm * 0.4) + 112 * warm * lit + 22 * cool,
            base[2] * (1 - warm * 0.55) + 52 * warm * lit + 28 * cool,
        ]);
        // each facet reaches a little past its edges, so no gap shows between neighbors
        const points = [a, b, c].map(([x, y]) => {
            const far = Math.hypot(x - mx, y - my) || 1;
            return [x + (x - mx) / far, y + (y - my) / far];
        });
        // all wound the same way: where two overlap in one path they add up instead of cutting a hole
        if ((b[0] - a[0]) * (c[1] - a[1]) < (b[1] - a[1]) * (c[0] - a[0])) points.reverse();
        if (!shades.has(color)) shades.set(color, []);
        shades.get(color).push(points);
    };
    for (let r = 0; r < rings.length - 1; r += 1) {
        for (let i = 0; i < n; i += 1) {
            const [a, b, c, d] = [mesh[r][i], mesh[r][i + 1], mesh[r + 1][i], mesh[r + 1][i + 1]];
            if (r % 2) {
                add(a, b, d, r);
                add(a, c, d, r);
            } else {
                add(a, b, c, r);
                add(b, c, d, r);
            }
        }
    }
    const glints = [];
    for (let i = 0; i < n * 1.6; i += 1) {
        const r = Math.floor(random() * 4);
        const k = Math.floor(random() * n);
        glints.push([mesh[r][k], random() < 0.5 ? mesh[r][k + 1] : mesh[r + 1][k]]);
    }
    const icicles = [];
    for (let i = 0; i < n; i += 1) {
        const [a, b] = [mesh[0][i], mesh[0][i + 1]];
        if (a[1] > height * 0.36 || Math.abs(a[0] - b[0]) < 6) continue;
        for (let k = 0; k < 3; k += 1) {
            const t = (k + 0.2 + random() * 0.6) / 3;
            const long = height * (0.012 + random() ** 2.4 * 0.085);
            icicles.push({ x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t) - 3, w: 2.5 + long * 0.07, long });
        }
    }
    // the fairy lights: a wire looped along the second ring, a bulb at every dip and in between
    const wire = [];
    const bulbs = [];
    for (let i = 2; i < n - 2; i += 2) {
        const [a, b] = [mesh[1][i], mesh[1][i + 2] ?? mesh[1][i + 1]];
        for (let k = 0; k < 8; k += 1) {
            const t = k / 8;
            const point = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + Math.sin(t * Math.PI) * height * 0.022];
            wire.push(point);
            if (k % 4 === 2 && point[1] < height * 0.62) bulbs.push({ x: point[0], y: point[1] + 4, phase: random() * TAU });
        }
    }
    return { shades: [...shades], glints, icicles, edge: mesh[0], wire: wire.filter((p) => p[1] < height * 0.66), bulbs };
}

function drawCave(ctx, cave, frame) {
    ctx.lineJoin = 'round';
    for (const [tone, facets] of cave.shades) {
        ctx.fillStyle = tone;
        ctx.beginPath();
        for (const [a, b, c] of facets) {
            ctx.moveTo(a[0], a[1]);
            ctx.lineTo(b[0], b[1]);
            ctx.lineTo(c[0], c[1]);
        }
        ctx.fill();
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(200, 245, 255, 0.15)';
    ctx.beginPath();
    for (const [a, b] of cave.glints) {
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
    }
    ctx.stroke();
    line(ctx, cave.edge, 'rgba(150, 255, 220, 0.16)', 7);
    line(ctx, cave.edge, 'rgba(214, 255, 244, 0.7)', 1.6);
    ctx.fillStyle = 'rgba(150, 222, 236, 0.72)';
    ctx.beginPath();
    for (const { x, y, w, long } of cave.icicles) {
        ctx.moveTo(x - w, y);
        ctx.quadraticCurveTo(x - w * 0.3, y + long * 0.4, x, y + long);
        ctx.quadraticCurveTo(x + w * 0.4, y + long * 0.4, x + w, y);
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(240, 255, 255, 0.75)';
    for (const { x, y, w, long } of cave.icicles) ctx.fillRect(x - w * 0.35, y + 2, Math.max(0.8, w * 0.25), long * 0.55);
    line(ctx, cave.wire, 'rgba(6, 14, 30, 0.85)', 1.6);
    for (const b of cave.bulbs) {
        const lit = 0.72 + 0.28 * Math.sin(frame * 0.022 + b.phase);
        glow(ctx, b.x, b.y, 15, '255, 190, 100', 0.42 * lit);
        ell(ctx, b.x, b.y, 2.6, 3.6, `rgba(255, 232, 178, ${lit})`);
    }
}

/* ---------- the servers ---------- */

function makeRacks(random, places) {
    // whole pixels keep the many small lights crisp and quick to draw
    return places.map((place) => {
        const [x, y, w, h] = [place.x, place.y, place.w, place.h].map(Math.round);
        const row = Math.round(clamp(w * 0.19, 9, 17));
        const units = [];
        for (let at = row * 0.7; at < h - row * 1.5; at += Math.ceil(row * 1.22)) {
            const kind = random();
            const lights = Array.from({ length: 2 + Math.floor(random() * 4) }, () => ({
                color: [MINT, MINT, SKY_BLUE, AMBER, VIOLET][Math.floor(random() * 5)], speed: 0.02 + random() * 0.09, phase: random() * TAU,
            }));
            units.push({ at, kind, lights, speed: 0.012 + random() * 0.02, phase: random() * TAU });
        }
        const drips = Array.from({ length: 6 }, (_, i) => ({ u: (i + 0.2 + random() * 0.6) / 6, long: h * (0.03 + random() * 0.09) }));
        const crust = Array.from({ length: 7 }, (_, i) => [i / 6, 0.3 + 0.26 * Math.cos(i * 1.05) + random() * 0.05]);
        return { x, y, w, h, row, units, drips, crust };
    });
}

function drawRack(ctx, rack, frame) {
    const { x, y, w, h, row, units, drips, crust } = rack;
    const roof = y - h;
    const deep = w * 0.16;
    poly(ctx, [[x + w, roof], [x + w + deep, roof - deep * 0.6], [x + w + deep, y - deep * 0.6], [x + w, y]], '#0b1830');
    poly(ctx, [[x, roof], [x + deep, roof - deep * 0.6], [x + w + deep, roof - deep * 0.6], [x + w, roof]], '#3d6684');
    box(ctx, x, roof, w, h, 3, shade(ctx, x, 0, x + w, 0, '#27405f', '#172a48'));
    box(ctx, x + w * 0.05, roof + row * 0.4, w * 0.9, h - row * 0.9, 2, '#070f20');
    for (const unit of units) {
        const uy = Math.round(roof + unit.at);
        const [px, pw] = [x + Math.round(w * 0.09), Math.round(w * 0.82)];
        ctx.fillStyle = '#1b2f4e';
        ctx.fillRect(px, uy, pw, row);
        if (unit.kind < 0.55) {
            ctx.fillStyle = '#0a1428';
            for (let i = 0; i < 4; i += 1) ctx.fillRect(x + Math.round(w * (0.54 + i * 0.09)), uy + 3, 4, row - 6);
        } else {
            const load = 0.35 + 0.3 * Math.sin(frame * unit.speed + unit.phase) + 0.2 * Math.sin(frame * unit.speed * 2.3);
            ctx.fillStyle = '#0a1428';
            ctx.fillRect(x + w * 0.52, uy + row * 0.32, w * 0.34, row * 0.36);
            ctx.fillStyle = `rgba(${unit.lights[0].color}, 0.85)`;
            ctx.fillRect(x + w * 0.52, uy + row * 0.32, w * 0.34 * clamp(load, 0.08, 1), row * 0.36);
        }
        unit.lights.forEach((light, i) => {
            const lit = clamp(0.62 + 0.75 * Math.sin(frame * light.speed + light.phase), 0.12, 1);
            const lx = x + Math.round(w * (0.15 + i * 0.075));
            const dot = Math.max(2, Math.round(row * 0.24));
            const ly = uy + Math.round((row - dot) / 2);
            if (lit > 0.5) {
                ctx.fillStyle = `rgba(${light.color}, ${lit * 0.52 - 0.26})`;
                ctx.fillRect(lx - dot, ly - dot, dot * 3, dot * 3);
            }
            ctx.fillStyle = `rgba(${light.color}, ${lit})`;
            ctx.fillRect(lx, ly, dot, dot);
        });
    }
    // the ice that grew over it: a clear crust from the floor up, streaks, a snow cap and icicles
    const ice = crust.map(([u, v]) => [x - w * 0.06 + u * (w * 1.28), y - h * (1 - v)]);
    const veil = [...ice, [x + w * 1.22, y + 4], [x - w * 0.06, y + 4]];
    blob(ctx, veil, shade(ctx, 0, roof, 0, y, 'rgba(150, 225, 245, 0.05)', 'rgba(120, 205, 235, 0.2)', 'rgba(150, 226, 242, 0.66)'));
    ctx.strokeStyle = 'rgba(225, 252, 255, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    for (const i of [1, 3, 4]) {
        const [ix, iy] = ice[i];
        poly(ctx, [[ix, iy], [ix + w * 0.13, iy + h * 0.03], [ix - w * 0.1, y], [ix - w * 0.2, y]], 'rgba(230, 252, 255, 0.1)');
    }
    ctx.fillStyle = 'rgba(170, 232, 244, 0.8)';
    ctx.beginPath();
    for (const { u, long } of drips) {
        ctx.moveTo(x + u * w - 3, roof);
        ctx.lineTo(x + u * w, roof + long);
        ctx.lineTo(x + u * w + 3, roof);
    }
    ctx.fill();
    blob(ctx, [[x - 4, roof + 3], [x + w * 0.1, roof - deep * 0.7], [x + w * 0.5, roof - deep], [x + w, roof - deep * 0.9],
        [x + w + deep + 3, roof - deep * 0.3], [x + w * 0.7, roof + 4], [x + w * 0.35, roof + 2]], '#d5eef6');
}

/* ---------- cables and parcels ---------- */

const along = ([a, b, c, d], t) => {
    const s = 1 - t;
    return [0, 1].map((i) => s * s * s * a[i] + 3 * s * s * t * b[i] + 3 * s * t * t * c[i] + t * t * t * d[i]);
};

function drawCable(ctx, cable, frame) {
    const [a, b, c, d] = cable.path;
    for (const [color, w, dy] of [['rgba(3, 8, 20, 0.4)', 6, 3], ['#101b34', 4, 0], [`rgba(${cable.color}, 0.35)`, 1, -1]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1] + dy);
        ctx.bezierCurveTo(b[0], b[1] + dy, c[0], c[1] + dy, d[0], d[1] + dy);
        ctx.stroke();
    }
    for (let k = 0; k < 3; k += 1) {
        const t = (frame * 0.0032 + k / 3 + cable.phase) % 1;
        for (let i = 0; i < 4; i += 1) {
            const at = t - i * 0.01;
            if (at < 0) break;
            const [x, y] = along(cable.path, at);
            if (!i) glow(ctx, x, y, 20, cable.color, 0.6);
            ell(ctx, x, y - 0.5, 3 - i * 0.5, 2.4 - i * 0.4, i ? `rgba(${cable.color}, ${0.9 - i * 0.14})` : '#ffffff');
        }
    }
}

function drawParcel(ctx, x, y, size, color, frame) {
    const lit = 0.8 + 0.2 * Math.sin(frame * 0.05);
    glow(ctx, x, y - size / 2, size * 1.9, color, 0.42 * lit);
    box(ctx, x - size / 2, y - size, size, size, size * 0.12, `rgb(${color})`);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.fillRect(x - size * 0.42, y - size * 0.92, size * 0.84, size * 0.2);
    ctx.fillStyle = 'rgba(12, 28, 58, 0.55)';
    ctx.fillRect(x - size * 0.08, y - size, size * 0.16, size);
    ctx.fillRect(x - size / 2, y - size * 0.58, size, size * 0.14);
}

/* ---------- the small crew ---------- */

/** One of the crew, facing right with its feet at (0, 0), about 50 units tall. */
function drawMate(ctx, mate, frame) {
    const { x, y, unit, facing = 1, coat, knit, gear, step = 0, holding, sit, asleep } = mate;
    const swing = Math.sin(step);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(unit * facing, unit);
    if (!sit) ell(ctx, 0, 0.5, 15, 2.6, 'rgba(3, 10, 28, 0.4)');
    const foot = (fx, lift, color) => blob(ctx, [[fx - 4, -2 - lift], [fx + 2, -4 - lift], [fx + 8, -1 - lift], [fx + 6, 1 - lift], [fx - 3, 1 - lift]], color);
    foot(-4, Math.max(0, swing) * 3.5, '#c95f4c');
    foot(2, Math.max(0, -swing) * 3.5, '#f0825f');
    ctx.rotate(swing * 0.06);
    ctx.translate(0, -Math.abs(Math.cos(step)) * (step ? 1.2 : 0));
    blob(ctx, [[-8, -31], [-13.5, -19], [-15, -8], [-19.5, -4], [-10, -2], [2, -1.5], [12, -5], [14.5, -17], [10, -31]], coat[0]);
    blob(ctx, [[5, -30], [0, -17], [1, -4], [8, -3.5], [13, -8], [14.2, -18], [11, -29]], '#e6f1f2');
    ell(ctx, 1.5, -38, 12, 11, coat[0]);
    ell(ctx, -3, -44, 6, 3, coat[1], -0.5);
    blob(ctx, [[3, -34], [1, -40], [4, -44], [8, -42.5], [11.5, -43.5], [13.6, -38], [11, -31.5], [6, -30.5]], '#f1f7f4');
    for (const [ex, ry] of [[5, 2.5], [11, 2.2]]) {
        if (asleep) {
            ctx.strokeStyle = '#13203c';
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.arc(ex, -39.4, 1.7, 0.2, Math.PI - 0.2);
            ctx.stroke();
        } else if (gear !== 'goggles') {
            ell(ctx, ex, -38.7, ry * 0.75, (frame + Math.round(x)) % 230 < 7 ? 0.3 : ry, '#13203c');
            ell(ctx, ex + 0.6, -39.7, 0.7, 0.8, '#ffffff');
        }
    }
    ell(ctx, 3.6, -34.8, 1.7, 1.1, 'rgba(255, 130, 130, 0.5)');
    blob(ctx, [[7, -36.6], [10, -37.4], [14.4, -34.9], [10, -33.6]], '#f58a5e');
    // the scarf, then what each wears on its head
    blob(ctx, [[-9, -31], [1, -29.5], [12, -31], [12.4, -27.4], [1, -25.6], [-10, -27.4]], knit[0]);
    blob(ctx, [[-5, -29], [-9.5, -27], [-13 - swing * 0.6, -17], [-9 - swing * 0.6, -15.4], [-5, -24]], knit[1]);
    if (gear === 'goggles') {
        line(ctx, [[-10.5, -40], [14, -40]], '#3a2c3c', 2.4);
        for (const gx of [4.5, 11.4]) {
            ell(ctx, gx, -39.4, 4, 4, '#d99a45');
            ell(ctx, gx, -39.4, 2.9, 2.9, '#17404e');
            ell(ctx, gx + 0.8, -40.4, 1.1, 0.9, '#c8fff0');
        }
    } else if (gear === 'muffs') {
        ctx.strokeStyle = knit[1];
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -38.5, 12, Math.PI * 1.02, Math.PI * 1.85);
        ctx.stroke();
        ell(ctx, -3.5, -38, 4.4, 5, knit[0]);
        ell(ctx, -4.5, -39.6, 1.9, 1.9, 'rgba(255, 255, 255, 0.35)');
    } else {
        blob(ctx, [[-11, -42], [-9, -50], [asleep ? -13 : 0, asleep ? -57 : -54], [9, -49.5], [13, -43.5], [2, -45]], knit[0]);
        blob(ctx, [[-11.5, -41], [-10.5, -44.8], [2, -47.4], [13, -45.6], [13.5, -42.4], [2, -44]], knit[1]);
        ell(ctx, asleep ? -15 : 0.5, asleep ? -57 : -55.5, 3.2, 3.2, '#f4f7f0');
    }
    if (holding) {
        ctx.save();
        ctx.translate(0, swing * 0.7);
        drawParcel(ctx, 17, -9, 15, holding, frame);
        ctx.restore();
        blob(ctx, [[-3, -27], [3, -28], [13, -17], [21, -12], [20, -8.6], [9, -11], [-2, -20]], coat[1]);
    } else if (gear === 'goggles') {
        line(ctx, [[15, -17], [25, -11.5]], '#e0a34e', 2.6);
        line(ctx, [[25, -11.5], [30, -8.6]], '#e9f4f6', 1.3);
        blob(ctx, [[-3, -27], [3, -28], [12, -20], [18.5, -17.5], [18, -14], [8, -14], [-2, -20]], coat[1]);
    } else if (gear === 'rod') {
        blob(ctx, [[-3, -27], [3, -28], [12, -20], [18.5, -18.5], [18, -15], [8, -14], [-2, -20]], coat[1]);
    } else {
        blob(ctx, [[-4, -27], [1, -27], [-1 - swing * 2, -14], [-7 - swing * 3, -7], [-9 - swing * 2, -11], [-8, -20]], coat[1]);
    }
    ctx.restore();
}

/** The one that slides past on its belly, with a tail of snow dust. */
function drawSlider(ctx, x, y, unit, frame) {
    ctx.save();
    ctx.translate(x, y + Math.sin(frame * 0.09) * unit * 0.6);
    ctx.scale(unit, unit);
    ell(ctx, 0, 1, 27, 2.6, 'rgba(3, 10, 28, 0.4)');
    for (let i = 0; i < 11; i += 1) {
        const age = ((frame + i * 7.3) % 80) / 80;
        ell(ctx, -20 - age * 46, -1 - Math.sin(age * Math.PI) * (4 + (i % 5) * 2.4), 1.2 + age * 2.2, 1 + age * 1.6, `rgba(222, 246, 255, ${0.7 * (1 - age)})`);
    }
    blob(ctx, [[-20, -8], [-28, -11], [-31, -8], [-22, -4]], '#f0825f');
    blob(ctx, [[-24, -6], [-12, -13], [4, -15], [17, -12], [19, -3], [4, 0], [-14, 0]], '#35518c');
    blob(ctx, [[-15, -2.5], [2, -5.5], [18, -7], [18, -1.5], [4, 0], [-12, 0]], '#e6f1f2');
    ell(ctx, 19, -15, 10.5, 10, '#35518c');
    blob(ctx, [[19, -11], [18, -17], [21, -20], [25, -19], [28.5, -17], [28, -11], [23, -8]], '#f1f7f4');
    ell(ctx, 23, -15.6, 1.6, 2.1, '#13203c');
    ell(ctx, 23.6, -16.4, 0.6, 0.7, '#ffffff');
    blob(ctx, [[25, -13.6], [28, -14.6], [32, -12], [27.5, -10.8]], '#f58a5e');
    blob(ctx, [[8.5, -17], [10, -24], [19, -27], [27, -23], [28, -19], [18, -20.5]], '#8f6cf0');
    blob(ctx, [[8, -16], [9, -20], [19, -23], [28.6, -21], [28.6, -18], [18, -19.6]], '#d9ccff');
    blob(ctx, [[8, -10], [-2, -17 + Math.sin(frame * 0.12)], [-14, -21 + Math.sin(frame * 0.12) * 2], [-13, -17], [2, -8]], '#4a6cb0');
    ctx.restore();
}

/* ---------- the desk, the terminal and Nilo (in units: Nilo is about 110 tall, feet at 0, 0) ---------- */

function drawTerminal(ctx, x, y, w, h, u, frame) {
    // drawn at real size, so the letters stay sharp
    const size = Math.max(6, u * 2.7);
    const step = size * 1.42;
    const letter = size * 0.6;
    const pad = size * 0.9;
    const wide = w > letter * 56;
    const paneW = wide ? w * 0.6 : w;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = shade(ctx, x, y, x, y + h, '#0b2230', '#071521');
    ctx.fillRect(x, y, w, h);
    ctx.font = `${size}px ${MONO}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#12384a';
    ctx.fillRect(x, y, w, step);
    ['#ff7d7d', '#ffc24d', '#5ff0b4'].forEach((color, i) => ell(ctx, x + pad + i * size * 0.85, y + step / 2, size * 0.24, size * 0.24, color));
    ctx.fillStyle = '#9fd6d6';
    ctx.fillText('~/den', x + pad + size * 3.2, y + step / 2);

    const rows = Math.floor((h - step - pad) / step);
    const count = 40 + Math.floor(frame / LINE_EVERY);
    const part = (frame % LINE_EVERY) / LINE_EVERY;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y + step, paneW - pad * 0.5, h - step);
    ctx.clip();
    for (let r = 0; r < rows; r += 1) {
        const text = SHELL[(count - rows + 1 + r) % SHELL.length];
        const last = r === rows - 1;
        const ty = y + step + pad * 0.6 + (r + 0.5) * step;
        if (text[0] === '$') {
            const typed = last ? text.slice(1, 1 + Math.floor(part * 1.5 * text.length)) : text.slice(1);
            ctx.fillStyle = '#ffc24d';
            ctx.fillText('>', x + pad, ty);
            ctx.fillStyle = '#f2fffb';
            ctx.fillText(typed, x + pad + letter * 2, ty);
            if (last) ctx.fillRect(x + pad + letter * (2.3 + typed.length), ty - size * 0.5, letter, size);
        } else if (text === '%') {
            const done = last ? clamp(part * 1.25, 0, 1) : 1;
            const cells = 16;
            ctx.fillStyle = '#1d4c58';
            for (let i = 0; i < cells; i += 1) {
                ctx.fillStyle = i < done * cells ? '#5ff0b4' : '#1d4c58';
                ctx.fillRect(x + pad + i * letter * 1.15, ty - size * 0.36, letter * 0.92, size * 0.72);
            }
            ctx.fillStyle = '#b9f7dd';
            ctx.fillText(`${Math.round(done * 100)}%`, x + pad + letter * (cells * 1.15 + 1), ty);
        } else {
            ctx.fillStyle = '#7fcfc4';
            ctx.fillText(text, x + pad, ty);
        }
    }
    ctx.restore();
    if (wide) {
        const px = x + paneW;
        ctx.fillStyle = 'rgba(95, 240, 180, 0.22)';
        ctx.fillRect(px, y + step * 1.5, 1, h - step * 2);
        ctx.fillStyle = '#a9e9ff';
        FLAKE.forEach((text, i) => ctx.fillText(text, px + pad + letter * 2.4, y + step * (2 + i * 0.86)));
        FACTS.forEach(([key, value], i) => {
            const ty = y + step * (8.7 + i * 0.96);
            ctx.fillStyle = '#ffc24d';
            ctx.fillText(key, px + pad, ty);
            ctx.fillStyle = '#d9f7f0';
            ctx.fillText(value, px + pad + letter * 7, ty);
        });
        ['#ff7d7d', '#ffc24d', '#5ff0b4', '#6ecdff', '#b084ff', '#ff9ecb'].forEach((color, i) => {
            ctx.fillStyle = color;
            ctx.fillRect(px + pad + i * letter * 2.3, y + step * 14.2, letter * 2, size * 0.7);
        });
    }
    poly(ctx, [[x + w * 0.62, y], [x + w * 0.8, y], [x + w * 0.5, y + h], [x + w * 0.32, y + h]], 'rgba(200, 255, 245, 0.035)');
    ctx.restore();
}

function drawDesk(ctx, left, frame) {
    // two blocks of ice hold up a thick plank
    for (const [x0, x1] of [[left + 5, left + 33], [-56, -31]]) {
        poly(ctx, [[x0 + 2, -35], [x1 - 1, -35], [x1 + 1, 0], [x0 - 2, 0]], shade(ctx, 0, -35, 0, 0, '#a8dcea', '#4f93b8', '#2b5f8c'));
        poly(ctx, [[x0 + 2, -35], [x0 + 11, -35], [x0 + 6, -14], [x0 - 1, -8]], 'rgba(235, 255, 255, 0.4)');
        poly(ctx, [[x1 - 9, -35], [x1 - 1, -35], [x1 + 1, 0], [x1 - 13, 0]], 'rgba(14, 40, 80, 0.3)');
        line(ctx, [[x0 + 13, -35], [x0 + 16, -20], [x0 + 12, -9], [x0 + 15, 0]], 'rgba(235, 255, 255, 0.4)', 0.5);
    }
    // the computer under the desk
    box(ctx, -93, -29, 26, 29, 2, '#16233f');
    box(ctx, -91, -27, 22, 25, 1.4, '#0c1730');
    for (const [fy, turn] of [[-20.5, 0.06], [-8.5, -0.05]]) {
        ell(ctx, -80, fy, 5.4, 5.4, 'rgba(95, 240, 180, 0.28)');
        ctx.strokeStyle = '#5ff0b4';
        ctx.lineWidth = 0.7;
        ctx.stroke();
        for (let i = 0; i < 5; i += 1) {
            const a = frame * turn + (i / 5) * TAU;
            line(ctx, [[-80, fy], [-80 + Math.cos(a) * 4.6, fy + Math.sin(a) * 4.6]], 'rgba(180, 255, 225, 0.55)', 1.1);
        }
    }
    box(ctx, left, -40, -23 - left, 5.4, 1.4, shade(ctx, 0, -40, 0, -34.6, '#d79a64', '#8d5337'));
    ctx.fillStyle = 'rgba(255, 226, 180, 0.55)';
    ctx.fillRect(left + 1, -40, -25 - left, 0.8);
    line(ctx, [[left + 6, -37], [-98, -36.6], [-70, -37.2], [-34, -36.8]], 'rgba(90, 46, 34, 0.5)', 0.5);
    // the monitor's stand and shell (its picture is drawn after, at real size)
    box(ctx, -96, -42, 30, 2.4, 1, '#22355a');
    box(ctx, -84, -52, 7, 11, 0.6, '#1a2a4a');
    box(ctx, left + 3, -109, -41 - left, 64, 3, shade(ctx, left, 0, -38, 0, '#31496f', '#4a6890'));
    box(ctx, left + 5, -107, -45 - left, 60, 1.8, '#08111f');
    ctx.save();
    ctx.translate(left + 132, -4);
    // a rubber duck listens to every bug from the top of the monitor
    blob(ctx, [[-122, -105.4], [-125.5, -110.6], [-119, -110], [-113.6, -112], [-111.4, -108], [-114, -105.2]], '#ffd045');
    ell(ctx, -113.6, -113.4, 3.6, 3.4, '#ffd95e');
    blob(ctx, [[-110.8, -114], [-107.4, -113], [-110.8, -111.8]], '#f5824a');
    ell(ctx, -112.6, -114.2, 0.6, 0.7, '#1a2038');
    ctx.restore();
    // a paper note on the right edge of the shell, and a mug that steams
    box(ctx, -45.5, -60, 8, 8, 0.5, '#ffd66e');
    line(ctx, [[-44, -57.6], [-39.6, -57.8]], '#a0672c', 0.6);
    line(ctx, [[-44, -55.4], [-41, -55.6]], '#a0672c', 0.6);
    ctx.save();
    ctx.translate(left + 132, 0);
    ctx.strokeStyle = '#ef6b7f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-113.4, -44.6, 2.4, 0, TAU);
    ctx.stroke();
    box(ctx, -123, -49, 9.6, 9, 1.4, shade(ctx, -123, 0, -113, 0, '#ff9aa0', '#d9506f'));
    ell(ctx, -118.2, -48.8, 4.3, 0.9, '#5b2c2c');
    for (let i = 0; i < 3; i += 1) {
        const rise = (frame * 0.006 + i / 3) % 1;
        ell(ctx, -118 + Math.sin(rise * 7 + i) * 1.8, -50 - rise * 15, 1.2 + rise * 2.4, 1.6 + rise * 2.8, `rgba(236, 250, 255, ${0.24 * Math.sin(rise * Math.PI)})`);
    }
    ctx.restore();
    // the keyboard
    poly(ctx, [[-52, -41], [-50, -43.4], [-27, -43.4], [-25, -41], [-25, -40], [-52, -40]], '#243a63');
    for (let i = 0; i < 9; i += 1) {
        const hot = Math.floor(frame / 14) % 9 === (i * 4) % 9;
        ctx.fillStyle = hot ? '#d6ffef' : 'rgba(95, 240, 180, 0.6)';
        ctx.fillRect(-49 + i * 2.5, -43, 1.9, 1.3);
    }
}

function drawNilo(ctx, frame) {
    const beat = Math.sin(frame * 0.085);
    const nod = beat * 0.022;
    const tapA = Math.sin(frame * 0.33) * 1.3;
    const tapB = Math.sin(frame * 0.33 + 2.2) * 1.3;
    const breathe = Math.sin(frame * 0.03) * 0.5;
    // the stool: a round of ice with a knitted cushion
    blob(ctx, [[-10, -21], [-12, -8], [-14, 0], [4, 1.4], [21, 0], [19, -8], [17, -21], [4, -22]], shade(ctx, -13, 0, 21, 0, '#a5dbe9', '#5b9dc0', '#2d5f8e'));
    line(ctx, [[-4, -20], [-6, -10], [-4, -1]], 'rgba(240, 255, 255, 0.6)', 1);
    blob(ctx, [[-13, -23], [-9, -26.6], [4, -27], [18, -26.6], [21, -23], [17, -19.6], [4, -18.8], [-10, -19.6]], '#7d5bd6');
    line(ctx, [[-11, -22.8], [-7, -21.4], [-3, -22.8], [1, -21.4], [5, -22.8], [9, -21.4], [13, -22.8], [18, -21.4]], '#c9b4ff', 0.8);
    // the far flipper reaches for the keys
    blob(ctx, [[-8, -61], [-14, -60], [-25, -51], [-37, -45.4 + tapB], [-36, -42.4 + tapB], [-24, -45], [-12, -50]], '#1f2a5e');
    // body, tail, and the pale front lit by the screen
    ctx.save();
    ctx.translate(0, breathe * 0.4);
    const feathers = shade(ctx, -20, 0, 22, 0, '#4d6fb8', '#38478f', '#262a66');
    blob(ctx, [[-10, -73], [-17, -59], [-21, -43], [-18, -29], [-6, -23], [11, -22.6], [17, -21], [25.5, -17], [20.6, -30], [18, -46], [12.5, -63], [7, -73]], feathers);
    blob(ctx, [[-10, -72], [-17, -58], [-20.6, -43], [-17, -29.5], [-8, -24.4], [1, -28], [4, -42], [0.6, -58], [-3, -70]],
        shade(ctx, -21, 0, 5, 0, '#dcfff0', '#f3f3ec', '#b9bfdd'));
    ctx.strokeStyle = 'rgba(255, 190, 110, 0.75)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12.4, -64);
    ctx.bezierCurveTo(16.6, -54, 18, -46, 20, -33);
    ctx.stroke();
    ctx.restore();
    // feet: the near one keeps the beat
    blob(ctx, [[-6, -25], [-14, -21], [-17, -15.5], [-26, -14.6], [-27, -11.4], [-14, -10.8], [-9, -15], [-3, -22]], '#c95f4c');
    ctx.save();
    ctx.translate(3, -22);
    ctx.rotate(Math.max(0, beat) * 0.16);
    blob(ctx, [[-3, -3], [-7, 2], [-9, 9], [-18, 11], [-20, 14.4], [-7, 15.4], [-1, 11], [3.4, 0]], '#f58a66');
    line(ctx, [[-17, 13], [-10.5, 12.4]], '#c95f4c', 0.7);
    ctx.restore();

    ctx.save();
    ctx.translate(-4, -72 + breathe);
    ctx.rotate(nod);
    ctx.translate(4, 72);
    // the head: a heart-shaped pale face, eyes on the screen, a small coral beak
    ell(ctx, -4.6, -84, 15.6, 14.4, shade(ctx, -20, 0, 11, 0, '#4d6fb8', '#35438a', '#262a66'));
    blob(ctx, [[-19.6, -81], [-18.6, -88.6], [-14, -91.4], [-10, -88.4], [-4.6, -91.4], [1.2, -87.4], [1, -79.6], [-5, -73], [-14, -73]],
        shade(ctx, -20, 0, 2, 0, '#e2fff4', '#fbf8ef', '#d3d3e8'));
    const blink = frame % 250 < 8;
    for (const [ex, rx, ry] of [[-15.4, 2.3, 3.3], [-5.2, 2.7, 3.6]]) {
        ell(ctx, ex, -83, rx, blink ? 0.4 : ry, '#141a3a');
        if (blink) continue;
        ell(ctx, ex - 0.5, -81.3, rx * 0.62, ry * 0.36, 'rgba(95, 240, 180, 0.85)');
        ell(ctx, ex - 0.7, -84.6, rx * 0.36, ry * 0.3, '#ffffff');
    }
    ell(ctx, -18, -77.6, 1.4, 1.3, 'rgba(255, 128, 128, 0.5)');
    ell(ctx, -2.6, -77.4, 2.5, 1.5, 'rgba(255, 128, 128, 0.5)');
    blob(ctx, [[-14.8, -78.6], [-12, -79.8], [-8.4, -78.4], [-11, -75.6], [-14, -76]], '#d9604a');
    blob(ctx, [[-16.6, -78.4], [-12, -81], [-7.8, -78.6], [-12, -77.4]], '#ff9466');
    // the hat, knitted in raspberry and cream
    blob(ctx, [[-20, -90], [-18, -99], [-10, -105.4], [1, -105.6], [9, -99], [11.4, -89], [-4, -93]], shade(ctx, -20, 0, 11, 0, '#ff7c93', '#e2486e', '#a92c5a'));
    const zig = [];
    for (let i = 0; i <= 11; i += 1) zig.push([-18.2 + i * 2.4, -97 - Math.sin((i / 11) * Math.PI) * 1.6 + (i % 2 ? 1.5 : -1.5)]);
    line(ctx, zig, '#ffeedd', 1.1);
    blob(ctx, [[-21, -88], [-20.4, -92.4], [-12, -95], [-4, -95.6], [5, -94.6], [11.8, -91.4], [12, -87], [4, -90], [-4, -91], [-13, -90.4]], '#ffe3d6');
    for (let i = 0; i < 11; i += 1) {
        const rx = -18 + i * 2.8;
        const lift = Math.sin((i + 0.6) / 11 * Math.PI) * 2.8;
        line(ctx, [[rx, -88.8 - lift], [rx, -91.4 - lift]], 'rgba(203, 110, 120, 0.5)', 0.6);
    }
    ell(ctx, -4, -108.4, 5, 4.8, '#ffe3d6');
    ell(ctx, -5.4, -109.6, 2.6, 2.4, '#fff8f0');
    // the headphones
    ctx.lineCap = 'round';
    for (const [color, w] of [['#17203f', 3], ['#5a6fa8', 0.9]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.ellipse(-4, -86, 13.4, 21, 0, -0.1, -Math.PI * 0.62, true);
        ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ell(ctx, 7.6, -83, 5.4, 7.6, '#17203f');
    ell(ctx, 8.8, -83, 4.4, 6.4, '#2b3a6b');
    ctx.strokeStyle = `rgba(${MINT}, ${0.8 + 0.2 * beat})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(8.8, -83, 2.9, 4.5, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
    // the scarf, its end stirring behind
    const sway = Math.sin(frame * 0.028) * 1.6;
    blob(ctx, [[6, -71], [13, -66], [19, -58 + sway], [25, -53 + sway], [21, -49 + sway], [13, -55], [5, -65]], '#d8902c');
    line(ctx, [[24.4, -52 + sway], [27.4, -50 + sway]], '#ffc75c', 1);
    line(ctx, [[22, -49.6 + sway], [24.6, -47.4 + sway]], '#ffc75c', 1);
    blob(ctx, [[-13, -73.6], [-3, -71.6], [8, -74], [11.4, -70], [7, -65.6], [-4, -64], [-14, -66.6], [-15.4, -70.6]], shade(ctx, -15, 0, 11, 0, '#ffdf86', '#f5b13f', '#cf8526'));
    line(ctx, [[-9, -71.4], [-9.6, -66.6]], 'rgba(150, 84, 24, 0.45)', 0.7);
    line(ctx, [[-3, -70.6], [-3.4, -65.4]], 'rgba(150, 84, 24, 0.45)', 0.7);
    line(ctx, [[3, -71], [3, -65.8]], 'rgba(150, 84, 24, 0.45)', 0.7);
    // the near flipper
    blob(ctx, [[9.6, -62], [4, -64.6], [-6, -57], [-19, -49], [-31, -45.6 + tapA], [-31, -42.2 + tapA], [-17, -42.6], [-1, -46.4], [9, -53]],
        shade(ctx, -31, 0, 10, 0, '#6f97d8', '#4a5fae', '#333c84'));
}

function drawLantern(ctx, lamp, frame) {
    const a = Math.sin(frame * 0.012) * 0.05;
    ctx.save();
    ctx.translate(lamp.x, lamp.hook);
    ctx.rotate(a);
    const drop = lamp.y - lamp.hook;
    const s = lamp.size;
    line(ctx, [[0, 0], [0, drop - s * 0.8]], '#0a1226', 2);
    glow(ctx, 0, drop, s * 4.8, AMBER, 0.38 + 0.02 * Math.sin(frame * 0.05));
    box(ctx, -s * 0.42, drop - s * 0.62, s * 0.84, s * 1.2, s * 0.2, '#ffcf7d');
    ell(ctx, 0, drop + s * 0.08, s * 0.2, s * 0.36, '#fffbe8');
    ctx.fillStyle = '#23304f';
    ctx.fillRect(-s * 0.46, drop - s * 0.6, s * 0.1, s * 1.2);
    ctx.fillRect(s * 0.36, drop - s * 0.6, s * 0.1, s * 1.2);
    poly(ctx, [[-s * 0.6, drop - s * 0.55], [-s * 0.22, drop - s * 0.95], [s * 0.22, drop - s * 0.95], [s * 0.6, drop - s * 0.55]], '#2c3c60');
    box(ctx, -s * 0.58, drop + s * 0.54, s * 1.16, s * 0.2, 2, '#2c3c60');
    ctx.restore();
}

export default {
    create({ width, height }) {
        const random = rng(1991);
        const portrait = height > width;
        const horizon = height * (portrait ? 0.55 : 0.655);
        const shore = height * (portrait ? 0.605 : 0.775);
        // one unit of Nilo's drawing: the whole desk is about 170 units wide
        const u = portrait ? Math.min(width / 172, height / 380) : Math.min(height / 312, width / 480);
        const nilo = { x: width - u * (portrait ? 32 : 46), y: height * (portrait ? 0.895 : 0.905) };
        const deskEdge = portrait ? -132 : -148;
        const lamp = { x: width - u * (portrait ? 22 : 24), hook: 0, y: nilo.y - u * (portrait ? 152 : 156), size: u * 12 };

        const crewUnit = u * (portrait ? 0.62 : 0.6);
        const rackW = portrait ? width * 0.15 : Math.min(width * 0.056, height * 0.095);
        const rackBase = height * (portrait ? 0.665 : 0.875);
        const gap = rackW * 1.24;
        const places = portrait
            ? [{ x: -rackW * 0.3, y: rackBase, w: rackW, h: height * 0.23 }, { x: rackW * 0.92, y: rackBase + 6, w: rackW, h: height * 0.165 }]
            : [
                { x: width * 0.012, y: rackBase - 6, w: rackW, h: height * 0.4 },
                { x: width * 0.012 + gap, y: rackBase, w: rackW, h: height * 0.33 },
                { x: width * 0.012 + gap * 2, y: rackBase + 8, w: rackW, h: height * 0.235 },
            ];
        const racks = makeRacks(random, places);
        const lastRack = racks[racks.length - 1];
        const cave = makeCave(random, { width, height, portrait, lamp, rackX: rackW * 2, rackY: rackBase - height * 0.2 });

        const stars = makeStars(random, width, height, { count: portrait ? 60 : 110, share: 0.6, maxSize: 1.4 });
        const curtains = makeCurtains(width, height, portrait);
        const farPeaks = makePeaks(random, width, horizon, height * (portrait ? 0.13 : 0.2), portrait ? 4 : 8);
        const nearPeaks = makePeaks(random, width, horizon + 2, height * 0.085, portrait ? 7 : 13);
        const snow = Array.from({ length: portrait ? 40 : 80 }, () => ({
            x: random() * width, y: random() * height, r: 0.7 + random() * 1.7, fall: 0.25 + random() * 0.5, sway: random() * TAU,
        }));
        const marks = Array.from({ length: portrait ? 8 : 16 }, () => ({ x: random() * width, y: lerp(horizon + 6, shore, random()), w: width * (0.03 + random() * 0.09) }));
        const drifts = [];
        for (let i = 0; i <= 12; i += 1) drifts.push([(i / 12) * width, shore + Math.sin(i * 1.3 + 0.8) * height * 0.008 + Math.abs(i / 6 - 1) ** 2 * -height * 0.018]);
        const dents = Array.from({ length: portrait ? 10 : 22 }, () => [random() * width, lerp(shore + height * 0.04, height, random()), 20 + random() * 70, 2.4]);

        const viewX = Math.floor(width * (portrait ? 0.02 : 0.1));
        const deskLeft = nilo.x + u * deskEdge;
        const cables = [MINT, SKY_BLUE, VIOLET].map((color, i) => ({
            color,
            phase: i * 0.21,
            path: portrait
                ? [
                    [rackW * (0.4 + i * 0.4), rackBase + 4], [rackW * (0.2 + i * 0.5), height * (0.84 + i * 0.03)],
                    [width * 0.2, height * (0.93 + i * 0.012)], [nilo.x - u * 80, nilo.y - 3 + i * 3],
                ]
                : [
                    [places[i].x + rackW * 0.6, rackBase + 2], [width * (0.12 + i * 0.07), height * (0.955 - i * 0.012)],
                    [width * (0.42 + i * 0.05), height * (0.985 - i * 0.03)], [nilo.x - u * 80, nilo.y - 3 + i * 3],
                ],
        }));
        const walkers = [
            { coat: ['#40588f', '#5470ad'], knit: ['#ff8a5c', '#ffd9b8'], gear: 'hat', holding: MINT, pace: 1180, shift: portrait ? 0.86 : 0.02 },
            { coat: ['#5a4f94', '#7467b4'], knit: ['#4fc9c0', '#d6fff4'], gear: 'muffs', holding: AMBER, pace: 1180, shift: 0.56 },
        ].slice(0, portrait ? 1 : 2);
        const walkFrom = portrait ? width * 0.1 : lastRack.x + rackW * 3.4;
        const walkTo = portrait ? width * 0.62 : deskLeft - u * 34;
        const walkY = height * (portrait ? 0.965 : 0.862);
        const solder = portrait ? null : { x: lastRack.x + rackW * 2.45, y: height * 0.915, unit: crewUnit * 1.06 };
        const napper = {
            x: lastRack.x + rackW * 0.55, y: lastRack.y - lastRack.h - rackW * 0.08, unit: crewUnit * 0.86, coat: ['#476a98', '#6388b6'],
            knit: ['#ef6b8e', '#ffe0ea'], gear: 'hat', asleep: true, sit: true,
        };
        const fisher = {
            x: width * (portrait ? 0.74 : 0.335), y: shore - height * 0.022, unit: crewUnit * 0.72, coat: ['#3d5488', '#5a74ae'],
            knit: ['#ffc24d', '#fff0cc'], gear: 'rod', facing: 1,
        };
        const pile = [[0, 0, 15, MINT], [17, 1, 13, AMBER], [7, -15, 12, VIOLET]];

        // the carriers: over with a parcel, back with empty flippers
        const drawCarriers = (ctx, frame) => {
            for (const w of walkers) {
                const t = (frame / w.pace + w.shift) % 1;
                const out = t < 0.5;
                const along01 = out ? t * 2 : 2 - t * 2;
                drawMate(ctx, {
                    ...w, x: lerp(walkFrom, walkTo, along01), y: walkY, unit: crewUnit, facing: out ? 1 : -1, holding: out ? w.holding : null, step: frame * 0.13 + w.shift * 9 + 0.01,
                }, frame);
            }
        };

        return {
            draw(ctx, frame) {
                ctx.globalAlpha = 1;
                // the view, only as wide as the cave's opening
                ctx.save();
                ctx.beginPath();
                ctx.rect(viewX, 0, width - viewX * 2, height);
                ctx.clip();
                skyGradient(ctx, width, Math.ceil(horizon), [[0, '#050a22'], [0.53, '#0b1d42'], [0.9, '#17496a'], [1, '#2b7d86']]);
                drawStars(ctx, stars, frame, '232, 244, 255', 0.9);
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const c of curtains) drawCurtain(ctx, c, frame);
                ctx.restore();
                drawPeaks(ctx, farPeaks, '#173a5e', '#3f7f98', 'rgba(190, 240, 236, 0.5)');
                drawPeaks(ctx, nearPeaks, '#0e2747', '#295a78', 'rgba(170, 226, 230, 0.42)');

                // the frozen lake, with the aurora upside down in it
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, Math.round(horizon), width, Math.ceil(shore + 40 - horizon));
                ctx.clip();
                ctx.fillStyle = shade(ctx, 0, horizon, 0, shore + 20, '#2a7480', '#154062', '#0f2c4e');
                ctx.fillRect(0, Math.round(horizon), width, Math.ceil(shore + 40 - horizon));
                ctx.globalCompositeOperation = 'lighter';
                ctx.translate(0, horizon);
                ctx.scale(1, -0.42);
                ctx.translate(0, -height * (portrait ? 0.47 : 0.52));
                drawCurtain(ctx, curtains[1], frame, 4);
                ctx.restore();
                for (const m of marks) {
                    ctx.fillStyle = 'rgba(205, 255, 240, 0.17)';
                    ctx.fillRect(m.x + Math.sin(frame * 0.006 + m.y) * 3, m.y, m.w * (0.5 + (m.y - horizon) / (shore - horizon)), 1.1);
                }
                const flakes = snow.map((s) => [
                    wrap(s.x + Math.sin(frame * 0.012 + s.sway) * 14 - frame * 0.12, width, 10), wrap(s.y + frame * s.fall, height, 10), s.r, s.r,
                ]);
                ells(ctx, flakes, 'rgba(235, 250, 255, 0.6)');
                // the slider crosses the lake; at frame 420 it is in full view
                const slideX = wrap(width * (portrait ? 0.45 : 0.52) + (frame - 420) * (portrait ? 1.1 : 2.1), width, width * 0.35);
                drawSlider(ctx, slideX, lerp(horizon, shore, portrait ? 0.3 : 0.42), crewUnit * 0.72, frame);

                ctx.restore();
                drawCave(ctx, cave, frame);

                // the snowy floor of the den, and the pools of light on it
                ctx.fillStyle = shade(ctx, 0, shore - 20, 0, height, '#8fd0d8', '#4486a8', '#1c4470', '#0c1f42');
                ctx.beginPath();
                ctx.moveTo(0, height);
                ctx.lineTo(0, drifts[0][1]);
                for (let i = 1; i < drifts.length; i += 1) {
                    const [a, b] = [drifts[i - 1], drifts[i]];
                    ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
                }
                ctx.lineTo(width, drifts[12][1]);
                ctx.lineTo(width, height);
                ctx.fill();
                ells(ctx, dents, 'rgba(190, 240, 250, 0.09)');
                ctx.save();
                ctx.translate(nilo.x, nilo.y);
                ctx.scale(1, 0.24);
                glow(ctx, 0, 0, u * 105, AMBER, 0.62);
                glow(ctx, -u * 95, 0, u * 72, MINT, 0.42);
                ctx.restore();

                // the fisher at the shore, a parcel on the line
                const lift = 0.5 + 0.5 * Math.sin(frame * 0.015);
                const fu = fisher.unit;
                const [rodX, rodY] = [fisher.x + fu * 47, fisher.y - fu * 36];
                ell(ctx, rodX, fisher.y - fu * 2, fu * 13, fu * 3.6, '#06182f');
                ell(ctx, rodX, fisher.y - fu * 1.4, fu * 11, fu * 2.6, '#0f4a5c');
                drawMate(ctx, fisher, frame);
                line(ctx, [[fisher.x + fu * 14, fisher.y - fu * 15], [fisher.x + fu * 34, fisher.y - fu * 32], [rodX, rodY]], '#d99a5c', 1.6);
                line(ctx, [[rodX, rodY], [rodX, fisher.y - fu * (6 + lift * 12)]], 'rgba(235, 250, 255, 0.7)', 0.8);
                drawParcel(ctx, rodX, fisher.y - fu * (lift * 10 - 2), fu * 9, SKY_BLUE, frame);

                for (const rack of racks) drawRack(ctx, rack, frame);
                drawMate(ctx, napper, frame);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                for (let i = 0; i < 3; i += 1) {
                    const rise = (frame * 0.0035 + i / 3) % 1;
                    ctx.font = `${crewUnit * (6 + rise * 8)}px ${MONO}`;
                    ctx.fillStyle = `rgba(225, 248, 255, ${0.8 * Math.sin(rise * Math.PI)})`;
                    ctx.fillText('z', napper.x + crewUnit * (18 + rise * 18 + Math.sin(rise * 6) * 3), napper.y - crewUnit * (40 + rise * 38));
                }
                for (const cable of cables) drawCable(ctx, cable, frame);

                if (!portrait) drawCarriers(ctx, frame);
                if (solder) {
                    const su = solder.unit;
                    const bx = solder.x - su * 31;
                    box(ctx, bx - su * 11, solder.y - su * 7.5, su * 22, su * 8, 2, '#8d5a3c');
                    ctx.fillStyle = 'rgba(50, 26, 24, 0.4)';
                    ctx.fillRect(bx - su * 11, solder.y - su * 3.6, su * 22, 1.4);
                    box(ctx, bx - su * 9, solder.y - su * 9, su * 18, su * 1.8, 1, '#2f9a76');
                    drawMate(ctx, { ...solder, facing: -1, coat: ['#4b5c86', '#6b7ea8'], knit: ['#b48cff', '#e8dcff'], gear: 'goggles' }, frame);
                    // sparks: a short shower, then a rest
                    const beat = (frame + 20) % 170;
                    const heat = clamp(beat / 20, 0, 1) * clamp((120 - beat) / 30, 0, 1);
                    glow(ctx, bx + su, solder.y - su * 9, su * 26, '255, 214, 140', 0.15 + heat * 0.65);
                    for (let i = 0; heat > 0 && i < 22; i += 1) {
                        const age = ((frame + i * 11) % 34) / 34;
                        const side = Math.sin(i * 12.9) * 17;
                        const sy = -9 - Math.abs(Math.cos(i * 7.7)) * 34 * age + 40 * age * age;
                        const dot = su * 1.15 * (1.2 - age);
                        ell(ctx, bx + su * (1 + side * age), solder.y + su * Math.min(sy, 0), dot, dot, `rgba(255, ${Math.round(236 - age * 90)}, 150, ${heat * (1 - age)})`);
                    }
                }
                if (!portrait) for (const [dx, dy, size, color] of pile) drawParcel(ctx, deskLeft + u * (dx * 0.85 - 24), nilo.y + u * (dy * 0.85 - 3), u * size * 0.85, color, frame);

                // the desk and Nilo
                drawLantern(ctx, lamp, frame);
                ell(ctx, nilo.x - u * 8, nilo.y + u, u * 50, u * 6.5, '#7a2f57');
                ell(ctx, nilo.x - u * 8, nilo.y + u * 0.6, u * 45, u * 5.2, '#d4587a');
                ell(ctx, nilo.x - u * 8, nilo.y + u * 0.4, u * 36, u * 3.8, '#f2a35e');
                ell(ctx, nilo.x - u * 8, nilo.y + u * 0.3, u * 30, u * 3, '#b8406c');
                glow(ctx, nilo.x - u * 83, nilo.y - u * 75, u * 58, MINT, 0.36);
                ctx.save();
                ctx.translate(nilo.x, nilo.y);
                ctx.scale(u, u);
                drawDesk(ctx, deskEdge, frame);
                ctx.restore();
                drawTerminal(ctx, nilo.x + u * (deskEdge + 6), nilo.y - u * 106, u * (-47 - deskEdge), u * 58, u, frame);
                ctx.save();
                ctx.translate(nilo.x, nilo.y);
                ctx.scale(u, u);
                drawNilo(ctx, frame);
                ctx.restore();
                if (portrait) drawCarriers(ctx, frame);
            },
        };
    },
};
