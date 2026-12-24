/**
 * The cats skin: a cat cafe in an attic at golden evening. A huge round window looks over soft rooftops and a pink
 * sky; fairy lights hang from the beams, plants trail from the shelves and a mug steams on the table. Nine cats of
 * our own live here: a fluffy cream one kneading a blanket, a round gray loaf with a tiny kitten asleep on its back,
 * a calico batting a yarn star, a black kitten popping out of a teacup, a ginger one asleep belly up, a long-haired
 * tabby on a shelf with its plume of a tail swaying, a blue-eyed one in a cardboard box, and one on the window sill
 * watching the sun go down. They blink slowly, flick their ears and breathe.
 */

import { rng, TAU, lerp, clamp, glow, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 52,
    label: 'cats',
    wallpaper: 'the attic cat cafe',
    font: 'nunito',
    palette: { bg: '#3B2140', bg2: '#A8587A', surface: '#331C38', text: '#FFF3E6', accent: '#FFB86B', accent2: '#8FE0C8' },
};

// Every coat and cloth is three shades: itself, its shadow and its light.
const tone = (base, dark, light) => ({ base, dark, light });

const CREAM = tone('#FBE6C8', '#DDB48C', '#FFF8EA');
const GRAY = tone('#93A0BC', '#66728F', '#BCC8DE');
const WHITE = tone('#FFF8F1', '#DCC7CD', '#FFFFFF');
const BLACK = tone('#41374F', '#261E33', '#685B7E');
const GINGER = tone('#F5A65B', '#CB7336', '#FFCE92');
const TABBY = tone('#B07D55', '#754A31', '#DAAE82');
const MILK = tone('#F6E8D6', '#CFB3A0', '#FFFAF0');
const COCOA = tone('#7A564D', '#523630', '#9C7568');

const WOOD = tone('#A5654F', '#6E3D42', '#D8936A');
const TEAL = tone('#4FA79E', '#2F7478', '#8AD6C6');
const ROSE = tone('#E07A8F', '#A94D6C', '#FFB0B4');
const MUSTARD = tone('#EDB04F', '#B9782F', '#FFD98C');
const LEAF = tone('#5E9E6B', '#366B55', '#97CB82');

const PINK = '#F59AA5';
const INK = '#38202F';

const ell = (ctx, x, y, rx, ry, fill, turn = 0) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
    ctx.fill();
};

const stroke = (ctx, points, color, width) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    if (points.length === 3) ctx.quadraticCurveTo(points[1][0], points[1][1], points[2][0], points[2][1]);
    else if (points.length === 4) ctx.bezierCurveTo(...points[1], ...points[2], ...points[3]);
    else ctx.lineTo(points[1][0], points[1][1]);
    ctx.stroke();
};

const poly = (ctx, points, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
};

const box = (ctx, x, y, w, h, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
};

// A soft closed outline: every point pulls the line toward itself and all the corners are round.
const softPath = (ctx, points) => {
    const last = points[points.length - 1];
    ctx.beginPath();
    ctx.moveTo((last[0] + points[0][0]) / 2, (last[1] + points[0][1]) / 2);
    points.forEach(([x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length];
        ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
    });
    ctx.closePath();
};

const soft = (ctx, points, fill) => {
    ctx.fillStyle = fill;
    softPath(ctx, points);
    ctx.fill();
};

const down = (ctx, y1, y2, ...colors) => {
    const g = ctx.createLinearGradient(0, y1, 0, y2);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
};

/** An oval with a soft fur edge: `n` tufts up to `len` long, calm on the crown and fuller toward the bottom. */
function furPath(ctx, x, y, rx, ry, n, len) {
    const steps = Math.round(n / 2);
    const at = (a, r) => [x + Math.cos(a) * (rx + r), y + Math.sin(a) * (ry + r)];
    ctx.beginPath();
    ctx.moveTo(...at(-TAU / 4, 0));
    // both halves run from the crown to the bottom, so the fur always falls the right way
    for (const side of [1, -1]) {
        for (let i = 0; i < steps; i += 1) {
            const k = side === 1 ? i : steps - 1 - i;
            const a = -TAU / 4 + side * (k / steps) * (TAU / 2);
            const b = -TAU / 4 + side * ((k + 1) / steps) * (TAU / 2);
            const long = len * (0.3 + 0.7 * Math.sin(Math.min(1, ((k + 1) / steps) * 1.5) * (TAU / 4))) * (0.8 + 0.25 * Math.sin(k * 5.1 + side));
            const tip = at(lerp(a, b, 1.04), long);
            if (side === 1) {
                ctx.quadraticCurveTo(...at(lerp(a, b, 0.55), long * 0.75), ...tip);
                ctx.quadraticCurveTo(...at(lerp(a, b, 0.96), long * 0.35), ...at(b, 0));
            } else {
                ctx.quadraticCurveTo(...at(lerp(a, b, 0.96), long * 0.35), ...tip);
                ctx.quadraticCurveTo(...at(lerp(a, b, 0.55), long * 0.75), ...at(a, 0));
            }
        }
    }
    ctx.closePath();
}

const fur = (ctx, x, y, rx, ry, n, len, fill) => {
    ctx.fillStyle = fill;
    furPath(ctx, x, y, rx, ry, n, len);
    ctx.fill();
};

/** A bushy tail along `at(u)`, as wide as `wide(u)`, with tufts down both sides. */
function plume(ctx, at, wide, fill, len = 5) {
    const n = 11;
    const spine = Array.from({ length: n + 1 }, (_, i) => {
        const [x, y] = at(i / n);
        const [ax, ay] = at(Math.min(1, i / n + 0.03));
        const [bx, by] = at(Math.max(0, i / n - 0.03));
        const d = Math.hypot(ax - bx, ay - by) || 1;
        return { x, y, tx: (ax - bx) / d, ty: (ay - by) / d, w: wide(i / n) };
    });
    const side = (p, s, out, along) => [p.x - p.ty * s * (p.w + out) + p.tx * along, p.y + p.tx * s * (p.w + out) + p.ty * along];
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(...side(spine[0], 1, 0, 0));
    for (let i = 1; i <= n; i += 1) {
        ctx.quadraticCurveTo(...side(spine[i - 1], 1, len, len), ...side(spine[i], 1, len, len));
        ctx.lineTo(...side(spine[i], 1, 0, 0));
    }
    const tip = spine[n];
    ctx.quadraticCurveTo(...side(tip, 1, 0, tip.w * 1.3), tip.x + tip.tx * tip.w * 1.8, tip.y + tip.ty * tip.w * 1.8);
    ctx.quadraticCurveTo(...side(tip, -1, 0, tip.w * 1.3), ...side(tip, -1, 0, 0));
    for (let i = n; i >= 1; i -= 1) {
        ctx.lineTo(...side(spine[i], -1, len, len));
        ctx.quadraticCurveTo(...side(spine[i - 1], -1, len, len), ...side(spine[i - 1], -1, 0, 0));
    }
    ctx.closePath();
    ctx.fill();
}

const bezier = (p) => (u) => {
    const v = 1 - u;
    const k = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
    return [0, 1].map((i) => p.reduce((sum, q, j) => sum + q[i] * k[j], 0));
};

/* The parts every cat is made of. */

/** 1 = eyes open, 0 = shut: a slow blink, then a long look. */
const blink = (frame, seed) => {
    const beat = (frame + seed * 97) % 380;
    if (beat < 26) return 1 - beat / 26;
    if (beat < 40) return 0;
    return clamp((beat - 40) / 30, 0, 1);
};

/** An ear flick: two quick little turns, then nothing for a while. */
const flick = (frame, seed) => {
    const beat = (frame + seed * 131) % 430;
    return beat < 44 ? Math.sin((beat / 44) * TAU) * Math.sin((beat / 44) * Math.PI) * 0.22 : 0;
};

/** A paw seen from the front, resting on something, with two little lines for the toes. */
function paw(ctx, t, x, y, r = 13, turn = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ell(ctx, 0, 0.8, r, r * 0.74, t.dark);
    ell(ctx, 0, -0.6, r * 0.95, r * 0.7, t.base);
    ell(ctx, -r * 0.1, -r * 0.28, r * 0.58, r * 0.28, t.light);
    ctx.strokeStyle = t.dark;
    ctx.lineWidth = r * 0.12;
    ctx.beginPath();
    for (const m of [-1, 1]) {
        ctx.moveTo(m * r * 0.3, r * 0.08);
        ctx.quadraticCurveTo(m * r * 0.36, r * 0.34, m * r * 0.3, r * 0.56);
    }
    ctx.stroke();
    ctx.restore();
}

/** The underside of a paw, toes up: one big soft pad and four toe beans. */
function beans(ctx, t, x, y, r = 14, turn = 0, pad = PINK) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(r / 14, r / 14);
    for (const [fill, dy, grow] of [[t.dark, 1, 0], [t.base, 0, -0.8]]) {
        ell(ctx, 0, 2 + dy, 14 + grow, 13 + grow, fill);
        for (const [bx, by] of [[-9.5, -6], [-3.6, -10.5], [3.6, -10.5], [9.5, -6]]) ell(ctx, bx, by + dy, 5.2 + grow, 6 + grow, fill);
    }
    soft(ctx, [[-8, 9], [-6.4, 1], [0, -3.4], [6.4, 1], [8, 9], [0, 7.4]], pad);
    for (const [bx, by, a] of [[-9.4, -5, -0.4], [-3.7, -9.8, -0.1], [3.7, -9.8, 0.1], [9.4, -5, 0.4]]) ell(ctx, bx, by, 2.5, 3.4, pad, a);
    ell(ctx, -1.8, 1.6, 2, 1.1, 'rgba(255, 255, 255, 0.55)', -0.4);
    ctx.restore();
}

const limb = (ctx, t, a, b, c, w) => {
    stroke(ctx, [a, b, c], t.dark, w);
    stroke(ctx, [[a[0] - 0.6, a[1] - 0.8], [b[0] - 0.6, b[1] - 0.8], [c[0] - 0.6, c[1] - 0.8]], t.base, w - 2.4);
};

function ear(ctx, cat, side, turn, back) {
    const t = cat.ears?.[side < 0 ? 0 : 1] ?? cat.coat;
    const h = cat.earLong ?? 1;
    ctx.save();
    ctx.scale(side, 1);
    ctx.translate(26, -24);
    ctx.rotate(turn * side + 0.06);
    const outline = (k, dy) => {
        ctx.beginPath();
        ctx.moveTo(-17 * k, 6 + dy);
        ctx.bezierCurveTo(-13 * k, -10 * h * k + dy, -3 * k, -26 * h * k + dy, 5 * k, -33 * h * k + dy);
        ctx.quadraticCurveTo(10 * k, -36 * h * k + dy, 12 * k, -29 * h * k + dy);
        ctx.bezierCurveTo(17 * k, -14 * h * k + dy, 19 * k, 0 + dy, 17 * k, 14 + dy);
        ctx.closePath();
        ctx.fill();
    };
    if (cat.earTuft) {
        ctx.fillStyle = t.dark;
        ctx.beginPath();
        ctx.moveTo(1, -28 * h);
        ctx.quadraticCurveTo(9, -40 * h, 14, -48 * h);
        ctx.quadraticCurveTo(15, -36 * h, 13, -26 * h);
        ctx.fill();
    }
    ctx.fillStyle = t.dark;
    outline(1, 0);
    ctx.fillStyle = t.base;
    outline(0.93, 0.6);
    if (!back) {
        ctx.fillStyle = cat.inner ?? '#F2A3A6';
        ctx.translate(1.6, 3);
        outline(0.62, 1);
        // wisps of light fur growing out of the ear
        ctx.fillStyle = cat.wisp ?? cat.coat.light;
        ctx.beginPath();
        ctx.moveTo(-12, 6);
        ctx.quadraticCurveTo(-7, -4, -1, -13 * h);
        ctx.quadraticCurveTo(-1, -5, 1, -3);
        ctx.quadraticCurveTo(3, -7, 6, -9 * h);
        ctx.quadraticCurveTo(6, 0, 5, 10);
        ctx.fill();
    }
    ctx.restore();
}

function headPath(ctx, cat) {
    if (cat.fluff) {
        furPath(ctx, 0, -1, 45.5, 35, 18, cat.fluff);
        return;
    }
    ctx.beginPath();
    ctx.moveTo(0, -36);
    ctx.bezierCurveTo(26, -37, 45, -22, 46.5, 2);
    ctx.bezierCurveTo(47.5, 24, 24, 34, 0, 34);
    ctx.bezierCurveTo(-24, 34, -47.5, 24, -46.5, 2);
    ctx.bezierCurveTo(-45, -22, -26, -37, 0, -36);
    ctx.closePath();
}

function eye(ctx, cat, x, open, look, frame) {
    const line = cat.line ?? INK;
    if (open < 0.16) {
        stroke(ctx, [[x - 9, 4], [x, 11.4], [x + 9, 4]], line, 2.5);
        return;
    }
    ctx.save();
    ctx.translate(x, 4);
    ctx.scale(1, open);
    ell(ctx, 0, 0, 11, 12, cat.rim ?? INK);
    ell(ctx, 0, 0.5, 9.7, 10.7, down(ctx, -10, 11, cat.iris[0], cat.iris[1]));
    const [gx, gy] = [look[0] * 1.8, look[1] * 1.8];
    ell(ctx, gx, gy, 6.9, 8.4, '#1D1020');
    ell(ctx, gx, gy + 4.6, 4.4, 2.6, cat.shine ?? 'rgba(255, 200, 170, 0.35)');
    const wet = Math.sin(frame * 0.05 + x) * 0.25;
    ell(ctx, gx * 0.6 - 3, -4 + gy * 0.4, 3.5 + wet, 3.9 + wet, '#FFFFFF');
    ell(ctx, gx * 0.6 + 3.7, 4.2 + gy * 0.4, 1.8, 1.8, 'rgba(255, 255, 255, 0.92)');
    ctx.restore();
}

/**
 * A head around its own middle: 93 wide and 70 tall before the ears. `open` is how open the eyes are (left out, the
 * cat blinks by itself), `look` where the pupils go, `mouth` is 'smile', 'open' or 'sleep'.
 */
function drawHead(ctx, cat, frame, { x, y, k = 1, tilt = 0, open = null, look = [0, 0], mouth = 'smile' }) {
    const { coat, seed = 0 } = cat;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(k, k);
    ear(ctx, cat, -1, flick(frame, seed), false);
    ear(ctx, cat, 1, flick(frame, seed + 1.7), false);
    // a warm edge of window light, then the coat over it
    ctx.fillStyle = coat.dark;
    ctx.save();
    ctx.translate(0, 1.8);
    headPath(ctx, cat);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = down(ctx, -36, 36, coat.light, coat.base, coat.base);
    headPath(ctx, cat);
    ctx.fill();
    if (cat.mark) {
        ctx.save();
        headPath(ctx, cat);
        ctx.clip();
        cat.mark(ctx);
        ctx.restore();
    }
    if (cat.muzzle) {
        ell(ctx, -8, 19, 12, 9.4, cat.muzzle);
        ell(ctx, 8, 19, 12, 9.4, cat.muzzle);
        ell(ctx, 0, 25, 9, 7, cat.muzzle);
    }
    for (const m of [-1, 1]) ell(ctx, m * 32, 16.5, 7.6, 4.8, cat.blush ?? 'rgba(245, 120, 130, 0.38)');
    const wide = open ?? blink(frame, seed);
    for (const m of [-1, 1]) eye(ctx, cat, m * 19.5, wide, look, frame);
    const line = cat.line ?? INK;
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.9;
    if (mouth === 'open') {
        ell(ctx, 0, 22.6, 4.6, 5, '#8C3547');
        ell(ctx, 0, 25, 3.2, 2.5, '#FF9DA6');
    }
    ctx.beginPath();
    ctx.moveTo(-8, 17.6);
    ctx.quadraticCurveTo(-5, 22.6, 0, 18.4);
    ctx.quadraticCurveTo(5, 22.6, 8, 17.6);
    ctx.moveTo(0, 15);
    ctx.lineTo(0, 18.4);
    ctx.stroke();
    soft(ctx, [[-5.6, 11], [5.6, 11], [3.4, 15.4], [0, 17.4], [-3.4, 15.4]], cat.nose ?? '#EE7F8E');
    ell(ctx, -1.2, 12.6, 1.4, 0.7, 'rgba(255, 255, 255, 0.7)');
    ctx.strokeStyle = cat.whisker ?? 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (const m of [-1, 1]) {
        for (const [y1, y2] of [[15, 11], [19, 20], [22.5, 28]]) {
            ctx.moveTo(m * 27, y1);
            ctx.quadraticCurveTo(m * 42, y1 - 2, m * 58, y2);
        }
    }
    ctx.stroke();
    ctx.restore();
}

/* The coats: what each cat is, and the markings painted inside the head. */

const stripes = (color) => (ctx) => {
    for (const [x, long] of [[-9, 13], [0, 17], [9, 13]]) stroke(ctx, [[x * 1.25, -40], [x, -34 + long * 0.4], [x * 0.75, -36 + long]], color, 4.4);
    for (const m of [-1, 1]) {
        stroke(ctx, [[m * 50, -2], [m * 42, 0], [m * 35, 4]], color, 3.8);
        stroke(ctx, [[m * 50, 9], [m * 43, 11], [m * 39, 13]], color, 3.6);
    }
};

const SOFIE = { // the cream kneader
    coat: CREAM, fluff: 6, iris: ['#B96A2C', '#FFC765'], muzzle: '#FFFBF2', seed: 1.3, whisker: 'rgba(255, 255, 255, 0.95)',
};
const PEBBLE = { // the gray loaf
    coat: GRAY, iris: ['#C9782B', '#FFD873'], nose: '#6F6480', seed: 2.2, inner: '#D9A3B4', muzzle: '#B4C0D8', line: '#2C2A40',
};
const CRUMB = { // the kitten asleep on the loaf
    coat: WHITE, iris: ['#4E9BC9', '#A6E3F2'], seed: 3.1,
    ears: [TABBY, WHITE],
    mark: (ctx) => ell(ctx, -30, -24, 27, 25, '#C08C5F', 0.3),
};
const MAPLE = { // the calico
    coat: WHITE, iris: ['#5F9440', '#CFE77C'], seed: 0.6, ears: [GINGER, BLACK],
    mark: (ctx) => {
        soft(ctx, [[-54, -44], [-10, -46], [-7, -24], [-12, -6], [-30, 0], [-34, 14], [-54, 14]], GINGER.base);
        soft(ctx, [[54, -44], [8, -46], [8, -28], [18, -14], [36, -10], [40, 2], [56, 0]], BLACK.base);
    },
};
const INKY = { // the black kitten in the cup
    coat: BLACK, iris: ['#D99A1E', '#FFF08A'], seed: 0.9, inner: '#C97F92', line: '#C9BBDB', rim: '#1A1322', nose: '#D98196', wisp: '#7D6F95',
    whisker: 'rgba(255, 255, 255, 0.6)', blush: 'rgba(255, 130, 150, 0.26)', earLong: 1.05,
};
const APRICOT = { // the ginger sleeper
    coat: GINGER, iris: ['#7A9A3C', '#D6E58A'], muzzle: '#FFF3E2', seed: 4, mark: (ctx) => {
        soft(ctx, [[-5, -42], [5, -42], [6, -10], [20, 12], [30, 40], [-30, 40], [-20, 12], [-6, -10]], '#FFF3E2');
        for (const m of [-1, 1]) {
            stroke(ctx, [[m * 19, -38], [m * 17, -28], [m * 15, -20]], GINGER.dark, 4);
            stroke(ctx, [[m * 50, 0], [m * 42, 2], [m * 36, 6]], GINGER.dark, 3.8);
        }
    },
};
const BRAMBLE = { // the long-haired tabby
    coat: TABBY, fluff: 9, earTuft: true, earLong: 1.12, iris: ['#3F8F63', '#BDEB8E'], muzzle: '#FBE9D2', seed: 3.4, mark: stripes(TABBY.dark),
    wisp: '#F4DDBF',
};
const BISCUIT = { // the blue-eyed one in the box
    coat: tone('#EBD3BC', '#BF9C88', '#F0DECB'), ears: [COCOA, COCOA], inner: '#C98F8F', iris: ['#2F7CC4', '#A4E4FF'], seed: 1.9, nose: '#4A2E2E', shine: 'rgba(170, 225, 255, 0.4)', wisp: '#EAD6C2',
    whisker: 'rgba(255, 255, 255, 0.9)', blush: 'rgba(245, 130, 130, 0.3)',
    mark: (ctx) => {
        // the dark face melts into the cream coat
        const g = ctx.createRadialGradient(0, 12, 8, 0, 8, 46);
        [[0, '#7E594F'], [0.55, '#8E685B'], [0.85, 'rgba(178, 140, 120, 0.7)'], [1, 'rgba(210, 176, 152, 0.3)']].forEach((c) => g.addColorStop(...c));
        ctx.fillStyle = g;
        ctx.fillRect(-50, -40, 100, 80);
    },
};
const DOMINO = { coat: WHITE, ears: [BLACK, BLACK], seed: 2.7 }; // the one on the sill, seen from behind

/** A sitting body from the front, from the neck at -84 down to the ground, with its two front legs. */
const SITTING = [[-14, -92], [14, -92], [30, -72], [42, -34], [48, -6], [34, 3], [-34, 3], [-48, -6], [-42, -34], [-30, -72]];

/* The nine cats. Each is drawn around the spot it sits on: x to the right, y up is negative. */

function drawKneader(ctx, frame) {
    const beat = Math.sin(frame * 0.055);
    const sway = Math.sin(frame * 0.022) * 12;
    // a crumpled quilt, all soft lumps
    ell(ctx, 2, 5, 128, 15, 'rgba(50, 18, 40, 0.3)');
    const quilt = [[-122, 8], [-134, -10], [-112, -30], [-84, -22], [-62, -38], [-30, -30], [20, -40], [62, -30], [88, -40], [112, -24], [136, -12], [126, 9], [70, 13], [0, 11], [-70, 13]];
    soft(ctx, quilt, TEAL.dark);
    soft(ctx, quilt.map(([x, y]) => [x * 0.98, y * 0.96 - 3]), down(ctx, -36, 10, TEAL.light, TEAL.base, TEAL.base));
    plume(ctx, bezier([[44, -34], [98, -34], [104 + sway * 0.4, -84], [80 + sway, -124]]), (u) => 9 + Math.sin(u * 2.6) * 10, CREAM.dark, 6);
    plume(ctx, bezier([[42, -36], [95, -37], [101 + sway * 0.4, -86], [78 + sway, -124]]), (u) => 7.4 + Math.sin(u * 2.6) * 9.4, CREAM.base, 5);
    fur(ctx, 14, -47, 58, 44, 20, 7, CREAM.dark);
    fur(ctx, 13, -49, 56, 43, 20, 6, CREAM.base);
    // its folds and little stitched hearts
    for (const [x1, y1, x2, y2] of [[-108, -16, -78, -4], [-70, -26, -52, 0], [62, -20, 84, -2], [92, -28, 112, -8]]) {
        stroke(ctx, [[x1, y1], [x1 + 4, y2 - 2], [x2, y2]], 'rgba(47, 116, 120, 0.6)', 2.6);
    }
    for (const [x, y, a] of [[-104, -2, -0.2], [-66, 3, 0.2], [70, 2, -0.1], [108, -2, 0.25]]) {
        soft(ctx, [[x, y + 5], [x - 6, y - 1], [x - 5 - a * 3, y - 6], [x, y - 3], [x + 5 - a * 3, y - 6], [x + 6, y - 1]], '#FFF1DC');
    }
    for (const m of [-1, 1]) {
        const press = m * beat * 5;
        limb(ctx, CREAM, [m * 20, -44], [m * 27, -28], [m * 24, -14 + press], 24);
        ell(ctx, m * 24, -3 + press * 0.6, 24, 9, TEAL.dark);
        paw(ctx, CREAM, m * 24, -8 + press, 15.5);
        // the quilt bunches up in front of the paw that pushes
        soft(ctx, [[m * 24 - 34, 9], [m * 24 - 26, -3 + press * 0.3], [m * 24, 3 + press * 0.7], [m * 24 + 26, -3 + press * 0.3], [m * 24 + 34, 9], [m * 24, 12]], TEAL.base);
        stroke(ctx, [[m * 24 - 20, 2 + press * 0.3], [m * 24, 5 + press * 0.7], [m * 24 + 20, 2 + press * 0.3]], TEAL.light, 2.4);
    }
    fur(ctx, 0, -48, 34, 25, 16, 8, CREAM.light);
    drawHead(ctx, SOFIE, frame, { x: 0, y: -90 + Math.abs(beat) * 1.6, k: 1.04, tilt: beat * 0.05, mouth: 'smile' });
}

function drawLoaf(ctx, frame) {
    const breath = 1 + Math.sin(frame * 0.03) * 0.014;
    ell(ctx, 4, 0, 98, 7, 'rgba(50, 18, 40, 0.32)');
    ctx.save();
    ctx.scale(1, breath);
    const body = (grow) => [[-92, 0], [-94 - grow, -34], [-66, -74 - grow], [0, -90 - grow], [70, -84 - grow], [104 + grow, -46], [102, 0], [30, 3], [-40, 3]];
    soft(ctx, body(2), GRAY.dark);
    soft(ctx, body(-1), down(ctx, -84, 4, GRAY.light, GRAY.base, GRAY.base, GRAY.dark));
    // the tail tucked round, and the paws folded under the chest
    stroke(ctx, [[86, -22], [98, -4], [52, -8], [22, -7]], GRAY.dark, 18);
    stroke(ctx, [[86, -24], [97, -6], [52, -10], [22, -9]], GRAY.base, 15);
    ell(ctx, -36, -14, 38, 19, GRAY.light);
    ell(ctx, -52, -5.6, 16, 8, GRAY.dark);
    ell(ctx, -21, -5.6, 16, 8, GRAY.dark);
    ell(ctx, -52, -6.6, 15, 7, '#C7D2E6');
    ell(ctx, -21, -6.6, 15, 7, '#C7D2E6');
    drawHead(ctx, PEBBLE, frame, { x: -36, y: -56, k: 1.02, tilt: Math.sin(frame * 0.012) * 0.03, open: Math.min(0.72, blink(frame, PEBBLE.seed)), look: [0, 0.4] });
    // the kitten, melted over the loaf's back
    ctx.translate(56, -78);
    ctx.scale(1, 1 + Math.sin(frame * 0.05) * 0.03);
    stroke(ctx, [[30, 6], [50, 10], [47, 30]], WHITE.dark, 9);
    stroke(ctx, [[30, 5], [49, 9], [46, 29]], '#C08C5F', 7);
    soft(ctx, [[-28, 10], [-26, -16], [4, -24], [36, -12], [42, 14], [8, 13]], WHITE.dark);
    soft(ctx, [[-28, 8], [-25, -16], [4, -23], [35, -12], [40, 11], [8, 10]], WHITE.base);
    ell(ctx, 18, -9, 12, 7, '#C08C5F', 0.3);
    limb(ctx, WHITE, [-26, 4], [-32, 10], [-32, 20], 9);
    paw(ctx, WHITE, -32, 21, 6.4);
    drawHead(ctx, CRUMB, frame, { x: -12, y: -8, k: 0.54, tilt: 0.12, open: 0 });
    ctx.restore();
}

/** The yarn star swings on its thread; the calico's paw goes after it. */
const starSwing = (frame) => Math.sin(frame * 0.04) * 0.13;

function drawCalico(ctx, frame) {
    const reach = -Math.sin(frame * 0.04 - 0.5);
    const sway = Math.sin(frame * 0.03) * 10;
    ell(ctx, 6, 1, 66, 8, 'rgba(50, 18, 40, 0.3)');
    stroke(ctx, [[30, -8], [84, 4], [86, -30], [70 + sway, -58]], BLACK.dark, 17);
    stroke(ctx, [[30, -9], [83, 3], [85, -31], [69 + sway, -59]], BLACK.base, 14);
    soft(ctx, SITTING.map(([x, y]) => [x * 1.03, y]), WHITE.dark);
    soft(ctx, SITTING, down(ctx, -90, 4, WHITE.base, WHITE.base, '#F3E3E2'));
    ctx.save();
    softPath(ctx, SITTING);
    ctx.clip();
    ell(ctx, 40, -44, 20, 28, GINGER.base, -0.2);
    ell(ctx, -46, -18, 18, 19, BLACK.base, 0.2);
    ctx.restore();
    paw(ctx, WHITE, 36, -4, 14);
    paw(ctx, WHITE, -35, -4, 14);
    limb(ctx, WHITE, [13, -50], [15, -28], [13, -8], 20);
    paw(ctx, WHITE, 13, -5, 12.5);
    fur(ctx, 0, -68, 24, 18, 12, 6, WHITE.light);
    // the raised arm, toe beans out
    const [px, py] = [-70 - reach * 7, -104 - reach * 6];
    limb(ctx, WHITE, [-20, -62], [-50, -58], [px + 3, py + 8], 20);
    drawHead(ctx, MAPLE, frame, { x: 2, y: -112, k: 1, tilt: -0.13 + reach * 0.03, look: [-1.4, -1.3], mouth: 'open' });
    beans(ctx, WHITE, px, py, 14.5, -0.35 - reach * 0.12);
}

function drawStar(ctx, x, y, r, frame) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(frame * 0.04 + 0.8) * 0.3);
    const points = (k) => Array.from({ length: 10 }, (_, i) => {
        const a = -TAU / 4 + (i / 10) * TAU;
        const far = (i % 2 ? 0.56 : 1.18) * r * k;
        return [Math.cos(a) * far, Math.sin(a) * far];
    });
    soft(ctx, points(1.1), ROSE.dark);
    soft(ctx, points(1), ROSE.base);
    // wound yarn
    ctx.strokeStyle = ROSE.light;
    ctx.lineWidth = r * 0.07;
    ctx.beginPath();
    for (let i = -2; i <= 2; i += 1) {
        ctx.moveTo(-r * 0.5, i * r * 0.17 - r * 0.1);
        ctx.quadraticCurveTo(0, i * r * 0.17 + r * 0.14, r * 0.5, i * r * 0.17 - r * 0.1);
    }
    ctx.stroke();
    stroke(ctx, [[0, r * 0.8], [r * 0.5, r * 1.3], [r * 0.1, r * 1.8]], ROSE.base, r * 0.09);
    ctx.restore();
}

function drawCupKitten(ctx, frame) {
    // it ducks into the cup now and then, and pops up again with a little bounce
    const beat = (frame + 330) % 620;
    const hide = beat < 40 ? beat / 40 : beat < 110 ? 1 : beat < 134 ? 1 - ((beat - 110) / 24) * 1.18 : beat < 156 ? -0.18 * (1 - (beat - 134) / 22) : 0;
    const drop = hide * 34;
    ell(ctx, 0, 0, 84, 12, 'rgba(50, 18, 40, 0.3)');
    ell(ctx, 0, -5, 76, 11, '#C9A9B8');
    ell(ctx, 0, -7.4, 76, 10.4, '#FFF4EA');
    ell(ctx, 0, -7.4, 58, 7, '#F0D8D8');
    stroke(ctx, [[48, -58], [94, -68], [88, -22], [38, -26]], '#D9BFC4', 11);
    stroke(ctx, [[48, -59], [93, -69], [87, -23], [38, -27]], '#FFF4EA', 7.4);
    ell(ctx, 0, -72, 60, 13, '#E9D0D2');
    ell(ctx, 0, -70.6, 55, 10.4, '#8E5B6B');
    drawHead(ctx, INKY, frame, { x: 0, y: -98 + drop, k: 0.98, tilt: Math.sin(frame * 0.02) * 0.07 * (1 - clamp(hide, 0, 1)), look: [Math.sin(frame * 0.013) * 0.9, 0], open: hide > 0.3 ? 1 : null });
    const side = ctx.createLinearGradient(-60, 0, 60, 0);
    side.addColorStop(0, '#FFFDF8');
    side.addColorStop(0.65, '#FBEAE2');
    side.addColorStop(1, '#D9BCC4');
    ctx.fillStyle = side;
    ctx.beginPath();
    ctx.moveTo(-60, -72);
    ctx.bezierCurveTo(-60, -28, -40, -9, -22, -8);
    ctx.lineTo(22, -8);
    ctx.bezierCurveTo(40, -9, 60, -28, 60, -72);
    ctx.bezierCurveTo(52, -55, -52, -55, -60, -72);
    ctx.fill();
    ctx.strokeStyle = MUSTARD.base;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-60, -71);
    ctx.bezierCurveTo(-52, -54, 52, -54, 60, -71);
    ctx.stroke();
    // a painted paw print on the cup
    print(ctx, 0, -30, 11, 0.1, ROSE.base);
    for (const m of [-1, 1]) print(ctx, m * 33, -40, 6, m * 0.3, TEAL.light);
    if (hide < 0.7) for (const m of [-1, 1]) paw(ctx, BLACK, m * 30, -62 + Math.max(0, drop * 0.4), 11.5, m * -0.12);
}

function print(ctx, x, y, r, turn, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.35, r * 0.62, r * 0.5, 0, 0, TAU);
    for (const [bx, by] of [[-0.78, -0.2], [-0.3, -0.72], [0.3, -0.72], [0.78, -0.2]]) {
        ctx.moveTo(bx * r + r * 0.22, by * r);
        ctx.ellipse(bx * r, by * r, r * 0.22, r * 0.29, bx * 0.4, 0, TAU);
    }
    ctx.fill();
    ctx.restore();
}

function drawSleeper(ctx, frame) {
    const breath = Math.sin(frame * 0.034);
    // a plump round cushion with a button seam
    ell(ctx, 0, 8, 150, 26, 'rgba(50, 18, 40, 0.32)');
    ell(ctx, 0, -8, 146, 31, ROSE.dark);
    ell(ctx, 0, -14, 144, 29, ROSE.base);
    ell(ctx, 0, -20, 126, 21, ROSE.light);
    ell(ctx, 4, -18, 116, 18, '#EE929D');
    ctx.save();
    ell(ctx, 14, -20, 104, 15, 'rgba(150, 50, 80, 0.4)');
    ctx.translate(4, -56);
    ctx.rotate(-1.42);
    // tail, back legs, body, belly
    const tip = Math.sin(frame * 0.026) * 9;
    stroke(ctx, [[-10, 52], [-26, 96], [-44, 92], [-46 - tip * 0.3, 66 + tip]], GINGER.dark, 17);
    stroke(ctx, [[-10, 51], [-26, 95], [-44, 91], [-46 - tip * 0.3, 65 + tip]], GINGER.base, 14);
    ell(ctx, -47 - tip * 0.3, 63 + tip, 7, 8, '#FFF3E2');
    const body = [[-20, -44], [20, -44], [40, -14], [47, 26], [34, 60], [0, 66], [-34, 60], [-47, 26], [-40, -14]];
    soft(ctx, body.map(([x, y]) => [x * 1.05, y * 1.03]), GINGER.dark);
    soft(ctx, body, GINGER.base);
    for (const m of [-1, 1]) {
        for (const y of [-2, 13, 28]) stroke(ctx, [[m * 43, y - 4], [m * 38, y], [m * 32, y - 1]], GINGER.dark, 4);
    }
    fur(ctx, 0, 10, 29 + breath * 1.6, 40 + breath, 20, 4, '#FFF3E2');
    ell(ctx, -6, 0, 13, 18, 'rgba(255, 255, 255, 0.55)', 0.2);
    for (const m of [-1, 1]) {
        const kick = m === 1 ? Math.max(0, Math.sin(frame * 0.021)) * Math.sin(frame * 0.2) * 1.6 : 0;
        ell(ctx, m * 34, 45, 19, 23, GINGER.dark, m * 0.5);
        ell(ctx, m * 34, 44, 17.4, 21.4, GINGER.base, m * 0.5);
        limb(ctx, GINGER, [m * 34, 52], [m * 42, 60], [m * 38 + kick, 70], 18);
        beans(ctx, tone('#FFF3E2', '#DDAE88', '#FFFFFF'), m * 38 + kick, 76, 13.5, TAU / 2 - m * 0.2);
        // front paws folded over the chest
        limb(ctx, GINGER, [m * 30, -26], [m * 40, -8], [m * 17, -7 + breath * 1.4], 17);
        paw(ctx, tone('#FFF3E2', '#DDAE88', '#FFFFFF'), m * 15, -4 + breath * 1.4, 10.5, m * 0.35);
    }
    drawHead(ctx, APRICOT, frame, { x: 2, y: -66, k: 1, tilt: 0.78, open: 0, mouth: 'open' });
    ctx.restore();
}

function drawLonghair(ctx, frame, edge) {
    const breath = Math.sin(frame * 0.028) * 1.2;
    const sway = Math.sin(frame * 0.024);
    ell(ctx, 6, 0, 116, 6, 'rgba(50, 18, 40, 0.35)');
    // the plume hangs over the edge of the shelf
    const tail = (d) => bezier([[92, -26], [134, -20 + d], [122 + sway * 8, 34], [118 + sway * 26, 84]]);
    plume(ctx, tail(2), (u) => 9 + Math.sin(u * 2.7) * 13, TABBY.dark, 7);
    plume(ctx, tail(0), (u) => 7 + Math.sin(u * 2.7) * 12.4, TABBY.base, 6);
    ctx.lineCap = 'round';
    for (const u of [0.3, 0.48, 0.66]) {
        const [x, y] = tail(0)(u);
        stroke(ctx, [[x - 13, y - 3], [x, y + 5], [x + 13, y - 3]], 'rgba(117, 74, 49, 0.5)', 5);
    }
    fur(ctx, 70, -40, 44, 38 + breath * 0.5, 20, 7, TABBY.dark);
    fur(ctx, 18, -36, 74, 30 + breath, 28, 7, TABBY.dark);
    fur(ctx, 18, -38, 73, 29 + breath, 28, 6, TABBY.base);
    fur(ctx, 69, -42, 42, 37 + breath * 0.5, 20, 6, TABBY.base);
    for (const [x, y, w] of [[14, -63, 13], [32, -68, 15], [52, -76, 17], [72, -78, 18], [91, -72, 17]]) stroke(ctx, [[x, y], [x + 6, y + w * 0.6], [x + 3, y + w * 1.4]], TABBY.dark, 5);
    const cream = tone('#FBE9D2', '#D6AF8A', '#FFFFFF');
    // the bent hind leg and its paw
    stroke(ctx, [[96, -36], [60, -50], [46, -12]], 'rgba(117, 74, 49, 0.55)', 3);
    ell(ctx, 58, -7, 22, 9, TABBY.dark);
    ell(ctx, 58, -8.4, 21, 8, TABBY.base);
    paw(ctx, cream, 40, -7, 12);
    limb(ctx, TABBY, [-24, -24], [-10, -10], [-14, edge * 0.7], 20);
    paw(ctx, cream, -14, edge + 4 + Math.sin(frame * 0.024 + 1), 12.5, 0.06);
    limb(ctx, TABBY, [-62, -24], [-78, -12], [-74, -8], 20);
    paw(ctx, cream, -76, -6, 13.5);
    fur(ctx, -46, -46, 45, 38, 20, 9, '#D6AF8A');
    fur(ctx, -46, -48, 43, 37, 20, 8, '#FBE9D2');
    drawHead(ctx, BRAMBLE, frame, { x: -48, y: -84 + breath * 0.5, k: 1, tilt: 0.05 + Math.sin(frame * 0.015) * 0.05, look: [0.6, 0.8] });
}

function drawBoxCat(ctx, frame) {
    const peek = Math.sin(frame * 0.018);
    ell(ctx, 4, 0, 92, 9, 'rgba(50, 18, 40, 0.32)');
    // the back of the box, the tail behind, the cat, then the front
    poly(ctx, [[-70, -74], [70, -74], [84, -88], [-84, -88]], '#8A5A45');
    const tip = Math.sin(frame * 0.035) * 14;
    const curl = [[46, -60], [104, -92], [44 + tip * 0.6, -132], [86 + tip, -146]];
    stroke(ctx, curl, COCOA.dark, 17);
    stroke(ctx, curl.map(([x, y]) => [x - 0.6, y - 0.6]), COCOA.base, 14);
    poly(ctx, [[-70, -70], [70, -70], [70, -40], [-70, -40]], '#6B4138');
    soft(ctx, [[-34, -90], [34, -90], [44, -40], [-44, -40]], MILK.base);
    drawHead(ctx, BISCUIT, frame, { x: peek * 5 - 8, y: -101, k: 1.02, tilt: peek * 0.12, look: [peek * 0.8, 0.2] });
    ctx.fillStyle = down(ctx, -70, 0, '#D79C6A', '#BF8157');
    ctx.fillRect(-72, -70, 144, 70);
    ctx.fillStyle = 'rgba(255, 224, 170, 0.35)';
    ctx.fillRect(-72, -70, 144, 3);
    ctx.fillStyle = 'rgba(255, 235, 200, 0.4)';
    ctx.fillRect(-9, -70, 18, 26);
    poly(ctx, [[-72, -70], [-108, -58], [-112, -44], [-72, -52]], '#C68A5E');
    poly(ctx, [[72, -70], [108, -58], [112, -44], [72, -52]], '#A96C4B');
    print(ctx, 40, -24, 13, 0.18, 'rgba(110, 58, 48, 0.55)');
    stroke(ctx, [[-56, -14], [-40, -16], [-24, -14]], 'rgba(110, 58, 48, 0.35)', 2.4);
    stroke(ctx, [[-56, -22], [-46, -24], [-36, -22]], 'rgba(110, 58, 48, 0.35)', 2.4);
    for (const m of [-1, 1]) paw(ctx, COCOA, m * 32 - 6 + peek * 2, -67, 13);
}

function drawSillCat(ctx, frame) {
    const sway = Math.sin(frame * 0.02);
    // the tail hangs down in front of the sill
    stroke(ctx, [[8, -8], [36, 0], [26 + sway * 6, 26], [30 + sway * 20, 50]], BLACK.dark, 15);
    stroke(ctx, [[7, -9], [35, -1], [25 + sway * 6, 25], [29 + sway * 20, 49]], BLACK.base, 12);
    soft(ctx, SITTING.map(([x, y]) => [x * 1.05, y * 1.01 - 1]), '#FFD9A8');
    soft(ctx, SITTING, down(ctx, -90, 4, '#F6E3E4', '#DDC3D0', '#C7A9C0'));
    ctx.save();
    softPath(ctx, SITTING);
    ctx.clip();
    ell(ctx, 28, -34, 26, 22, BLACK.base, -0.4);
    ell(ctx, -36, -66, 20, 17, BLACK.base, 0.4);
    ell(ctx, -20, -8, 18, 12, BLACK.base);
    ctx.restore();
    ctx.save();
    ctx.translate(0, -108);
    ctx.rotate(-0.1 + Math.sin(frame * 0.011) * 0.09);
    ctx.scale(0.92, 0.92);
    ear(ctx, DOMINO, -1, flick(frame, 2.7), true);
    ear(ctx, DOMINO, 1, flick(frame, 1.1), true);
    ctx.fillStyle = '#FFD9A8';
    ctx.save();
    ctx.scale(1.035, 1.035);
    headPath(ctx, DOMINO);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#EBD3DA';
    headPath(ctx, DOMINO);
    ctx.fill();
    ctx.save();
    headPath(ctx, DOMINO);
    ctx.clip();
    soft(ctx, [[-54, -50], [54, -50], [52, -6], [30, 0], [14, -16], [-4, -14], [-20, 6], [-54, 4]], BLACK.base);
    ctx.restore();
    ctx.restore();
}

/* The attic. */

function makeRoofs(random, view, count, base, tall) {
    const step = (view.r * 2.2) / count;
    return Array.from({ length: count }, (_, i) => {
        const w = step * (0.92 + random() * 0.3);
        return {
            x: view.x - view.r * 1.1 + (i + 0.5) * step, w, y: base - (((i * 7) % 5) / 4) * tall, peak: w * (0.42 + random() * 0.24),
            flue: i % 3 === 2 ? 0 : random() < 0.5 ? -1 : 1, shade: i % 3, attic: random() < 0.6,
        };
    });
}

// A row of little houses: plastered walls, soft tiled roofs, chimneys and, up close, lit windows.
function drawRoofs(ctx, roofs, floor, colors, walls, close, frame) {
    for (const [i, r] of roofs.entries()) {
        const { x, y, w, peak } = r;
        ctx.fillStyle = walls[r.shade];
        ctx.fillRect(x - w * 0.42, y - 2, w * 0.84, floor - y);
        if (r.flue) {
            const fx = x + r.flue * w * 0.26;
            ctx.fillRect(fx - w * 0.055, y - peak * 0.92, w * 0.11, peak * 0.7);
            ctx.fillStyle = colors[(r.shade + 1) % 3];
            ctx.fillRect(fx - w * 0.075, y - peak * 0.95, w * 0.15, peak * 0.09);
        }
        ctx.fillStyle = colors[r.shade];
        ctx.strokeStyle = colors[r.shade];
        ctx.lineWidth = w * 0.07;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.5, y);
        ctx.lineTo(x - w * 0.07, y - peak);
        ctx.lineTo(x + w * 0.07, y - peak);
        ctx.lineTo(x + w * 0.5, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (!close) continue;
        // rows of tiles
        ctx.strokeStyle = 'rgba(255, 200, 190, 0.2)';
        ctx.lineWidth = w * 0.018;
        ctx.beginPath();
        for (const v of [0.25, 0.5, 0.75]) {
            const half = lerp(0.46, 0.09, v) * w;
            ctx.moveTo(x - half, y - peak * v);
            ctx.lineTo(x + half, y - peak * v);
        }
        ctx.stroke();
        const s = w * 0.085;
        ctx.fillStyle = `rgba(255, 224, 146, ${0.86 + 0.12 * Math.sin(frame * 0.02 + i * 2)})`;
        ctx.beginPath();
        for (const m of [-1, 1]) ctx.roundRect(x + m * w * 0.2 - s, y + w * 0.13, s * 2, s * 2.7, [s, s, 1, 1]);
        if (r.attic) ctx.roundRect(x - s * 0.8, y - peak * 0.56, s * 1.6, s * 1.9, [s, s, 1, 1]);
        ctx.fill();
    }
}

function drawCloud(ctx, x, y, s, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (const [dx, dy, rx, ry] of [[0, 0, 60, 13], [-24, -11, 24, 18], [8, -18, 28, 24], [34, -8, 20, 14]]) {
        ctx.moveTo(x + (dx + rx) * s, y + dy * s);
        ctx.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, TAU);
    }
    ctx.fill();
}

function drawView(ctx, scene, frame) {
    const { view, far, near, clouds } = scene;
    const { x, y, r } = view;
    ctx.save();
    ctx.beginPath();
    ctx.rect(Math.floor(x - r), 0, Math.ceil(r * 2), Math.ceil(scene.floor));
    ctx.clip();
    ctx.fillStyle = down(ctx, y - r, y + r * 0.7, '#8A62B0', '#D877A8', '#FF9C94', '#FFC58A', '#FFE7AE');
    ctx.fillRect(x - r, y - r, r * 2, r * 1.5);
    const [sx, sy] = [x - r * 0.44, y + r * 0.17];
    glow(ctx, sx, sy, r * 0.62, '255, 244, 190', 0.8);
    ell(ctx, sx, sy, r * 0.15, r * 0.15, '#FFF6D2');
    for (const c of clouds) drawCloud(ctx, x - r + wrap(c.x + frame * c.speed, r * 2, r * 0.4), c.y, c.s, c.fill);
    // three little birds going home
    ctx.strokeStyle = '#7A4A7E';
    ctx.lineWidth = Math.max(1.2, r * 0.006);
    ctx.beginPath();
    for (const [dx, dy, p] of [[0, 0, 0], [0.09, 0.05, 1], [0.16, -0.02, 2]]) {
        const bx = x - r + wrap(r * (1.3 + dx) + (frame - 420) * 0.12, r * 2, r * 0.3);
        const by = y - r * (0.36 - dy) + Math.sin(frame * 0.02 + p) * 3;
        const flap = r * 0.014 * (1 + Math.sin(frame * 0.11 + p));
        ctx.moveTo(bx - r * 0.032, by - flap);
        ctx.quadraticCurveTo(bx - r * 0.012, by - flap * 1.2, bx, by);
        ctx.quadraticCurveTo(bx + r * 0.012, by - flap * 1.2, bx + r * 0.032, by - flap);
    }
    ctx.stroke();
    drawRoofs(ctx, far, y + r, ['#D98BA6', '#CF7F9F', '#E39AAA'], ['#F0B0AC', '#EBA5A9', '#F4BBB0'], false, frame);
    drawRoofs(ctx, near, y + r, ['#A9507A', '#8F4678', '#C0647E'], ['#C98096', '#B8718F', '#D8929B'], true, frame);
    ctx.restore();
}

function drawFrame(ctx, view, u) {
    const { x, y, r } = view;
    const ring = (radius, width, color) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.stroke();
    };
    for (const [color, w, d] of [[WOOD.dark, 11, 0], [WOOD.base, 7, -1]]) {
        ctx.fillStyle = color;
        ctx.fillRect(x - (w * u) / 2 + d, y - r, w * u, r * 2);
        ctx.fillRect(x - r, y - (w * u) / 2 + d, r * 2, w * u);
    }
    ring(r + 10 * u, 28 * u, WOOD.base);
    ring(r + 24.5 * u, 3 * u, WOOD.dark);
    ring(r - 5.5 * u, 2.4 * u, WOOD.dark);
    ring(r + 17 * u, 5 * u, WOOD.light);
    ring(r - 3 * u, 3 * u, '#FFCE96');
}

function drawPot(ctx, x, y, s, t, kind, frame, seed) {
    const sway = Math.sin(frame * 0.016 + seed) * 2.4;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    if (kind === 'fern' || kind === 'trail') {
        for (let i = 0; i < 9; i += 1) {
            const a = -TAU / 4 + (i - 4) * 0.3;
            const long = 40 - Math.abs(i - 4) * 2;
            const ex = Math.cos(a) * long * 1.1 + sway * (1 - Math.abs(i - 4) / 6);
            const ey = -26 + Math.sin(a) * long + Math.abs(i - 4) * 3;
            const mid = [(ex + 0) / 2, ey * 0.5 - 24];
            stroke(ctx, [[0, -24], mid, [ex, ey]], LEAF.dark, 2);
            ell(ctx, ex, ey, 11, 6.4, i % 2 ? LEAF.base : LEAF.light, a);
            ell(ctx, (mid[0] + ex) / 2, (mid[1] + ey) / 2, 9, 5, i % 2 ? LEAF.dark : LEAF.base, a + 0.5);
        }
    }
    if (kind === 'big') {
        const leaves = [[-44, -72, -0.8, 30, LEAF.dark], [42, -80, 0.8, 30, LEAF.dark], [-26, -112, -0.35, 32, LEAF.base], [28, -122, 0.4, 32, LEAF.base],
            [2, -86, 0, 32, LEAF.light]];
        for (const [lx, ly, a, r, c] of leaves) {
            const ex = lx + sway * (-ly / 60);
            stroke(ctx, [[0, -24], [lx * 0.2, ly * 0.6], [ex, ly + r * 0.7]], LEAF.dark, 3.4);
            ctx.save();
            ctx.translate(ex, ly);
            ctx.rotate(a);
            soft(ctx, [[0, r * 0.95], [-r * 0.85, r * 0.5], [-r * 0.6, -r * 0.7], [0, -r * 1.35], [r * 0.6, -r * 0.7], [r * 0.85, r * 0.5]], c);
            stroke(ctx, [[0, r * 0.8], [0, -r * 0.8]], 'rgba(255, 255, 220, 0.3)', 2);
            ctx.restore();
        }
    }
    if (kind === 'bloom') {
        for (const [dx, h, c] of [[-13, 34, '#FFD98C'], [0, 46, '#FFB0B4'], [14, 32, '#FFF1DC']]) {
            const fx = dx * 1.3 + sway;
            stroke(ctx, [[dx * 0.4, -22], [dx, -30 - h * 0.3], [fx, -24 - h * 0.8]], LEAF.dark, 2.2);
            ell(ctx, dx * 0.9, -34, 9, 4, LEAF.base, dx * 0.05 - 0.5);
            for (let i = 0; i < 5; i += 1) ell(ctx, fx + Math.cos(i * 1.257) * 6, -24 - h * 0.8 + Math.sin(i * 1.257) * 6, 4.8, 4.8, c);
            ell(ctx, fx, -24 - h * 0.8, 3.6, 3.6, MUSTARD.base);
        }
    }
    poly(ctx, [[-19, -26], [19, -26], [14, 0], [-14, 0]], t.base);
    poly(ctx, [[6, -26], [19, -26], [14, 0], [5, 0]], t.dark);
    box(ctx, -22, -31, 44, 8, 3, t.light);
    if (kind === 'trail') {
        for (const [dx, long] of [[-15, 62], [-5, 38], [11, 84]]) {
            const ex = dx * 1.4 + sway * 1.6;
            stroke(ctx, [[dx, -29], [dx * 1.7, -10], [ex, long]], LEAF.dark, 1.8);
            for (let v = 0.25; v <= 1.01; v += 0.19) {
                const w = 1 - v;
                const lx = w * w * dx + 2 * w * v * dx * 1.7 + v * v * ex;
                const ly = w * w * -29 + 2 * w * v * -10 + v * v * long;
                const m = Math.round(v * 5.3) % 2 ? 1 : -1;
                ell(ctx, lx + m * 5, ly, 6.6, 4.4, m > 0 ? LEAF.light : LEAF.base, m * 0.6);
            }
        }
    }
    ctx.restore();
}

function drawShelf(ctx, x, y, w, u) {
    for (const m of [0.14, 0.86]) poly(ctx, [[x + w * m - 5 * u, y + 10 * u], [x + w * m + 5 * u, y + 10 * u], [x + w * m + 3 * u, y + 34 * u], [x + w * m - 3 * u, y + 34 * u]], WOOD.dark);
    box(ctx, x, y, w, 14 * u, 4 * u, WOOD.dark);
    box(ctx, x, y, w, 10 * u, 4 * u, WOOD.base);
    box(ctx, x + 3 * u, y, w - 6 * u, 3 * u, 1.5 * u, WOOD.light);
}

function drawBooks(ctx, x, y, s, books) {
    let at = x;
    for (const [w, h, t] of books) {
        box(ctx, at, y - h * s, w * s, h * s, 2 * s, t.base);
        ctx.fillStyle = t.light;
        ctx.fillRect(at + w * s * 0.18, y - h * s * 0.82, w * s * 0.64, 2.6 * s);
        ctx.fillRect(at + w * s * 0.18, y - h * s * 0.24, w * s * 0.64, 2.6 * s);
        at += (w + 1.4) * s;
    }
}

function drawMug(ctx, x, y, s, frame) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i += 1) {
        const rise = (frame * 0.0045 + i / 3) % 1;
        const sx = (i - 1) * 8 + Math.sin(frame * 0.025 + i * 2 + rise * 4) * 5;
        const fade = 0.5 * Math.sin(rise * Math.PI);
        stroke(ctx, [[sx, -44 - rise * 46], [sx + 9, -54 - rise * 48], [sx - 8, -64 - rise * 50], [sx + 2, -76 - rise * 52]], `rgba(255, 246, 236, ${fade})`, 4.4 + rise * 4);
    }
    stroke(ctx, [[16, -30], [36, -32], [34, -10], [15, -10]], TEAL.dark, 6);
    box(ctx, -20, -38, 40, 38, 8, TEAL.base);
    box(ctx, 8, -38, 12, 38, 6, TEAL.dark);
    ell(ctx, 0, -38, 20, 5, TEAL.light);
    ell(ctx, 0, -37.4, 16.6, 3.6, '#7A4638');
    print(ctx, -5, -18, 7, 0, '#FFF1DC');
    ctx.restore();
}

function drawLights(ctx, strings, u, frame) {
    for (const s of strings) {
        const [a, b, sag, n] = s;
        const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2];
        stroke(ctx, [a, mid, b], '#3E2338', 1.8 * u);
        for (let i = 0; i < n; i += 1) {
            const v = (i + 0.5) / n;
            const w = 1 - v;
            const x = w * w * a[0] + 2 * w * v * mid[0] + v * v * b[0];
            const y = w * w * a[1] + 2 * w * v * mid[1] + v * v * b[1] + 7 * u;
            const lit = 0.72 + 0.28 * Math.sin(frame * 0.035 + i * 2.1);
            ell(ctx, x, y, 13 * u, 13 * u, `rgba(255, 208, 130, ${0.27 * lit})`);
            ell(ctx, x, y, 4 * u, 5.2 * u, `rgba(255, 243, 200, ${0.65 + 0.35 * lit})`);
        }
    }
}

function drawRoom(ctx, scene, frame) {
    const { width, height, floor, u, slope } = scene;
    // the view first, then the wall round it with a round hole: far cheaper than clipping every cloud and roof
    drawView(ctx, scene, frame);
    const { x: vx, y: vy, r: vr } = scene.view;
    const wall = ctx.createRadialGradient(vx, vy + vr * 0.5, vr * 0.8, vx, vy + vr * 0.5, Math.max(width * 0.62, vr * 2.4));
    [[0, '#D07F7E'], [0.35, '#A2607A'], [0.7, '#7C4872'], [1, '#5F3965']].forEach((c) => wall.addColorStop(...c));
    ctx.fillStyle = wall;
    ctx.beginPath();
    for (const [x, y] of [[slope.x, 0], [width - slope.x, 0], [width, slope.y], [width, floor], [0, floor], [0, slope.y]]) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.moveTo(vx + vr + 4 * u, vy);
    ctx.arc(vx, vy, vr + 4 * u, 0, TAU, true);
    ctx.fill('evenodd');
    // the boards of the wall, above and below the window
    ctx.fillStyle = 'rgba(60, 24, 60, 0.13)';
    for (let x = (width / 2) % (54 * u); x < width; x += 54 * u) {
        const half = Math.sqrt(Math.max(0, vr * vr - (x - vx) * (x - vx)));
        ctx.fillRect(x, 0, 2, vy - half);
        ctx.fillRect(x, vy + half, 2, Math.max(0, floor - vy - half));
    }
    drawFrame(ctx, scene.view, u);
    // the slanted ceiling and its beams
    for (const m of [0, 1]) {
        const at = (x, y) => [m ? width - x : x, y];
        poly(ctx, [at(0, 0), at(slope.x, 0), at(0, slope.y)], '#46284E');
        poly(ctx, [at(slope.x, 0), at(slope.x + 30 * u, 0), at(0, slope.y + 34 * u), at(0, slope.y)], WOOD.dark);
        poly(ctx, [at(slope.x + 6 * u, 0), at(slope.x + 26 * u, 0), at(0, slope.y + 29 * u), at(0, slope.y + 6 * u)], '#8A5049');
    }
    // the floor boards run toward the window
    ctx.fillStyle = down(ctx, floor, height, '#C47E62', '#9A5854', '#6B3A4B');
    ctx.fillRect(0, floor, width, height - floor);
    ctx.strokeStyle = 'rgba(80, 32, 48, 0.3)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = -9; i <= 9; i += 1) {
        ctx.moveTo(width / 2 + i * 62 * u, floor);
        ctx.lineTo(width / 2 + i * 150 * u, height);
    }
    ctx.stroke();
    ctx.fillStyle = WOOD.dark;
    ctx.fillRect(0, floor - 13 * u, width, 14 * u);
    ctx.fillStyle = WOOD.base;
    ctx.fillRect(0, floor - 13 * u, width, 9 * u);
}

function drawRug(ctx, scene) {
    const { rug } = scene;
    for (const [k, c] of [[1, '#F3D3B4'], [0.88, '#C9647E'], [0.8, '#F0B78F'], [0.72, '#A94F74']]) ell(ctx, rug.x, rug.y, rug.rx * k, rug.ry * k, c);
    ctx.save();
    ctx.translate(rug.x, rug.y);
    ctx.scale(1, rug.ry / rug.rx);
    for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * TAU + 0.13;
        ctx.save();
        ctx.translate(Math.cos(a) * rug.rx * 0.6, Math.sin(a) * rug.rx * 0.6);
        ctx.scale(1, 2.6);
        print(ctx, 0, 0, rug.rx * 0.036, Math.cos(a) > 0 ? 0.5 : -0.5, 'rgba(255, 214, 180, 0.6)');
        ctx.restore();
    }
    ctx.restore();
}

const seat = (ctx, { x, y, k, flip = false }, draw, ...rest) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flip ? -k : k, k);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    draw(ctx, ...rest);
    ctx.restore();
};

/** Where everything goes on a wide screen. */
function wideLayout(width, height) {
    const u = Math.min(width / 1440, height / 900);
    const floor = height * 0.74;
    const left = Math.max(0, (width - 1900 * u) / 2);
    const right = width - left;
    const view = { x: width / 2, y: height * 0.385, r: Math.min(height * 0.335, width * 0.22) };
    return {
        u, floor, view, slope: { x: width * 0.2, y: height * 0.24 },
        rug: { x: width / 2, y: height * 0.9, rx: 400 * u, ry: 78 * u },
        shelves: [[left + 36 * u, height * 0.475, 300 * u], [right - 336 * u, height * 0.415, 300 * u]],
        books: [[right - 88 * u, height * 0.415, 1.05 * u]],
        pots: [
            [left + 306 * u, height * 0.475, 0.9 * u, ROSE, 'trail'], [left + 46 * u, floor + 12 * u, 1.55 * u, MUSTARD, 'big'],
            [view.x - view.r * 0.5, view.y + view.r * 0.83, 0.95 * u, TEAL, 'bloom'],
        ],
        table: { x: right - 118 * u, y: height * 0.7, w: 218 * u, h: height * 0.16 },
        mug: { x: right - 46 * u, y: height * 0.7, k: 0.95 * u },
        sill: { x: view.x, y: view.y + view.r * 0.83, w: view.r * 1.5 },
        sit: { x: view.x + view.r * 0.36, y: view.y + view.r * 0.83, k: 0.86 * u },
        longhair: { x: left + 152 * u, y: height * 0.475, k: 1.05 * u },
        loaf: { x: right - 214 * u, y: height * 0.415, k: 1.05 * u },
        kneader: { x: left + 168 * u, y: height * 0.945, k: 1.28 * u },
        boxed: { x: left + 398 * u, y: height * 0.86, k: 1.02 * u },
        calico: { x: right - 398 * u, y: height * 0.835, k: 1.12 * u },
        cup: { x: right - 152 * u, y: height * 0.7, k: 0.92 * u },
        sleeper: { x: right - 182 * u, y: height * 0.945, k: 1.12 * u },
        cord: 0,
    };
}

/** And on a phone: the window above, one long shelf, and two rows of cats above the dock. */
function tallLayout(width, height) {
    const u = Math.min(width / 390, height / 760) * 0.62;
    const floor = height * 0.655;
    const shelf = height * 0.555;
    const view = { x: width / 2, y: height * 0.262, r: Math.min(width * 0.4, height * 0.19) };
    return {
        u, floor, view, slope: { x: width * 0.24, y: height * 0.13 },
        rug: { x: width / 2, y: height * 0.86, rx: width * 0.52, ry: height * 0.075 },
        shelves: [[width * 0.03, shelf, width * 0.94]],
        books: [],
        pots: [[width * 0.5, shelf, 0.8 * u, ROSE, 'fern'], [view.x - view.r * 0.5, view.y + view.r * 0.84, 0.8 * u, TEAL, 'bloom']],
        table: null,
        mug: null,
        sill: { x: view.x, y: view.y + view.r * 0.84, w: view.r * 1.5 },
        sit: { x: view.x + view.r * 0.36, y: view.y + view.r * 0.84, k: 0.72 * u },
        longhair: { x: width * 0.245, y: shelf, k: 0.98 * u },
        loaf: { x: width * 0.765, y: shelf, k: 0.98 * u },
        boxed: { x: width * 0.21, y: height * 0.742, k: 0.94 * u },
        cup: { x: width * 0.51, y: height * 0.735, k: 0.8 * u },
        calico: { x: width * 0.835, y: height * 0.742, k: 0.94 * u },
        kneader: { x: width * 0.235, y: height * 0.872, k: 0.98 * u },
        sleeper: { x: width * 0.735, y: height * 0.872, k: 1 * u },
        cord: shelf + 10 * u,
    };
}

export default {
    create({ width, height }) {
        const tall = height > width * 1.1;
        const scene = { width, height, ...(tall ? tallLayout(width, height) : wideLayout(width, height)) };
        const { view, u, table, calico, slope, sill } = scene;
        const random = rng(52);
        scene.far = makeRoofs(random, view, 10, view.y + view.r * 0.42, view.r * 0.12);
        scene.near = makeRoofs(random, view, 6, view.y + view.r * 0.58, view.r * 0.14);
        scene.clouds = [
            { x: view.r * 0.35, y: view.y - view.r * 0.52, s: view.r / 230, speed: 0.05, fill: 'rgba(255, 196, 206, 0.75)' },
            { x: view.r * 1.55, y: view.y - view.r * 0.18, s: view.r / 190, speed: 0.07, fill: 'rgba(255, 214, 200, 0.8)' },
            { x: view.r * 1.0, y: view.y + view.r * 0.18, s: view.r / 320, speed: 0.04, fill: 'rgba(255, 228, 196, 0.7)' },
        ];
        const bulbs = tall ? 6 : 9;
        const strings = [
            [[0, slope.y * 0.95], [width * 0.34, 4 * u], 26 * u, bulbs],
            [[width * 0.34, 4 * u], [width * 0.66, 4 * u], (tall ? 16 : 14) * u, bulbs],
            [[width * 0.66, 4 * u], [width, slope.y * 0.95], 26 * u, bulbs],
        ];
        const motes = Array.from({ length: tall ? 16 : 34 }, () => ({
            x: random() * width, y: random() * height * 0.8, r: (0.8 + random() * 1.6) * (tall ? 0.8 : 1), p: random() * TAU, v: 0.06 + random() * 0.12,
        }));
        const books = [[13, 52, TEAL], [10, 60, MUSTARD], [15, 46, ROSE], [10, 56, LEAF]];

        return {
            draw(ctx, frame) {
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                drawRoom(ctx, scene, frame);
                drawRug(ctx, scene);
                // the sill, its flowers and the cat watching the sunset
                box(ctx, sill.x - sill.w / 2, sill.y, sill.w, 17 * u, 5 * u, WOOD.dark);
                box(ctx, sill.x - sill.w / 2, sill.y, sill.w, 11 * u, 5 * u, WOOD.light);
                for (const [x, y, w] of scene.shelves) drawShelf(ctx, x, y, w, u);
                for (const [x, y, s] of scene.books) drawBooks(ctx, x, y, s, books);
                scene.pots.forEach(([x, y, s, t, kind], i) => drawPot(ctx, x, y, s, t, kind, frame, i * 1.7));
                seat(ctx, scene.sit, drawSillCat, frame);
                seat(ctx, scene.longhair, drawLonghair, frame, 13);
                seat(ctx, scene.loaf, drawLoaf, frame);
                drawLights(ctx, strings, u, frame);

                if (table) {
                    const [legY, foot] = [table.y, table.y + table.h];
                    for (const m of [-0.36, 0.36]) {
                        const [a, b] = [table.x + m * table.w, table.x + m * table.w * 1.12];
                        poly(ctx, [[a - 7 * u, legY], [a + 7 * u, legY], [b + 4 * u, foot], [b - 4 * u, foot]], WOOD.dark);
                    }
                    ell(ctx, table.x, table.y + 5 * u, table.w / 2, 15 * u, WOOD.dark);
                    ell(ctx, table.x, table.y, table.w / 2, 14 * u, WOOD.light);
                    ell(ctx, table.x, table.y, table.w * 0.46, 11 * u, '#E3A57A');
                    drawMug(ctx, scene.mug.x, scene.mug.y, scene.mug.k, frame);
                }
                seat(ctx, scene.cup, drawCupKitten, frame);

                // the yarn star on its thread, just out of the calico's reach
                const swing = starSwing(frame) * Math.min(1, (190 * calico.k) / (calico.y - scene.cord));
                const starX = calico.x - 92 * calico.k;
                const long = calico.y - 158 * calico.k - scene.cord;
                const [ex, ey] = [starX + Math.sin(swing) * long, scene.cord + Math.cos(swing) * long];
                stroke(ctx, [[starX, scene.cord], [ex, ey]], '#FFD9C4', 1.6 * u);
                drawStar(ctx, ex, ey + 14 * calico.k, 17 * calico.k, frame);
                seat(ctx, calico, drawCalico, frame);
                seat(ctx, scene.boxed, drawBoxCat, frame);
                seat(ctx, scene.kneader, drawKneader, frame);
                seat(ctx, scene.sleeper, drawSleeper, frame);

                // gold dust in the last light
                for (const m of motes) {
                    const a = 0.2 + 0.35 * (0.5 + 0.5 * Math.sin(frame * 0.02 + m.p));
                    ell(ctx, wrap(m.x + Math.sin(frame * 0.008 + m.p) * 18, width, 10), wrap(m.y - frame * m.v, height * 0.8, 10), m.r, m.r, `rgba(255, 232, 170, ${a})`);
                }
            },
        };
    },
};
