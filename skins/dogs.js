/**
 * The dogs skin: sunset in a backyard garage run entirely by dogs, every one of them our own invention.
 * On the left a big shepherd with rolled sleeves repairs an old motorbike with a plunger, sure of himself, while the
 * right wrench lies at his feet. Behind him a dachshund is so long that he goes in at one end of the workbench and
 * comes out at the other, measuring himself with a tape. On the right a hound in sunglasses drives a pickup that
 * stands on blocks: the wind in his ears comes from a fan. The pickup's wheels are the weights of a tiny, very serious
 * chihuahua, somebody shaggy sleeps under it (paws, nose and tongue), and a bulldog in an apron flips a steak bigger
 * than his grill. A scruffy pup sits by a chewed sofa and knows nothing about it, another one digs up the lawn for the
 * ball, and on the fence a squirrel, who has all the balls, watches calmly.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, makeHills, fillHills, hillY, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 53,
    label: 'dogs',
    wallpaper: 'the good boys\' garage',
    font: 'modern',
    palette: { bg: '#2A1B18', bg2: '#8A4526', surface: '#271E1C', text: '#FFF1DE', accent: '#F28C3E', accent2: '#8DBBD8' },
};

// Every material is three shades: itself, its shadow and its light. The light comes from the left.
const tone = (base, dark, light) => ({ base, dark, light });

const FAWN = tone('#D9A066', '#A86D3D', '#F2C48E');
const CREAM = tone('#FBEAD2', '#D6B694', '#FFFFFF');
const TAN = tone('#CC8B4C', '#955B2C', '#EBB378');
const COAL = tone('#3B3436', '#231D20', '#5C5254');
const SAND = tone('#EFC48C', '#C08F58', '#FFE2B8');
const RED = tone('#A9502A', '#74301A', '#D37A47');
const LIVER = tone('#7B4A31', '#4F2C1E', '#A46C49');
const SHAG = tone('#B9AB9A', '#857767', '#DDD2C2');
const SMOKE = tone('#8C8A90', '#5F5D66', '#B7B5BB');
const DENIM = tone('#4C7396', '#2F4D6B', '#7BA3C4');
const JEANS = tone('#34506E', '#213549', '#52759A');
const RUST = tone('#C2502B', '#83301A', '#EC8350');
const MUSTARD = tone('#D39A35', '#8F5F1C', '#F3C870');
const FOREST = tone('#3F6B47', '#264730', '#69986C');
const STEEL = tone('#A9ADB5', '#666B76', '#E6E9EE');
const RUBBER = tone('#34302F', '#1D1A1B', '#55504E');
const WOOD = tone('#A86B3C', '#6F4124', '#CE925C');
const MEAT = tone('#B8483A', '#7C2A25', '#DD7862');
const INK = '#231A1C';
const TONGUE = '#E8707A';

/* Drawing helpers. */

function ell(ctx, x, y, rx, ry, fill, turn = 0) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
    ctx.fill();
}

function poly(ctx, points, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
}

function box(ctx, x, y, w, h, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
}

function line(ctx, points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.stroke();
}

// One curved stroke from a to b, pulled toward c.
function bow(ctx, ax, ay, cx, cy, bx, by, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(cx, cy, bx, by);
    ctx.stroke();
}

// A closed soft outline: the points pull the curve, and a point given twice makes a corner.
function trace(ctx, points, k = 1, mx = 0, my = 0, dx = 0, dy = 0) {
    const ox = mx * (1 - k) + dx;
    const oy = my * (1 - k) + dy;
    const last = points[points.length - 1];
    let x = last[0] * k + ox;
    let y = last[1] * k + oy;
    ctx.beginPath();
    ctx.moveTo((x + points[0][0] * k + ox) / 2, (y + points[0][1] * k + oy) / 2);
    for (let i = 0; i < points.length; i += 1) {
        x = points[i][0] * k + ox;
        y = points[i][1] * k + oy;
        const next = points[i + 1] || points[0];
        ctx.quadraticCurveTo(x, y, (x + next[0] * k + ox) / 2, (y + next[1] * k + oy) / 2);
    }
}

function soft(ctx, points, fill) {
    ctx.fillStyle = fill;
    trace(ctx, points);
    ctx.fill();
}

// A soft shape with its shadow on the right and below.
function form(ctx, t, points, k = 0.93, dx = -2, dy = -1.5) {
    soft(ctx, points, t.dark);
    let mx = 0;
    let my = 0;
    for (const [x, y] of points) {
        mx += x / points.length;
        my += y / points.length;
    }
    ctx.fillStyle = t.base;
    trace(ctx, points, k, mx, my, dx, dy);
    ctx.fill();
}

function capsule(ctx, x1, y1, r1, x2, y2, r2) {
    const turn = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.arc(x1, y1, r1, turn + TAU / 4, turn + TAU * 0.75);
    ctx.arc(x2, y2, r2, turn - TAU / 4, turn + TAU / 4);
    ctx.closePath();
    ctx.fill();
}

function limb(ctx, t, x1, y1, r1, x2, y2, r2) {
    ctx.fillStyle = t.dark;
    capsule(ctx, x1, y1, r1, x2, y2, r2);
    ctx.fillStyle = t.base;
    capsule(ctx, x1 - r1 * 0.16, y1 - r1 * 0.12, r1 * 0.82, x2 - r2 * 0.16, y2 - r2 * 0.12, r2 * 0.82);
}

// A paw used as a hand: a round mitt with three toes on the side it points to.
function mitt(ctx, t, x, y, r, turn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ell(ctx, 0, 0, r, r * 0.95, t.dark);
    for (const m of [-1, 0, 1]) ell(ctx, r * (0.78 - Math.abs(m) * 0.12), m * r * 0.56, r * 0.42, r * 0.36, t.dark);
    ell(ctx, -r * 0.08, -r * 0.06, r * 0.84, r * 0.8, t.base);
    for (const m of [-1, 0, 1]) ell(ctx, r * (0.74 - Math.abs(m) * 0.12), m * r * 0.56 - 0.5, r * 0.33, r * 0.27, t.base);
    ctx.restore();
}

// A paw on the ground, toes toward `dir` (0 is toward us).
function foot(ctx, t, x, y, w, dir = 0) {
    const h = w * 0.62;
    form(ctx, t, [[x - w * 0.5, y], [x - w * 0.5, y], [x - w * 0.58, y - h], [x + dir * w * 0.1, y - h * 1.25], [x + w * 0.58, y - h], [x + w * 0.5, y], [x + w * 0.5, y]]);
    ctx.lineCap = 'round';
    for (const m of [-0.17, 0.17]) line(ctx, [[x + (m + dir * 0.16) * w, y - 1.5], [x + (m + dir * 0.14) * w, y - h * 0.48]], t.dark, Math.max(1.2, w * 0.05));
}

function nose(ctx, x, y, w) {
    soft(ctx, [[x - w * 0.56, y - w * 0.34], [x, y - w * 0.46], [x + w * 0.56, y - w * 0.34], [x + w * 0.4, y + w * 0.22], [x, y + w * 0.42], [x - w * 0.4, y + w * 0.22]], INK);
    ell(ctx, x - w * 0.16, y - w * 0.2, w * 0.17, w * 0.08, 'rgba(255, 255, 255, 0.55)', -0.2);
}

// An eye: `look` moves the pupil, `lid` (0..1) lowers the upper lid, `slant` tilts it, `shut` closes it.
function eye(ctx, x, y, r, { iris = '#6A3B1E', look = [0, 0], lid = 0.2, slant = 0, fur = '#000000', shut = false }) {
    if (shut) {
        bow(ctx, x - r, y, x, y + r * 0.9, x + r, y, INK, r * 0.28);
        return;
    }
    ell(ctx, x, y, r * 1.12, r * 1.12, INK);
    ell(ctx, x, y, r, r, '#FFFDF6');
    const px = x + look[0] * r * 0.42;
    const py = y + look[1] * r * 0.42;
    ell(ctx, px, py, r * 0.62, r * 0.64, iris);
    ell(ctx, px, py, r * 0.38, r * 0.4, '#160E10');
    ell(ctx, px - r * 0.2, py - r * 0.24, r * 0.19, r * 0.19, '#FFFFFF');
    if (!lid) return;
    // the lid is a cap of the same circle, cut along a slanted line
    const half = Math.acos(clamp(1 - lid * 2, -1, 1));
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.2, -TAU / 4 - half + slant, -TAU / 4 + half + slant);
    ctx.closePath();
    ctx.fill();
    line(ctx, [[x + Math.cos(-TAU / 4 - half + slant) * r * 1.14, y + Math.sin(-TAU / 4 - half + slant) * r * 1.14],
        [x + Math.cos(-TAU / 4 + half + slant) * r * 1.14, y + Math.sin(-TAU / 4 + half + slant) * r * 1.14]], INK, r * 0.2);
}

const blink = (frame, seed) => (frame + seed * 53) % 260 < 7;

const shade = (ctx, x, y, rx, ry, a = 0.3) => ell(ctx, x, y, rx, ry, `rgba(24, 16, 20, ${a})`);

// A tuft of fur: a row of points from a to b, sticking out by `long`.
function tufts(ctx, fill, ax, ay, bx, by, long, count, lean = 0) {
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = (by - ay) / l;
    const ny = -(bx - ax) / l;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    for (let i = 0; i < count; i += 1) {
        const u = (i + 0.5 + lean) / count;
        const v = (i + 1) / count;
        const s = long * (0.75 + 0.25 * Math.sin(i * 2.4));
        ctx.lineTo(lerp(ax, bx, u) + nx * s, lerp(ay, by, u) + ny * s);
        ctx.lineTo(lerp(ax, bx, v), lerp(ay, by, v));
    }
    ctx.closePath();
    ctx.fill();
}

// A truck wheel, seen from the side: the pickup is missing a few of these.
function wheel(ctx, x, y, r, turn = 0) {
    ell(ctx, x, y, r, r, RUBBER.dark);
    ell(ctx, x - r * 0.04, y - r * 0.04, r * 0.92, r * 0.92, RUBBER.base);
    ctx.strokeStyle = RUBBER.light;
    ctx.lineWidth = r * 0.05;
    ctx.beginPath();
    for (let i = 0; i < 14; i += 1) {
        const a = turn + (i / 14) * TAU;
        ctx.moveTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8);
        ctx.lineTo(x + Math.cos(a + 0.1) * r * 0.95, y + Math.sin(a + 0.1) * r * 0.95);
    }
    ctx.stroke();
    ell(ctx, x, y, r * 0.6, r * 0.6, STEEL.dark);
    ell(ctx, x - r * 0.03, y - r * 0.03, r * 0.54, r * 0.54, '#D9C7A4');
    ell(ctx, x, y, r * 0.3, r * 0.3, STEEL.base);
    for (let i = 0; i < 5; i += 1) {
        const a = turn + (i / 5) * TAU;
        ell(ctx, x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42, r * 0.06, r * 0.06, STEEL.dark);
    }
}

/* 1. The garage, and the dachshund who is longer than its workbench. Local x 0..460, floor at 0. */

function drawGarage(ctx, frame) {
    // the building
    poly(ctx, [[-60, 0], [-60, -262], [460, -262], [460, 0]], '#7A3B28');
    ctx.fillStyle = 'rgba(40, 16, 14, 0.28)';
    for (let y = -250; y < 0; y += 18) ctx.fillRect(-60, y, 520, 3);
    poly(ctx, [[-60, -262], [-60, -330], [200, -372], [460, -262]], '#8C4530');
    ctx.fillStyle = 'rgba(40, 16, 14, 0.24)';
    for (const [y, x] of [[-344, 270], [-326, 312], [-308, 354], [-290, 396]]) ctx.fillRect(-60, y, x + 60, 3);
    poly(ctx, [[-60, -350], [200, -394], [490, -264], [482, -246], [200, -372], [-60, -330]], '#3A2C2E');
    poly(ctx, [[-60, -354], [200, -398], [492, -266], [489, -260], [200, -390], [-60, -347]], '#F0A067');
    // a bone over the door, cut from wood
    ctx.fillStyle = '#5A2A1D';
    drawBone(ctx, 200, -300, 62, 11, 0);
    ctx.fillStyle = '#F6DDB6';
    drawBone(ctx, 199, -302, 62, 10, 0);
    // the open door and what is inside
    box(ctx, 8, -246, 428, 246, 4, '#E9D3B2');
    ctx.fillStyle = '#4A3029';
    ctx.fillRect(20, -234, 404, 234);
    ctx.fillStyle = '#5D3C2E';
    ctx.fillRect(20, -234, 404, 150);
    ctx.fillStyle = '#38241F';
    ctx.fillRect(20, -234, 404, 15);
    ctx.fillStyle = '#6E6058';
    poly(ctx, [[20, 0], [20, -22], [424, -22], [424, 0]], '#6E6058');
    // lamp light falling on the wall
    const swing = Math.sin(frame * 0.018) * 7;
    poly(ctx, [[205 + swing, -196], [70 + swing * 2, -84], [350 + swing * 2, -84]], 'rgba(255, 196, 110, 0.2)');
    // the tool board: outlines are painted, so everybody can see what is missing
    ctx.save();
    ctx.translate(0, -13);
    box(ctx, 96, -200, 74, 74, 3, '#8A5C3B');
    box(ctx, 244, -200, 98, 74, 3, '#8A5C3B');
    ctx.lineCap = 'round';
    line(ctx, [[112, -186], [112, -146]], STEEL.base, 5);
    box(ctx, 102, -192, 20, 11, 2, STEEL.dark);
    line(ctx, [[140, -188], [140, -168]], STEEL.light, 3);
    line(ctx, [[140, -164], [140, -144]], RUST.base, 7);
    ctx.setLineDash([4, 5]);
    line(ctx, [[157, -186], [157, -150]], '#F2DEBB', 2);
    ctx.beginPath();
    ctx.arc(157, -141, 7, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    poly(ctx, [[256, -186], [312, -176], [312, -166], [256, -170]], STEEL.base);
    box(ctx, 308, -182, 20, 20, 5, WOOD.light);
    line(ctx, [[262, -154], [300, -140]], STEEL.dark, 4);
    line(ctx, [[262, -140], [300, -154]], RUST.light, 4);
    ctx.restore();
    // the lamp
    line(ctx, [[200, -234], [205 + swing, -204]], INK, 2.4);
    poly(ctx, [[196 + swing, -210], [214 + swing, -210], [230 + swing, -192], [180 + swing, -192]], FOREST.base);
    ell(ctx, 205 + swing, -191, 11, 7, '#FFE9AE');
}

function drawBone(ctx, x, y, half, r, turn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.beginPath();
    ctx.rect(-half, -r * 0.62, half * 2, r * 1.24);
    for (const m of [-1, 1]) {
        for (const n of [-1, 1]) {
            ctx.moveTo(m * half + r, n * r * 0.7);
            ctx.arc(m * half, n * r * 0.7, r, 0, TAU);
        }
    }
    ctx.fill();
    ctx.restore();
}

function drawDachshund(ctx, frame) {
    const wag = Math.sin(frame * 0.16) * 9;
    const wave = (x) => Math.sin(x * 0.02 - frame * 0.03) * 2.4;
    shade(ctx, 215, -3, 200, 8, 0.35);
    ctx.lineCap = 'round';
    // the tail end, out at the left
    bow(ctx, 46, -76, 18, -84, 14 + wag, -124, RED.dark, 9);
    bow(ctx, 45, -77, 17, -86, 13 + wag, -124, RED.base, 5.5);
    limb(ctx, RED, 72, -46, 13, 74, -10, 7);
    foot(ctx, RED, 76, 0, 22, 1);
    limb(ctx, RED, 384, -46, 12, 386, -10, 7);
    foot(ctx, RED, 389, 0, 21, 1);
    // one very long body
    ctx.fillStyle = RED.dark;
    ctx.beginPath();
    ctx.moveTo(44, -62);
    ctx.bezierCurveTo(38, -92, 66, -92, 90, -86 + wave(90));
    ctx.bezierCurveTo(170, -80 + wave(170), 270, -84 + wave(270), 350, -90);
    ctx.bezierCurveTo(376, -96, 404, -88, 402, -58);
    ctx.bezierCurveTo(398, -34, 370, -34, 340, -38 + wave(340));
    ctx.bezierCurveTo(270, -34 + wave(270), 170, -34 + wave(170), 90, -40 + wave(90));
    ctx.bezierCurveTo(62, -30, 42, -36, 44, -62);
    ctx.fill();
    ctx.fillStyle = RED.base;
    ctx.beginPath();
    ctx.moveTo(47, -66);
    ctx.bezierCurveTo(42, -88, 66, -89, 90, -83 + wave(90));
    ctx.bezierCurveTo(170, -77 + wave(170), 270, -81 + wave(270), 350, -87);
    ctx.bezierCurveTo(374, -92, 398, -84, 396, -62);
    ctx.bezierCurveTo(390, -46, 370, -46, 340, -49 + wave(340));
    ctx.bezierCurveTo(270, -46 + wave(270), 170, -46 + wave(170), 90, -51 + wave(90));
    ctx.bezierCurveTo(64, -44, 48, -48, 47, -66);
    ctx.fill();
    limb(ctx, RED, 58, -50, 16, 52, -10, 7.5);
    foot(ctx, RED, 55, 0, 23, 1);
    limb(ctx, RED, 368, -50, 14, 364, -10, 7.5);
    foot(ctx, RED, 367, 0, 22, 1);
}

function drawBench(ctx, frame) {
    for (const x of [100, 326]) {
        box(ctx, x, -114, 17, 114, 2, WOOD.dark);
        box(ctx, x, -114, 11, 114, 2, WOOD.base);
    }
    box(ctx, 82, -124, 280, 16, 3, WOOD.dark);
    box(ctx, 82, -126, 280, 12, 3, WOOD.light);
    // on top: a vise, paint, a jar of biscuits
    box(ctx, 112, -140, 34, 15, 3, STEEL.dark);
    box(ctx, 106, -152, 12, 26, 2, STEEL.base);
    box(ctx, 134, -152, 12, 26, 2, STEEL.base);
    line(ctx, [[146, -141], [164, -141]], STEEL.light, 4);
    box(ctx, 262, -152, 24, 27, 2, FOREST.base);
    box(ctx, 260, -155, 28, 5, 2, STEEL.light);
    poly(ctx, [[264, -150], [274, -150], [272, -136], [268, -141]], '#F2DEBB');
    box(ctx, 296, -164, 30, 39, 5, 'rgba(206, 230, 236, 0.45)');
    ctx.fillStyle = '#E3B27A';
    for (const [x, y, a] of [[304, -132, 0.3], [316, -134, -0.4], [309, -142, -0.2], [315, -149, 0.5]]) drawBone(ctx, x, y, 5, 2.6, a);
    box(ctx, 294, -168, 34, 6, 2, RUST.base);
    // the tape, all the way from the tail to the nose
    const sag = Math.sin(frame * 0.03) * 1.5;
    ctx.strokeStyle = '#C9921E';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(40, -106);
    ctx.quadraticCurveTo(240, -88 + sag, 424, -110);
    ctx.stroke();
    ctx.strokeStyle = '#FFD24A';
    ctx.lineWidth = 6.4;
    ctx.stroke();
    ctx.strokeStyle = '#5A3A10';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 1; i < 40; i += 1) {
        const u = i / 40;
        const x = (1 - u) * (1 - u) * 40 + 2 * u * (1 - u) * 240 + u * u * 424;
        const y = (1 - u) * (1 - u) * -106 + 2 * u * (1 - u) * (-88 + sag) + u * u * -110;
        ctx.moveTo(x, y - 3);
        ctx.lineTo(x, y + (i % 5 ? 0 : 3));
    }
    ctx.stroke();
    box(ctx, 28, -118, 24, 23, 6, INK);
    box(ctx, 29, -118, 20, 20, 5, RUST.base);
    ell(ctx, 39, -108, 5.5, 5.5, '#FFD24A');
}

function drawDachshundHead(ctx, frame) {
    // neck, then a long proud face looking at us sideways, the end of the tape in its teeth
    limb(ctx, RED, 384, -72, 17, 398, -112, 13);
    box(ctx, 380, -101, 32, 8, 4, FOREST.base);
    ell(ctx, 401, -89, 4.6, 4.6, '#FFD24A');
    ctx.save();
    ctx.translate(400, -124);
    ctx.rotate(Math.sin(frame * 0.025) * 0.05 - 0.06);
    form(ctx, RED, [[-20, -6], [-14, -22], [6, -25], [22, -14], [46, -8], [58, 0], [56, 10], [36, 15], [6, 17], [-16, 12]]);
    soft(ctx, [[26, 2], [44, -4], [57, 1], [55, 10], [38, 14], [24, 12]], TAN.base);
    bow(ctx, 26, 10, 40, 13, 55, 7, RED.dark, 2);
    poly(ctx, [[40, 9], [53, 6], [55, 23], [43, 25]], '#C9921E');
    poly(ctx, [[41, 9], [51, 7], [53, 21], [43, 23]], '#FFD24A');
    line(ctx, [[42, 17], [47, 16]], '#5A3A10', 1.2);
    nose(ctx, 57, -3, 13);
    eye(ctx, 15, -8, 6.4, { look: [-0.7, 0.35], lid: 0.38, fur: RED.dark, shut: blink(frame, 1) });
    ell(ctx, 15, -20, 5, 2.4, TAN.light, 0.2);
    const flop = Math.sin(frame * 0.05) * 1.6;
    form(ctx, tone(RED.dark, '#4E1E10', RED.base), [[-14, -20], [-1, -18], [3, 0], [2 + flop, 24], [-10 + flop, 33], [-22 + flop, 22], [-22, -4]]);
    ctx.restore();
}

/* 2. The shepherd and the motorbike. Ground at 0, the bike between -150 and 150. */

function drawShepherd(ctx, frame) {
    const pull = Math.sin(frame * 0.09);
    const tug = Math.max(0, pull) * 4;
    ctx.lineCap = 'round';
    // legs behind the bike
    limb(ctx, JEANS, -26, -86, 21, -38, -14, 14);
    limb(ctx, JEANS, 26, -86, 21, 36, -14, 14);
    foot(ctx, TAN, -42, -2, 36, 0);
    foot(ctx, TAN, 40, -2, 36, 0);
    // a bushy tail
    const wag = Math.sin(frame * 0.13) * 10;
    form(ctx, COAL, [[-34, -86], [-60, -88], [-88 - wag * 0.4, -112 + wag], [-104 - wag * 0.4, -146 + wag], [-90, -146 + wag], [-72, -118], [-36, -108]]);
    // a barrel of a chest in a denim shirt
    form(ctx, DENIM, [[-46, -88], [-54, -130], [-64, -176], [-40, -198], [0, -202], [42, -198], [66, -176], [54, -130], [46, -88], [0, -80]], 0.94);
    soft(ctx, [[-20, -204], [0, -200], [20, -204], [14, -176], [2, -152], [-2, -152], [-14, -176]], SAND.base);
    tufts(ctx, SAND.light, 13, -186, -13, -186, 15, 4);
    line(ctx, [[-20, -202], [-2, -154], [0, -92]], DENIM.dark, 3);
    line(ctx, [[20, -202], [2, -154]], DENIM.dark, 3);
    poly(ctx, [[-22, -208], [-34, -190], [-16, -176]], DENIM.light);
    poly(ctx, [[22, -208], [34, -190], [16, -176]], DENIM.light);
    box(ctx, 20, -164, 24, 22, 3, DENIM.dark);
    box(ctx, 21, -165, 21, 19, 3, DENIM.base);
    line(ctx, [[28, -160], [28, -176]], '#FFD24A', 4);
    for (const y of [-138, -118]) ell(ctx, 6, y, 2.4, 2.4, CREAM.base);
    // the arm that scratches the back of the head
    limb(ctx, DENIM, 54, -178, 19, 92, -186, 15);
    limb(ctx, TAN, 92, -188, 12, 50 + pull * 1.5, -238, 9.5);
    limb(ctx, DENIM, 92, -190, 15.5, 86, -201, 15);
    drawShepherdHead(ctx, frame);
    mitt(ctx, TAN, 43 + pull * 3, -245 + pull * 1.5, 13, -2.7);
    return tug;
}

function drawShepherdHead(ctx, frame) {
    ctx.save();
    ctx.translate(-2, -232);
    ctx.rotate(-0.1 + Math.sin(frame * 0.03) * 0.03);
    // tall ears, the tip of one has given up
    form(ctx, COAL, [[-38, -14], [-42, -40], [-36, -72], [-36, -72], [-16, -48], [-8, -26]]);
    soft(ctx, [[-32, -22], [-34, -42], [-33, -60], [-33, -60], [-20, -44], [-14, -28]], '#B47A68');
    form(ctx, COAL, [[38, -14], [44, -38], [40, -58], [20, -56], [10, -28]]);
    soft(ctx, [[32, -22], [36, -38], [32, -50], [22, -44], [16, -28]], '#B47A68');
    form(ctx, COAL, [[18, -56], [30, -64], [44, -58], [52, -36], [52, -36], [36, -44]]);
    // cheeks and skull
    form(ctx, TAN, [[-40, -6], [-34, -32], [0, -42], [34, -32], [40, -6], [32, 16], [14, 26], [-14, 26], [-32, 16]], 0.95);
    tufts(ctx, TAN.dark, 35, 14, 40, -10, 9, 3);
    tufts(ctx, TAN.base, -40, -10, -34, 14, 9, 3);
    // the dark cap, with a peak down the forehead
    soft(ctx, [[-34, -22], [-26, -40], [0, -46], [26, -40], [34, -22], [18, -22], [6, -12], [-6, -12], [-18, -22]], COAL.base);
    for (const m of [-1, 1]) ell(ctx, m * 15, -19, 6.5, 3.6, SAND.light, m * 0.35);
    const shut = blink(frame, 3);
    eye(ctx, -15, -7, 7, { look: [0.3, 0.75], lid: 0.32, fur: TAN.dark, slant: 0.12, shut });
    eye(ctx, 15, -7, 7, { look: [-0.1, 0.75], lid: 0.32, fur: TAN.dark, slant: -0.12, shut });
    // a long dark muzzle, and a tongue tip out for precision work
    form(ctx, COAL, [[-15, -4], [0, -10], [15, -4], [21, 14], [16, 30], [0, 35], [-16, 30], [-21, 14]], 0.94);
    soft(ctx, [[-9, -4], [0, -7], [9, -4], [8, 8], [-8, 8]], COAL.light);
    nose(ctx, 0, 10, 20);
    bow(ctx, 0, 18, 0, 22, 0, 24, INK, 2);
    bow(ctx, -13, 21, -6, 29, 0, 24, '#120C0E', 2.4);
    bow(ctx, 0, 24, 6, 29, 13, 20, '#120C0E', 2.4);
    soft(ctx, [[5, 25], [13, 23], [17, 31], [11, 36], [5, 32]], TONGUE);
    ctx.restore();
}

function drawBike(ctx, frame, tug) {
    ctx.lineCap = 'round';
    for (const x of [-104, 104]) {
        ell(ctx, x, -43, 43, 43, RUBBER.dark);
        ell(ctx, x - 1, -44, 39, 39, RUBBER.base);
        ell(ctx, x, -43, 30, 30, '#C9B79A');
        ell(ctx, x, -43, 26.5, 26.5, '#5F4A44');
        ctx.strokeStyle = STEEL.base;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 9; i += 1) {
            const a = (i / 9) * Math.PI;
            ctx.moveTo(x - Math.cos(a) * 27, -43 - Math.sin(a) * 27);
            ctx.lineTo(x + Math.cos(a) * 27, -43 + Math.sin(a) * 27);
        }
        ctx.stroke();
        ell(ctx, x, -43, 8, 8, STEEL.dark);
        ell(ctx, x - 1, -44, 5, 5, STEEL.light);
    }
    // frame, fork, exhaust
    line(ctx, [[-104, -43], [-50, -88], [58, -96], [38, -34], [-34, -30], [-104, -43]], COAL.dark, 8);
    line(ctx, [[104, -43], [70, -118]], STEEL.dark, 9);
    line(ctx, [[102, -45], [68, -118]], STEEL.light, 4);
    line(ctx, [[20, -44], [2, -24], [-60, -22], [-134, -30]], STEEL.dark, 12);
    line(ctx, [[20, -46], [2, -26], [-60, -24], [-133, -32]], STEEL.light, 6);
    // the engine: a crankcase and a finned cylinder
    form(ctx, STEEL, [[-34, -26], [-36, -56], [-10, -64], [22, -62], [36, -46], [30, -24], [0, -18]]);
    ell(ctx, 4, -40, 13, 13, STEEL.dark);
    ell(ctx, 3, -41, 10, 10, STEEL.base);
    for (let i = 0; i < 5; i += 1) box(ctx, -18 + i * 0.8, -68 - i * 6, 36 - i * 1.6, 4, 2, i % 2 ? STEEL.dark : STEEL.light);
    // fenders, seat, tank
    ctx.strokeStyle = MUSTARD.dark;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.arc(-104, -43, 49, Math.PI * 1.02, Math.PI * 1.78);
    ctx.moveTo(104 + Math.cos(Math.PI * 1.25) * 49, -43 + Math.sin(Math.PI * 1.25) * 49);
    ctx.arc(104, -43, 49, Math.PI * 1.25, Math.PI * 1.9);
    ctx.stroke();
    ctx.strokeStyle = MUSTARD.base;
    ctx.lineWidth = 6;
    ctx.stroke();
    form(ctx, LIVER, [[-104, -104], [-84, -112], [-44, -100], [-16, -106], [-12, -94], [-50, -84], [-96, -90]]);
    form(ctx, MUSTARD, [[-20, -92], [-14, -116], [20, -128], [56, -120], [70, -102], [50, -92], [10, -88]]);
    ell(ctx, 16, -114, 20, 4, MUSTARD.light, -0.2);
    box(ctx, 14, -132, 14, 7, 3, STEEL.light);
    // the lamp and the bars
    line(ctx, [[70, -118], [64, -140], [38, -146]], STEEL.dark, 6);
    line(ctx, [[69, -119], [63, -141], [38, -147]], STEEL.light, 3);
    line(ctx, [[44, -146], [28, -144]], INK, 9);
    ell(ctx, 88, -116, 16, 14, STEEL.dark);
    ell(ctx, 87, -117, 13, 11, STEEL.base);
    ell(ctx, 100, -116, 5, 13, '#FFE9AE');
    // a spring that has come loose: it bobs, he has not noticed
    const bob = Math.sin(frame * 0.11) * 3;
    ctx.strokeStyle = STEEL.light;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= 40; i += 1) {
        const u = i / 40;
        ctx.lineTo(-62 - u * 16 + Math.cos(u * 34) * 6, -110 - u * (32 + bob) + Math.sin(u * 34) * 3);
    }
    ctx.stroke();
    // the plunger: wrong tool, full confidence
    const px = -2;
    const py = -52 - tug * 0.5;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(-0.42);
    line(ctx, [[0, -14 - tug], [0, -104 - tug]], WOOD.dark, 9);
    line(ctx, [[-1, -14 - tug], [-1, -104 - tug]], WOOD.light, 5);
    form(ctx, RUST, [[-26, 2], [-26, 2], [-24, -14 - tug], [-9, -24 - tug], [9, -24 - tug], [24, -14 - tug], [26, 2], [26, 2]]);
    box(ctx, -28, -3, 56, 8, 4, RUST.dark);
    ell(ctx, -9, -12 - tug, 4, 6, RUST.light, 0.5);
    ctx.restore();
    // his other arm, sleeve rolled, on the handle
    const hx = px - Math.sin(0.42) * (84 + tug);
    const hy = py - Math.cos(0.42) * (84 + tug);
    limb(ctx, DENIM, -54, -178, 19, -86, -146, 16);
    limb(ctx, TAN, -84, -142, 13, hx - 6, hy + 2, 10);
    limb(ctx, DENIM, -88, -150, 16.5, -80, -140, 16);
    line(ctx, [[-90, -128], [-68, -146]], DENIM.light, 5);
    mitt(ctx, TAN, hx, hy, 14, 0.2);
}

function drawToolbox(ctx) {
    shade(ctx, 0, 0, 52, 6);
    box(ctx, -34, -34, 68, 34, 4, FOREST.dark);
    box(ctx, -34, -34, 62, 31, 4, FOREST.base);
    box(ctx, -37, -40, 74, 9, 3, FOREST.light);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -40, 13, Math.PI, TAU);
    ctx.stroke();
    box(ctx, -6, -33, 12, 9, 2, '#FFD24A');
}

// The right tool, in plain sight.
function drawWrench(ctx, x, y, turn, k) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.scale(k, k);
    for (const [t, s] of [[STEEL.dark, 0], [STEEL.light, 1.4]]) {
        line(ctx, [[-22, -s], [22, -s]], t, 8 - s * 1.6);
        ctx.lineWidth = 7 - s * 1.6;
        ctx.beginPath();
        ctx.arc(30, -s, 9, 0.7, TAU - 0.7);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(-29, -s, 7, 0, TAU);
        ctx.stroke();
    }
    ctx.restore();
}

function drawWorkshop(ctx, frame) {
    shade(ctx, 0, 0, 165, 11, 0.36);
    const tug = drawShepherd(ctx, frame);
    drawBike(ctx, frame, tug);
}

/* 3. The chihuahua and the pickup's wheels. */

function drawChihuahua(ctx, frame) {
    // one press every 6 seconds: wait, push, tremble, lower
    const t = ((frame + 130) % 360) / 360;
    const ease = (v) => v * v * (3 - 2 * v);
    const up = t < 0.2 ? 0 : t < 0.42 ? ease((t - 0.2) / 0.22) : t < 0.72 ? 1 : t < 0.9 ? 1 - ease((t - 0.72) / 0.18) : 0;
    const shake = up > 0.05 ? Math.sin(frame * 0.9) * 0.7 * up : 0;
    const bar = lerp(-62, -128, up) + shake;
    shade(ctx, 0, 1, 62, 7, 0.34);
    shade(ctx, -118, 3, 40, 5, 0.2);
    shade(ctx, 118, 3, 40, 5, 0.2);
    ctx.lineCap = 'round';
    // whip of a tail
    const wag = Math.sin(frame * 0.2) * 5;
    bow(ctx, 10, -22, 36, -20, 38 + wag, -44, SAND.dark, 5);
    // legs, planted wide
    for (const m of [-1, 1]) {
        limb(ctx, SAND, m * 9, -24, 9, m * 19, -8, 5);
        foot(ctx, CREAM, m * 21, 1, 17, m * 0.6);
    }
    form(ctx, SAND, [[-13, -20], [-19, -40], [-17, -56], [0, -60], [17, -56], [19, -40], [13, -20], [0, -15]]);
    soft(ctx, [[-10, -54], [0, -58], [10, -54], [9, -38], [0, -32], [-9, -38]], CREAM.base);
    box(ctx, -17, -31, 34, 10, 4, LIVER.dark);
    box(ctx, -6, -33, 12, 14, 3, '#FFD24A');
    box(ctx, -3, -30, 6, 8, 2, LIVER.dark);
    // the bar bends under the wheels
    const dip = 9 + up * 5;
    ctx.beginPath();
    ctx.moveTo(-128, bar + dip);
    ctx.quadraticCurveTo(0, bar - dip, 128, bar + dip);
    ctx.strokeStyle = STEEL.dark;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = STEEL.light;
    ctx.lineWidth = 3;
    ctx.stroke();
    for (const m of [-1, 1]) {
        const ex = m * lerp(30, 29, up);
        const ey = lerp(-42, -84, up);
        limb(ctx, SAND, m * 15, -52, 7.6, ex, ey, 6);
        // the smallest biceps in town
        ell(ctx, m * lerp(23, 26, up), lerp(-50, -70, up), 6, 5, SAND.base, m * 0.8);
        limb(ctx, SAND, ex, ey, 6, m * 27, bar + 4, 4.6);
        mitt(ctx, CREAM, m * 27, bar + 0.5, 6.4, -TAU / 4);
    }
    for (const m of [-1, 1]) wheel(ctx, m * 118, bar + dip - 1, 44, m * 0.2);
    // the head: mostly ears and determination
    ctx.save();
    ctx.translate(0, -76 + up * 2);
    ctx.scale(1.14, 1.14);
    for (const m of [-1, 1]) {
        ctx.save();
        ctx.scale(m, 1);
        ctx.rotate(up * 0.22 + Math.sin(frame * 0.04) * 0.02);
        form(ctx, SAND, [[12, -12], [19, -34], [40, -44], [40, -44], [40, -24], [24, -2]], 0.93, -m, -1);
        soft(ctx, [[17, -13], [22, -29], [35, -38], [35, -38], [34, -24], [24, -8]], '#D98C74');
        ctx.restore();
    }
    form(ctx, SAND, [[-24, -6], [-19, -24], [0, -28], [19, -24], [24, -6], [15, 8], [0, 13], [-15, 8]], 0.95, -1, -1);
    for (const m of [-1, 1]) eye(ctx, m * 11, -4, 7, { look: [0, -0.1], lid: 0.36, slant: m * -0.42, fur: SAND.dark, iris: '#4A2A18', shut: up > 0.1 && up < 0.95 && t < 0.5 });
    soft(ctx, [[-8, 1], [0, -2], [8, 1], [8, 9], [0, 13], [-8, 9]], CREAM.base);
    nose(ctx, 0, 1.6, 8);
    if (up > 0.1) {
        // clenched teeth
        box(ctx, -6, 6.4, 12, 5, 2, INK);
        box(ctx, -5, 7.2, 10, 3.4, 1, '#FFFFFF');
        line(ctx, [[-1.7, 7.2], [-1.7, 10.4]], INK, 0.8);
        line(ctx, [[1.7, 7.2], [1.7, 10.4]], INK, 0.8);
    } else bow(ctx, -5, 10, 0, 6.5, 5, 10, INK, 1.7);
    // brows like two angry caterpillars, under a headband
    for (const m of [-1, 1]) line(ctx, [[m * 3.4, -9], [m * 17, -14.5]], '#5B3218', 4.4);
    soft(ctx, [[-21, -19], [0, -25], [21, -19], [20, -14], [18, -13], [0, -19], [-18, -13], [-20, -14]], RUST.base);
    ctx.restore();
    // sweat, once in a while
    for (const [k, m] of [[0, -1], [0.33, 1], [0.66, -1]]) {
        const u = (frame / 90 + k) % 1;
        if (up > 0.5) ell(ctx, m * (32 + u * 22), -92 - Math.sin(u * Math.PI) * 14 + u * 20, 2.2, 3.2, `rgba(190, 226, 244, ${0.9 - u * 0.8})`);
    }
}

/* 4. The pickup on blocks: the hound at the wheel, the fan, and the one asleep underneath. Ground at 0. */

function drawPickup(ctx, frame) {
    shade(ctx, 0, 0, 235, 14, 0.4);
    poly(ctx, [[-205, -72], [212, -72], [196, -4], [-190, -4]], '#231A1D');
    drawSleeper(ctx, frame);
    // blocks where the wheels should be
    for (const x of [-150, 146]) {
        for (const [dx, y] of [[-30, -24], [2, -24], [-14, -48], [-14, -70]]) {
            box(ctx, x + dx, y, 30, 23, 1.5, '#7C7674');
            box(ctx, x + dx, y, 27, 20, 1.5, '#A39C96');
            box(ctx, x + dx + 5, y + 6, 7, 9, 1, '#5E5856');
            box(ctx, x + dx + 16, y + 6, 7, 9, 1, '#5E5856');
        }
    }
    // the body, in tired blue with rust coming through
    form(ctx, DENIM, [[-236, -78], [-240, -120], [-226, -150], [-180, -160], [-100, -164], [-90, -164], [-60, -78], [-60, -70], [-236, -70]], 0.97);
    poly(ctx, [[-112, -72], [-112, -164], [-82, -238], [-70, -246], [36, -246], [46, -238], [46, -72]], DENIM.dark);
    poly(ctx, [[-109, -76], [-109, -164], [-79, -236], [-68, -243], [34, -243], [42, -236], [42, -76]], DENIM.base);
    poly(ctx, [[-84, -226], [-68, -239], [30, -239], [38, -232], [-80, -232]], DENIM.light);
    box(ctx, 44, -158, 194, 88, 6, DENIM.dark);
    box(ctx, 44, -158, 188, 82, 6, DENIM.base);
    box(ctx, 40, -166, 202, 12, 5, DENIM.light);
    box(ctx, 64, -138, 158, 5, 2, DENIM.dark);
    box(ctx, -240, -84, 482, 13, 6, STEEL.dark);
    box(ctx, -240, -86, 482, 8, 4, STEEL.light);
    // empty arches with a bare hub
    for (const x of [-150, 146]) {
        ctx.fillStyle = DENIM.dark;
        ctx.beginPath();
        ctx.arc(x, -78, 58, Math.PI, TAU);
        ctx.fill();
        ctx.fillStyle = '#1E1719';
        ctx.beginPath();
        ctx.arc(x, -76, 48, Math.PI, TAU);
        ctx.fill();
        ell(ctx, x, -86, 17, 17, STEEL.dark);
        ell(ctx, x - 1, -87, 13, 13, RUST.dark);
        ell(ctx, x - 1, -87, 5, 5, STEEL.base);
    }
    for (const [x, y, rx, ry] of [[-216, -100, 11, 6], [-206, -92, 14, 5], [88, -98, 9, 5], [78, -92, 14, 5], [28, -92, 10, 6], [-72, -90, 8, 4]]) ell(ctx, x, y, rx, ry, '#A2583A');
    // a headlight held on with tape
    ell(ctx, -232, -126, 10, 16, STEEL.dark);
    ell(ctx, -234, -127, 7, 12, '#FFE9AE');
    line(ctx, [[-238, -114], [-222, -138]], '#D8D3C8', 5);
    // the door and its window
    ctx.strokeStyle = DENIM.dark;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-92, -162);
    ctx.lineTo(-92, -80);
    ctx.moveTo(34, -230);
    ctx.lineTo(34, -80);
    ctx.stroke();
    box(ctx, 8, -146, 20, 6, 3, STEEL.light);
    poly(ctx, [[-96, -164], [-72, -228], [24, -228], [24, -164]], '#2C2024');
    poly(ctx, [[-10, -164], [6, -228], [18, -228], [2, -164]], 'rgba(255, 210, 160, 0.12)');
    drawHound(ctx, frame);
    drawFan(ctx, frame);
}

function drawHound(ctx, frame) {
    const bounce = Math.sin(frame * 0.07) * 1.6;
    const flap = (k) => Math.sin(frame * 0.24 - k) * 5;
    // shoulders in the window
    form(ctx, LIVER, [[-70, -164], [-66, -190], [-46, -206], [-10, -204], [10, -186], [14, -164], [14, -164], [-70, -164]]);
    ctx.save();
    ctx.translate(-66, -204 + bounce);
    ctx.rotate(-0.08 + Math.sin(frame * 0.02) * 0.03);
    // the far ear, flat out in the wind
    form(ctx, tone(LIVER.dark, '#351C13', LIVER.base), [[8, -22], [32, -38 + flap(1)], [66, -44 + flap(1.8)], [94, -36 + flap(2.6)], [84, -22 + flap(2.4)], [46, -16 + flap(1.4)], [14, -6]]);
    // a long face pointing into the wind
    form(ctx, LIVER, [[22, 4], [24, -18], [8, -34], [-14, -32], [-30, -16], [-62, -10], [-74, 0], [-72, 14], [-50, 22], [-20, 24], [8, 24]], 0.95);
    soft(ctx, [[-28, -6], [-58, -8], [-74, 1], [-71, 14], [-50, 20], [-26, 18], [-18, 8]], SAND.base);
    // jowl, open grin, tongue in the wind
    soft(ctx, [[-62, 14], [-40, 14], [-16, 12], [-16, 24], [-34, 31], [-56, 26]], '#5A1F24');
    const t1 = flap(0.6);
    soft(ctx, [[-52, 20], [-34, 18], [-12, 26 + t1 * 0.3], [10, 34 + t1], [6, 42 + t1], [-16, 38 + t1 * 0.5], [-46, 30]], TONGUE);
    bow(ctx, -44, 25, -20, 29, 2, 38 + t1, '#C2505C', 1.8);
    form(ctx, SAND, [[-74, 2], [-58, -4], [-34, 0], [-18, 8], [-22, 20], [-38, 21], [-54, 16], [-70, 14]]);
    for (const [x, y] of [[-52, 7], [-46, 12], [-42, 5]]) ell(ctx, x, y, 1.3, 1.3, SAND.dark);
    nose(ctx, -72, -3, 18);
    // sunglasses with the sunset in them
    line(ctx, [[-18, -17], [16, -14]], INK, 4);
    soft(ctx, [[-42, -20], [-14, -22], [-10, -8], [-18, 3], [-32, 2], [-42, -8]], '#1A1518');
    soft(ctx, [[-38, -17], [-18, -18], [-16, -10], [-22, -7], [-34, -9]], RUST.base);
    soft(ctx, [[-36, -16], [-28, -17], [-32, -10], [-36, -11]], '#FFD08A');
    ell(ctx, -45, -15, 5, 8, '#1A1518', 0.1);
    // the near ear
    form(ctx, LIVER, [[4, -24], [18, -26], [46, -20 + flap(0.8)], [80, -20 + flap(1.6)], [112, -6 + flap(2.6)], [104, 8 + flap(2.4)], [70, 6 + flap(1.5)], [32, 2 + flap(0.6)], [8, -4]]);
    ctx.restore();
    // elbow on the door, one paw hanging out
    limb(ctx, LIVER, -8, -170, 12, -58, -163, 11);
    limb(ctx, LIVER, -58, -163, 11, -70, -146, 9);
    mitt(ctx, SAND, -72, -139, 11, TAU / 4);
}

function drawFan(ctx, frame) {
    const x = -196;
    const y = -204;
    line(ctx, [[x, -4], [x, y]], INK, 8);
    line(ctx, [[x - 1, -4], [x - 1, y]], STEEL.base, 3.5);
    ell(ctx, x, -4, 34, 8, INK);
    ell(ctx, x - 1, -6, 30, 6, COAL.light);
    box(ctx, x - 26, y - 10, 28, 20, 7, COAL.base);
    ell(ctx, x + 4, y, 16, 42, 'rgba(40, 32, 34, 0.35)');
    // blurred blades: a slow turn reads as a fast one
    for (let i = 0; i < 4; i += 1) {
        const a = frame * 0.11 + (i / 4) * TAU;
        ell(ctx, x + 4 + Math.cos(a) * 7, y + Math.sin(a) * 19, 6, 15, 'rgba(230, 214, 190, 0.6)', -Math.cos(a) * 0.5);
    }
    ctx.strokeStyle = STEEL.light;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.ellipse(x + 4, y, 17, 43, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(x + 7, y, 11, 29, 0, 0, TAU);
    ctx.ellipse(x + 8, y, 5, 14, 0, 0, TAU);
    ctx.stroke();
    ell(ctx, x + 9, y, 4, 7, RUST.base);
    // moving air
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 5; i += 1) {
        const u = (frame * 0.014 + i * 0.37) % 1;
        ctx.strokeStyle = `rgba(255, 246, 228, ${Math.sin(u * Math.PI) * 0.65})`;
        const ax = x + 26 + u * 26;
        const ay = y - 28 + i * 13;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(ax + 9, ay - 4, ax + 18, ay);
        ctx.quadraticCurveTo(ax + 25, ay + 3, ax + 31, ay);
        ctx.stroke();
    }
}

function drawSleeper(ctx, frame) {
    const breath = Math.sin(frame * 0.03);
    // a big soft heap in the dark
    soft(ctx, [[-104, -2], [-98, -34], [-60, -48 - breath * 2], [0, -56 - breath * 3], [70, -44 - breath * 2], [98, -2]], '#4A403E');
    tufts(ctx, '#4A403E', -80, -40, 70, -48, 8, 12);
    // the snout and a tongue that gave up
    soft(ctx, [[-104, -8], [-98, -34], [-74, -40 - breath], [-46, -30], [-40, -4], [-70, 3]], SHAG.dark);
    for (const [x, y, r] of [[-100, -8, 10], [-88, -4, 10], [-60, -4, 10], [-47, -8, 10]]) ell(ctx, x, y, r, r * 0.9, SHAG.dark);
    soft(ctx, [[-100, -10], [-94, -32], [-74, -38 - breath], [-54, -30], [-46, -10], [-74, -4]], SHAG.base);
    for (const [x, y, r] of [[-97, -10, 8], [-86, -7, 8], [-62, -7, 8], [-50, -10, 8]]) ell(ctx, x, y, r, r * 0.86, SHAG.base);
    // long strands fall to both sides of the nose, and nobody has seen his eyes in years
    ctx.lineCap = 'round';
    for (const [x, y, w] of [[-104, -10, 5], [-95, -13, 5], [-46, -10, 5], [-55, -13, 5]]) bow(ctx, -75 + (x + 75) * 0.15, -38 - breath, x, -36, x, y, SHAG.light, w);
    for (const [x, y] of [[-99, -16], [-51, -16]]) bow(ctx, -75 + (x + 75) * 0.2, -35 - breath, x, -33, x, y, SHAG.dark, 1.4);
    soft(ctx, [[-84, -6], [-68, -6], [-66, 4], [-72, 14], [-84, 14], [-88, 4]], '#C2505C');
    soft(ctx, [[-83, -6], [-69, -6], [-68, 3], [-74, 11], [-84, 11], [-86, 3]], TONGUE);
    nose(ctx, -75, -17, 21);
    // two back paws, soles to the world; one runs in a dream
    const dream = Math.sin(frame * 0.012) > 0.1 ? Math.sin(frame * 0.32) * 0.24 : 0;
    for (const [x, kick, k] of [[8, 0.12, 1], [52, -0.16 + dream, 1.05]]) {
        ctx.save();
        ctx.translate(x, -4);
        ctx.rotate(kick);
        ctx.scale(k, k);
        tufts(ctx, SHAG.dark, -17, 0, -15, -36, 6, 4);
        tufts(ctx, SHAG.dark, 15, -36, 17, 0, 6, 4);
        form(ctx, SHAG, [[-17, 2], [-20, -24], [-16, -46], [0, -52], [16, -46], [20, -24], [17, 2]]);
        ell(ctx, 0, -20, 9.5, 8, '#54403F');
        for (const [dx, dy] of [[-11, -33], [-4, -40], [5, -40], [12, -33]]) ell(ctx, dx, dy, 3.8, 4.8, '#54403F');
        ctx.restore();
    }
}

// The snores, drawn after everything near them.
function drawSnores(ctx, frame) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i += 1) {
        const u = (frame * 0.0042 + i / 3) % 1;
        const s = 4 + u * 8;
        const x = -96 - u * 34 + Math.sin(u * 7 + i) * 5;
        const y = -34 - u * 74;
        line(ctx, [[x - s, y - s], [x + s, y - s], [x - s, y + s], [x + s, y + s]], `rgba(255, 241, 222, ${Math.sin(u * Math.PI) * 0.95})`, 2 + u * 1.6);
    }
}

/* 5. The bulldog and the steak. The bulldog stands at 60, the grill at -80; ground at 0. */

function drawBulldog(ctx, frame, arc) {
    const breath = Math.sin(frame * 0.04) * 1.5;
    shade(ctx, 0, 0, 78, 10, 0.38);
    ctx.lineCap = 'round';
    // a stub that thinks it is a tail
    const wag = Math.sin(frame * 0.24) * 5;
    limb(ctx, FAWN, 48, -62, 9, 66, -74 + wag, 6);
    for (const m of [-1, 1]) {
        limb(ctx, FAWN, m * 34, -52, 25, m * 38, -14, 17);
        foot(ctx, CREAM, m * 42, 0, 42, 0);
    }
    // more chest than dog
    form(ctx, FAWN, [[-44, -34], [-58, -74], [-86, -120], [-84, -172], [-48, -192], [48, -192], [84, -172], [86, -120], [58, -74], [44, -34], [0, -26]], 0.95);
    soft(ctx, [[-50, -178], [0, -186], [50, -178], [44, -136], [0, -118], [-44, -136]], CREAM.base);
    // the apron, tied on with hope
    line(ctx, [[-34, -138], [-46, -180]], FOREST.dark, 6);
    line(ctx, [[34, -138], [46, -180]], FOREST.dark, 6);
    line(ctx, [[-68, -84], [68, -84]], FOREST.dark, 6);
    form(ctx, FOREST, [[-38, -142], [-38, -142], [0, -136], [38, -142], [38, -142], [46, -96], [60, -80], [56, -24], [48, -18], [0, -14], [-48, -18], [-56, -24], [-60, -80], [-46, -96]], 0.96);
    ctx.fillStyle = CREAM.base;
    drawBone(ctx, 0, -106 - breath * 0.3, 17, 7, -0.35);
    box(ctx, -26, -70, 52, 30, 6, FOREST.dark);
    box(ctx, -25, -70, 49, 27, 6, FOREST.base);
    // right paw on the hip
    limb(ctx, FAWN, 72, -156, 25, 98, -112, 18);
    limb(ctx, FAWN, 97, -110, 18, 70, -80, 13);
    mitt(ctx, CREAM, 66, -78, 15, 2.7);
    drawBulldogHead(ctx, frame, arc);
}

function drawBulldogHead(ctx, frame, arc) {
    ctx.save();
    ctx.translate(-4, -204 + Math.sin(frame * 0.04) * 1.5);
    ctx.rotate(-0.05 - arc * 0.05);
    // a bandana where a neck would be
    form(ctx, RUST, [[-60, 22], [-40, 36], [0, 44], [40, 36], [60, 22], [54, 40], [22, 54], [0, 74], [-22, 54], [-54, 40]]);
    for (const [x, y] of [[-34, 40], [-14, 50], [8, 52], [28, 44], [0, 62]]) ell(ctx, x, y, 2.6, 2.6, CREAM.base);
    // small folded ears
    for (const m of [-1, 1]) {
        const t = m < 0 ? LIVER : FAWN;
        form(ctx, t, [[m * 34, -40], [m * 54, -54], [m * 72, -42], [m * 70, -22], [m * 58, -26], [m * 46, -22]]);
        soft(ctx, [[m * 44, -40], [m * 56, -47], [m * 66, -38], [m * 58, -34]], t.dark);
    }
    form(ctx, FAWN, [[-66, 4], [-58, -34], [-32, -50], [0, -46], [32, -50], [58, -34], [66, 4], [60, 32], [34, 44], [-34, 44], [-60, 32]], 0.955);
    // one brown patch, a pale blaze
    soft(ctx, [[-12, -30], [-34, -44], [-56, -30], [-60, -4], [-40, 8], [-16, 4]], LIVER.base);
    soft(ctx, [[-7, -46], [7, -46], [10, -20], [8, 0], [-8, 0], [-10, -20]], CREAM.base);
    // small steady eyes that follow the steak
    const look = [-0.6, 0.3 - arc * 1.1];
    const shut = blink(frame, 5);
    eye(ctx, -29, -10, 8.4, { look, lid: 0.3, slant: 0.24, fur: LIVER.dark, shut });
    eye(ctx, 29, -10, 8.4, { look, lid: 0.3, slant: -0.24, fur: FAWN.dark, shut });
    // worry lines, all of them permanent
    for (const m of [-1, 1]) {
        bow(ctx, m * 10, -30, m * 22, -36, m * 42, -26, m < 0 ? LIVER.dark : FAWN.dark, 4.6);
        bow(ctx, m * 14, -39, m * 24, -44, m * 36, -38, m < 0 ? LIVER.dark : FAWN.dark, 2.6);
        bow(ctx, m * 40, 6, m * 50, 2, m * 54, -6, m < 0 ? LIVER.dark : FAWN.dark, 2.4);
    }
    // the lower jaw first: it is ahead of everything else
    form(ctx, CREAM, [[-36, 18], [36, 18], [42, 34], [28, 50], [0, 54], [-28, 50], [-42, 34]], 0.94);
    soft(ctx, [[-32, 20], [32, 20], [30, 32], [0, 36], [-30, 32]], '#4A1D22');
    // jowls like two saddlebags
    for (const m of [-1, 1]) {
        form(ctx, CREAM, [[0, -2], [m * 22, -4], [m * 44, 8], [m * 52, 28], [m * 42, 42], [m * 26, 36], [m * 12, 24], [0, 22]], 0.93, -1.5, -1.5);
        for (const [x, y] of [[20, 12], [28, 18], [31, 10]]) ell(ctx, m * x, y, 1.5, 1.5, CREAM.dark);
    }
    // two teeth from below, proudly over the lip
    for (const m of [-1, 1]) poly(ctx, [[m * 11, 34], [m * 21, 35], [m * 17, 19]], '#FFFFFF');
    bow(ctx, -26, 36, 0, 32, 26, 36, CREAM.dark, 2);
    nose(ctx, 0, 2, 26);
    bow(ctx, 0, 11, 0, 18, 0, 22, INK, 2.2);
    ctx.restore();
}

// How high the steak is (0..1), and how far through its flip.
function flip(frame) {
    const t = ((frame + 8) % 280) / 280;
    if (t < 0.36 || t > 0.7) return { high: 0, turn: t > 0.7 ? 1 : 0, dip: t > 0.28 && t < 0.36 ? (t - 0.28) / 0.08 : 0 };
    const u = (t - 0.36) / 0.34;
    return { high: 4 * u * (1 - u), turn: u, dip: 0 };
}

function drawGrill(ctx, frame, high) {
    shade(ctx, 0, 0, 58, 8, 0.38);
    line(ctx, [[-22, -62], [-40, -3]], INK, 6);
    line(ctx, [[22, -62], [40, -3]], INK, 6);
    line(ctx, [[-30, -28], [30, -28]], STEEL.dark, 4);
    ell(ctx, 40, -8, 9, 9, RUBBER.dark);
    ell(ctx, 40, -8, 4, 4, STEEL.base);
    // the kettle, with the fire showing over the edge
    ctx.fillStyle = COAL.dark;
    ctx.beginPath();
    ctx.ellipse(0, -100, 62, 48, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = COAL.base;
    ctx.beginPath();
    ctx.ellipse(-3, -101, 55, 41, 0, 0.1, Math.PI);
    ctx.fill();
    ell(ctx, -26, -84, 12, 4, COAL.light, 0.6);
    const fire = 0.75 + Math.sin(frame * 0.07) * 0.12;
    ell(ctx, 0, -100, 62, 12, STEEL.dark);
    ell(ctx, 0, -101, 57, 9.5, `rgba(255, 128, 48, ${fire})`);
    ctx.strokeStyle = COAL.dark;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = -44; x <= 44; x += 11) {
        const h = Math.sqrt(1 - (x / 57) ** 2) * 9;
        ctx.moveTo(x - 3, -101 - h);
        ctx.lineTo(x + 3, -101 + h);
    }
    ctx.stroke();
    // flames lick up when the steak leaves
    for (let i = 0; i < 5; i += 1) {
        const h = (8 + high * 16) * (0.7 + 0.3 * Math.sin(frame * 0.1 + i * 2.2));
        const x = -36 + i * 18;
        soft(ctx, [[x - 7, -98], [x - 5, -98 - h * 0.6], [x + 2, -98 - h * 1.5], [x + 2, -98 - h * 1.5], [x + 7, -98 - h * 0.4], [x + 6, -98]], i % 2 ? '#FFC04D' : '#FF8A3A');
    }
}

// A steak with its own handle.
function drawSteak(ctx) {
    ctx.fillStyle = CREAM.dark;
    drawBone(ctx, 74, 1, 40, 11, 0);
    ctx.fillStyle = CREAM.base;
    drawBone(ctx, 73, -1, 40, 9.6, 0);
    soft(ctx, [[-88, -6], [-70, -28], [-20, -32], [36, -30], [62, -14], [62, 10], [38, 24], [-20, 26], [-72, 22]], '#F3D3B0');
    form(ctx, MEAT, [[-80, -4], [-64, -22], [-18, -26], [32, -24], [54, -10], [54, 8], [34, 18], [-20, 20], [-66, 16]], 0.96);
    ctx.lineCap = 'round';
    for (let i = 0; i < 5; i += 1) line(ctx, [[-56 + i * 22, 10], [-44 + i * 22, -15]], MEAT.dark, 5);
    bow(ctx, -62, -8, -40, -20, -14, -19, MEAT.light, 3);
}

function drawCookout(ctx, frame) {
    const { high, turn, dip } = flip(frame);
    // the smoke goes up behind it all
    for (let i = 0; i < 5; i += 1) {
        const u = (frame * 0.0036 + i / 5) % 1;
        ell(ctx, -94 + Math.sin(u * 5 + i) * 16 - u * 24, -116 - u * 210, 10 + u * 28, 9 + u * 22, `rgba(236, 222, 214, ${Math.sin(u * Math.PI) * 0.26})`);
    }
    ctx.save();
    ctx.translate(70, 0);
    drawBulldog(ctx, frame, high);
    ctx.restore();
    ctx.save();
    ctx.translate(-94, 0);
    drawGrill(ctx, frame, high);
    ctx.restore();
    const steak = -122 - high * 96;
    ctx.save();
    ctx.translate(-98, steak);
    ctx.rotate(-turn * TAU);
    ctx.scale(1, high > 0 ? 1 : 0.62);
    drawSteak(ctx);
    ctx.restore();
    // the left arm and the turner
    const hx = -34 + dip * 6;
    const hy = -140 + dip * 14 - high * 26;
    limb(ctx, STEEL, hx, hy, 3.4, hx - 50, hy + 22 - high * 8, 3);
    poly(ctx, [[hx - 44, hy + 14 - high * 8], [hx - 40, hy + 24 - high * 8], [hx - 88, hy + 36 - high * 10], [hx - 90, hy + 29 - high * 10]], STEEL.base);
    limb(ctx, FAWN, -4, -156, 25, -20 + dip * 4, -112 - high * 10, 17);
    limb(ctx, FAWN, -20 + dip * 4, -112 - high * 10, 17, hx, hy, 12);
    mitt(ctx, CREAM, hx - 1, hy, 15, 2.8);
}

/* 6. The sofa, and the pup who has never seen it before. Ground at 0. */

function drawSofa(ctx, frame) {
    shade(ctx, 0, 0, 104, 9, 0.32);
    for (const x of [-74, 74]) box(ctx, x - 5, -12, 10, 12, 2, WOOD.dark);
    form(ctx, FOREST, [[-84, -30], [-86, -82], [-66, -98], [0, -94], [64, -98], [86, -82], [84, -30]], 0.96);
    // a bite out of the back, the filling coming out
    for (const [x, y, r] of [[18, -92, 13], [34, -98, 14], [50, -90, 13], [34, -84, 14], [26, -76, 9]]) ell(ctx, x, y, r, r * 0.9, CREAM.dark);
    for (const [x, y, r] of [[17, -94, 11], [34, -100, 12], [49, -92, 11], [33, -87, 12]]) ell(ctx, x, y, r, r * 0.9, CREAM.base);
    line(ctx, [[42, -106], [46, -120], [39, -126], [47, -132], [41, -138]], STEEL.light, 2.4);
    form(ctx, FOREST, [[-70, -12], [-72, -44], [0, -48], [66, -44], [64, -12]], 0.96);
    line(ctx, [[0, -44], [0, -14]], FOREST.dark, 3);
    for (const m of [-1, 1]) form(ctx, FOREST, [[m * 72, -8], [m * 68, -58], [m * 86, -70], [m * 104, -58], [m * 100, -8]], 0.93);
    // teeth marks on the arm
    soft(ctx, [[-104, -56], [-90, -68], [-78, -58], [-86, -48], [-98, -44]], CREAM.base);
    box(ctx, -52, -42, 26, 22, 3, RUST.base);
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = CREAM.base;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-49, -39, 20, 16);
    ctx.setLineDash([]);
    for (const [x, y, r] of [[-122, -3, 9], [-110, -2, 6], [30, 6, 9], [44, 8, 6], [150, 4, 7], [-20, 9, 5]]) {
        ell(ctx, x, y, r, r * 0.66, CREAM.dark);
        ell(ctx, x - 1, y - 1.4, r * 0.86, r * 0.52, CREAM.base);
    }
    ctx.save();
    ctx.translate(112, 4);
    drawCulprit(ctx, frame);
    ctx.restore();
}

function drawCulprit(ctx, frame) {
    shade(ctx, 0, 0, 36, 6, 0.3);
    ctx.lineCap = 'round';
    const tap = Math.sin(frame * 0.12) * 6;
    limb(ctx, SMOKE, 20, -10, 6, 42, -10 + Math.min(0, tap), 4);
    form(ctx, SMOKE, [[-22, 0], [-24, -30], [-14, -58], [14, -58], [24, -30], [24, 0]]);
    soft(ctx, [[-9, -52], [9, -52], [10, -26], [0, -14], [-10, -26]], CREAM.base);
    for (const m of [-1, 1]) {
        limb(ctx, SMOKE, m * 9, -34, 7, m * 9, -6, 5.4);
        foot(ctx, CREAM, m * 10, 2, 16, 0);
    }
    ctx.save();
    ctx.translate(0, -74);
    ctx.rotate(0.1 + Math.sin(frame * 0.02) * 0.04);
    // one ear up, one ear down
    form(ctx, COAL, [[-22, -10], [-26, -26], [-22, -42], [-22, -42], [-8, -28], [-6, -18]]);
    form(ctx, COAL, [[8, -24], [24, -28], [34, -14], [32, 2], [32, 2], [20, -8]]);
    form(ctx, SMOKE, [[-26, 0], [-22, -20], [0, -27], [22, -20], [26, 0], [16, 16], [0, 20], [-16, 16]]);
    tufts(ctx, SMOKE.light, -11, -22, 11, -22, 12, 4, 0.2);
    // looking anywhere else
    const away = Math.sin(frame * 0.011) > -0.75 ? [0.95, -0.55] : [-0.95, 0.1];
    const shut = blink(frame, 8);
    for (const m of [-1, 1]) {
        eye(ctx, m * 10, -5, 7, { look: away, lid: 0, shut });
        bow(ctx, m * 4, -17, m * 10, -21, m * 17, -14, COAL.base, 3);
    }
    // a beard full of evidence
    soft(ctx, [[-20, 6], [-8, 1], [8, 1], [20, 6], [18, 20], [0, 27], [-18, 20]], SMOKE.light);
    for (const [x, y, r] of [[-16, 13, 7], [-7, 20, 7.5], [5, 21, 8], [15, 13, 7]]) ell(ctx, x, y + 1, r, r * 0.86, CREAM.dark);
    for (const [x, y, r] of [[-16, 12, 6.4], [-7, 19, 7], [5, 20, 7.4], [15, 12, 6.4], [2, -31, 6.4]]) ell(ctx, x, y, r, r * 0.86, CREAM.light);
    nose(ctx, 0, 4, 12);
    // whistling
    ell(ctx, 0, 12.5, 3, 3.2, INK);
    ctx.restore();
}

/* 7. Holes, and the one still being dug. */

function drawHole(ctx, x, y, r) {
    ell(ctx, x + r * 0.9, y - r * 0.1, r * 0.62, r * 0.3, '#6B4129');
    ell(ctx, x + r * 0.84, y - r * 0.18, r * 0.48, r * 0.22, '#8A5836');
    ell(ctx, x, y, r, r * 0.34, '#5A3724');
    ell(ctx, x, y + r * 0.05, r * 0.84, r * 0.25, '#251619');
}

function drawDigger(ctx, frame) {
    const dig = Math.sin(frame * 0.3);
    ell(ctx, 50, -2, 42, 17, '#6B4129');
    ell(ctx, 46, -8, 32, 13, '#8A5836');
    ell(ctx, 0, 0, 48, 15, '#5A3724');
    ell(ctx, 0, 2, 41, 11, '#251619');
    for (let i = 0; i < 9; i += 1) {
        const u = (frame * 0.017 + i * 0.279) % 1;
        const reach = 38 + (i % 4) * 15;
        ell(ctx, 8 + u * reach, -6 - Math.sin(u * Math.PI) * (44 + (i % 3) * 18), 5.4 - (i % 3), 4.4 - (i % 3) * 0.8, i % 2 ? '#6B4129' : '#4C2D1E');
    }
    // all that can be seen: the back half, extremely happy
    const wag = Math.sin(frame * 0.27) * 15;
    ctx.lineCap = 'round';
    bow(ctx, 4, -58, 8 + wag * 0.4, -80, 6 + wag, -98, COAL.dark, 9);
    ell(ctx, 6 + wag, -98, 4.6, 4.6, CREAM.base);
    form(ctx, CREAM, [[-32, 6], [-34, -28], [-20, -58 - dig], [4, -64 - dig], [26, -54 - dig], [34, -24], [30, 6]], 0.94);
    soft(ctx, [[-8, -62 - dig], [20, -58 - dig], [30, -30], [16, -20], [0, -34]], COAL.base);
    soft(ctx, [[-30, -18], [-24, -36], [-14, -30], [-16, -12]], COAL.base);
    for (const m of [-1, 1]) {
        limb(ctx, CREAM, m * 23, -18, 12, m * 30, 0, 7);
        foot(ctx, CREAM, m * 32, 8, 21, m * 0.4);
    }
    ctx.fillStyle = '#5A3724';
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 9, 0, 0, Math.PI);
    ctx.fill();
}

/* 8. The squirrel on the fence, who has all the balls. Sits at 0. */

function drawBall(ctx, x, y, r) {
    ell(ctx, x, y, r, r, '#A8B434');
    ell(ctx, x - r * 0.12, y - r * 0.12, r * 0.84, r * 0.84, '#D8E04E');
    ctx.lineWidth = r * 0.17;
    ctx.strokeStyle = '#FBFBE4';
    ctx.beginPath();
    ctx.arc(x - r * 1.12, y, r * 0.86, -0.72, 0.72);
    ctx.moveTo(x + r * 1.12 + Math.cos(Math.PI - 0.72) * r * 0.86, y + Math.sin(Math.PI - 0.72) * r * 0.86);
    ctx.arc(x + r * 1.12, y, r * 0.86, Math.PI - 0.72, Math.PI + 0.72);
    ctx.stroke();
}

function drawSquirrel(ctx, frame) {
    const fur = tone('#8E4A2B', '#5D2C1B', '#C47A4C');
    const sway = Math.sin(frame * 0.035) * 4;
    form(ctx, fur, [[10, -2], [30, -10], [42, -36], [36 + sway * 0.5, -62], [44 + sway, -80], [26 + sway, -88], [12 + sway * 0.6, -70], [16, -40], [6, -18]]);
    soft(ctx, [[20, -14], [32, -36], [28 + sway * 0.5, -60], [34 + sway, -76], [24 + sway, -78], [20 + sway * 0.5, -62], [23, -36]], fur.light);
    form(ctx, fur, [[-15, 0], [-17, -20], [-10, -40], [8, -40], [17, -18], [16, 0]]);
    soft(ctx, [[-12, -4], [-13, -22], [-6, -36], [2, -34], [4, -10], [0, -2]], CREAM.base);
    foot(ctx, fur, -10, 1, 15, -0.5);
    foot(ctx, fur, 8, 1, 15, -0.5);
    // the head: half-closed eyes, at peace with the world
    form(ctx, fur, [[-1, -60], [2, -72], [2, -72], [10, -62], [8, -54]]);
    form(ctx, fur, [[-22, -47], [-12, -63], [4, -63], [12, -50], [6, -38], [-12, -36]]);
    form(ctx, fur, [[-11, -60], [-11, -72], [-11, -72], [-2, -62], [-4, -56]]);
    soft(ctx, [[-22, -46], [-12, -47], [-6, -41], [-12, -37], [-19, -39]], CREAM.base);
    eye(ctx, -6, -51, 4.4, { look: [-0.6, 0.6], lid: 0.5, fur: fur.dark, shut: blink(frame, 11) });
    nose(ctx, -21, -47, 5);
    bow(ctx, -18, -42, -13, -39, -9, -43, INK, 1.3);
    drawBall(ctx, -17, -21, 11);
    limb(ctx, fur, 0, -32, 5, -10, -19, 3.6);
}

/* The yard. */

function makeFence(random, x0, x1, tall) {
    const planks = [];
    let i = 0;
    for (let x = x0; x < x1; x += 27) {
        i += 1;
        if (i % 17 === 11) continue; // one always goes missing
        planks.push({ x, h: tall * (0.94 + random() * 0.1), lean: (random() - 0.5) * 2.4, bitten: i % 13 === 5, dark: random() < 0.4 });
    }
    return planks;
}

function drawFence(ctx, planks, base, tall, s) {
    ctx.fillStyle = '#54302A';
    for (const share of [0.3, 0.74]) ctx.fillRect(planks[0].x, base - tall * share, planks[planks.length - 1].x - planks[0].x + 24, 8 * s);
    for (const { x, h, lean, bitten, dark } of planks) {
        const y = base - h;
        // a chewed one is shorter, with a ragged pale edge
        const crown = bitten ? [[0, 16], [5, 27], [10, 21], [15, 33], [20, 25], [24, 30]] : [[0, 11], [12, 0], [24, 11]];
        poly(ctx, [[x, base], ...crown.map(([dx, dy]) => [x + dx + lean, y + dy]), [x + 24, base]], dark ? '#74412F' : '#814A34');
        if (bitten) line(ctx, crown.map(([dx, dy]) => [x + dx + lean, y + dy + 1.5]), '#E0A070', 3);
        ctx.fillStyle = 'rgba(255, 176, 106, 0.55)';
        ctx.fillRect(x + lean, y + (bitten ? 18 : 11), 2.6, h - 11);
    }
}

function makePines(random, hills, width, s) {
    const pines = [];
    for (let x = random() * 30; x < width; x += (30 + random() * 60) * s) {
        const h = (46 + random() * 60) * s;
        pines.push({ x, y: hillY(hills, x) + 8, h, w: h * 0.36 });
    }
    return pines;
}

function drawPines(ctx, pines, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (const { x, y, h, w } of pines) {
        for (const [from, wide] of [[0, 1], [0.28, 0.76], [0.54, 0.5]]) {
            ctx.moveTo(x - (w * wide) / 2, y - h * from);
            ctx.lineTo(x, y - h * (from + 0.46));
            ctx.lineTo(x + (w * wide) / 2, y - h * from);
        }
    }
    ctx.fill();
}

function drawClouds(ctx, clouds, frame, width) {
    ctx.fillStyle = 'rgba(255, 190, 140, 0.32)';
    ctx.beginPath();
    for (const { x, y, w, h, speed } of clouds) {
        const cx = wrap(x + frame * speed, width, w);
        for (const [dx, dy, k] of [[0, 0, 1], [-0.32, 0.42, 0.72], [0.27, 0.5, 0.8]]) {
            ctx.moveTo(cx + dx * w + (w * k) / 2, y + dy * h);
            ctx.ellipse(cx + dx * w, y + dy * h, (w * k) / 2, h * 0.42, 0, 0, TAU);
        }
    }
    ctx.fill();
}

// A string of bulbs between two hooks.
function drawLights(ctx, frame, [ax, ay], [bx, by], drop, count, s) {
    const cx = (ax + bx) / 2;
    const cy = (ay + by) / 2 + drop * 2;
    bow(ctx, ax, ay, cx, cy, bx, by, '#3A2529', 2.2 * s);
    for (let i = 1; i < count; i += 1) {
        const u = i / count;
        const x = (1 - u) * (1 - u) * ax + 2 * u * (1 - u) * cx + u * u * bx;
        const y = (1 - u) * (1 - u) * ay + 2 * u * (1 - u) * cy + u * u * by;
        const on = 0.72 + 0.28 * Math.sin(frame * 0.03 + i * 1.9);
        ell(ctx, x, y + 9 * s, 13 * s, 13 * s, `rgba(255, 198, 106, ${0.24 * on})`);
        ctx.fillStyle = '#3A2529';
        ctx.fillRect(x - 2.2 * s, y, 4.4 * s, 5 * s);
        ell(ctx, x, y + 9.4 * s, 4.6 * s, 5.8 * s, '#FFE7A6');
    }
}

/**
 * Where everything stands, on a stage of 1440 x 900 or, on a phone, 390 x 844: [x, y of the ground, size].
 * The stage hangs from the bottom of the screen; `from` says which side a thing keeps its distance to.
 */
const WIDE = {
    stage: [1440, 900],
    ground: 612,
    sun: [560, 560, 62],
    garage: [0, 636, 1, 'left'],
    squirrel: [640, 504, 0.86],
    sofa: [690, 690, 0.86],
    digger: [838, 768, 0.86],
    holes: [[530, 668, 18], [846, 672, 18], [1010, 812, 28], [700, 826, 22]],
    pickup: [1124, 746, 1, 'right'],
    lifter: [528, 814, 0.94],
    bike: [186, 858, 1, 'left'],
    toolbox: [398, 850, 0.9, 'left'],
    wrench: [344, 872, 0.24, 'left'],
    cookout: [1250, 866, 0.97, 'right'],
    lights: [[[470, 366, 'left'], [900, 330], 50, 9], [[900, 330], [1450, 250], 70, 11]],
    pole: [900, 330],
    drive: [[-10, 636], [458, 636], [520, 910], [-10, 910]],
    fence: 106,
};
const TALL = {
    stage: [390, 844],
    ground: 428,
    sun: [290, 396, 34],
    garage: [2, 446, 0.53, 'left'],
    squirrel: [300, 364, 0.6],
    sofa: [306, 474, 0.48],
    digger: null,
    holes: [[186, 482, 13], [30, 612, 13], [206, 604, 14]],
    pickup: [262, 586, 0.53],
    lifter: [74, 574, 0.45],
    bike: [96, 756, 0.6],
    toolbox: [192, 694, 0.36],
    wrench: [180, 766, 0.2],
    cookout: [285, 758, 0.55],
    lights: [[[258, 306], [400, 276], 24, 6]],
    pole: null,
    drive: [[-10, 446], [244, 446], [262, 496], [-10, 516]],
    fence: 62,
};

export default {
    create({ width, height }) {
        const random = rng(2612);
        const plan = width < 700 ? TALL : WIDE;
        const [sw, sh] = plan.stage;
        const s = Math.min(width / sw, height / (plan === TALL ? 780 : sh));
        const detail = plan === TALL ? 0.56 : 1;
        const X = (x, from) => (from === 'left' ? x * s : from === 'right' ? width - (sw - x) * s : (x / sw) * width);
        const Y = (y) => height - (sh - y) * s;
        const place = (spot) => spot && { x: X(spot[0], spot[3]), y: Y(spot[1]), k: spot[2] * s };
        const spots = Object.fromEntries(['garage', 'squirrel', 'sofa', 'digger', 'pickup', 'lifter', 'bike', 'toolbox', 'wrench', 'cookout'].map((id) => [id, place(plan[id])]));
        const ground = Y(plan.ground);
        const u = s * detail;

        const far = makeHills(random, width, ground - 74 * u, 34 * u, 50);
        const near = makeHills(random, width, ground - 40 * u, 26 * u, 44);
        const farPines = makePines(random, far, width, u * 0.72);
        const nearPines = makePines(random, near, width, u * 1.2);
        const planks = makeFence(random, -8, width / u + 27, plan.fence / detail);
        const clouds = Array.from({ length: 5 }, (_, i) => ({
            x: random() * width,
            y: lerp(height * 0.05, ground - 170 * u, (i + random() * 0.6) / 5),
            w: (150 + random() * 210) * u,
            h: (13 + random() * 12) * u,
            speed: 0.05 + random() * 0.09,
        }));
        const drive = plan.drive.map(([x, y]) => [X(x, 'left'), Y(y)]);
        const paved = ({ x, y }) => {
            const [, [ax, ay], [bx, by], [, cy]] = drive;
            return x < lerp(ax, bx, clamp((y - ay) / (by - ay), 0, 1)) + 8 && y < Math.max(by, cy) + 12 * u;
        };
        const grass = Array.from({ length: plan === TALL ? 90 : 125 }, () => {
            const y = lerp(ground + 8, height, random());
            return { x: random() * width, y, h: (5 + ((y - ground) / (height - ground)) * 11) * (0.7 + random() * 0.6) * Math.max(u, 0.6), light: random() < 0.5 };
        }).filter((g) => !paved(g));
        const holes = plan.holes.map(([x, y, r]) => [X(x), Y(y), r * s]);
        const sun = [X(plan.sun[0]), Y(plan.sun[1]), plan.sun[2] * s];
        const strings = plan.lights.map(([a, b, drop, count]) => [[X(a[0], a[2]), Y(a[1])], [X(b[0]), Y(b[1])], drop * s, count]);
        const pole = plan.pole && [X(plan.pole[0]), Y(plan.pole[1])];
        const bugs = Array.from({ length: 8 }, () => ({ x: random() * width, y: lerp(ground - 60 * u, ground + 130 * u, random()), phase: random() * TAU }));

        const at = (ctx, spot, paint, frame) => {
            if (!spot) return;
            ctx.save();
            ctx.translate(spot.x, spot.y);
            ctx.scale(spot.k, spot.k);
            paint(ctx, frame);
            ctx.restore();
        };
        const garage = (ctx, frame) => {
            drawGarage(ctx, frame);
            drawDachshund(ctx, frame);
            drawBench(ctx, frame);
            drawDachshundHead(ctx, frame);
        };
        const perch = (ctx, frame) => {
            // a board nailed over the fence tops: a seat, and a shelf for the collection
            box(ctx, -34, -1, 152, 10, 2, WOOD.dark);
            box(ctx, -34, -1, 152, 6, 2, WOOD.light);
            for (const x of [58, 78, 98]) drawBall(ctx, x, -10, 9);
            drawBall(ctx, 88, -25, 9);
            drawSquirrel(ctx, frame);
        };
        const pickup = (ctx, frame) => {
            drawPickup(ctx, frame);
            drawSnores(ctx, frame);
        };

        return {
            draw(ctx, frame) {
                ctx.lineJoin = 'round';
                ctx.lineCap = 'round';
                skyGradient(ctx, width, ground, [[0, '#2F3C5C'], [0.34, '#6E5068'], [0.66, '#CF6B48'], [1, '#FFBE74']]);
                glow(ctx, sun[0], sun[1], sun[2] * 3.7, '255, 226, 150', 0.66);
                ell(ctx, sun[0], sun[1], sun[2], sun[2], '#FFEBB4');
                drawClouds(ctx, clouds, frame, width);
                fillHills(ctx, far, ground + 4, '#8A4A48');
                drawPines(ctx, farPines, '#8A4A48');
                fillHills(ctx, near, ground + 4, '#4B3B3C');
                drawPines(ctx, nearPines, '#4B3B3C');

                // the lawn, or what is left of it
                const lawn = ctx.createLinearGradient(0, ground, 0, height);
                lawn.addColorStop(0, '#7C7A3C');
                lawn.addColorStop(0.3, '#546635');
                lawn.addColorStop(1, '#26382A');
                ctx.fillStyle = lawn;
                ctx.fillRect(0, ground, width, height - ground);
                ctx.save();
                ctx.scale(u, u);
                drawFence(ctx, planks, ground / u + 4, plan.fence / detail, 1);
                ctx.restore();
                poly(ctx, drive, '#6B5F5B');
                poly(ctx, [drive[0], drive[1], [lerp(drive[1][0], drive[2][0], 0.12), lerp(drive[1][1], drive[2][1], 0.12)], [drive[3][0], lerp(drive[0][1], drive[3][1], 0.12)]], '#85736A');
                for (const light of [true, false]) {
                    ctx.strokeStyle = light ? 'rgba(170, 164, 84, 0.6)' : 'rgba(24, 40, 28, 0.55)';
                    ctx.lineWidth = 1.7;
                    ctx.beginPath();
                    for (const g of grass) {
                        if (g.light !== light) continue;
                        const sway = Math.sin(frame * 0.03 + g.x * 0.02) * g.h * 0.12;
                        for (const d of [-0.4, 0, 0.4]) {
                            ctx.moveTo(g.x + d * g.h * 0.5, g.y);
                            ctx.lineTo(g.x + d * g.h + sway, g.y - g.h * (1 - Math.abs(d) * 0.5));
                        }
                    }
                    ctx.stroke();
                }
                for (const [x, y, r] of holes) drawHole(ctx, x, y, r);

                if (pole) {
                    ctx.fillStyle = '#4A2C28';
                    ctx.fillRect(pole[0] - 5 * s, pole[1] - 8 * s, 10 * s, ground - pole[1] + 14 * s);
                }
                at(ctx, spots.squirrel, perch, frame);
                at(ctx, spots.garage, garage, frame);
                for (const [a, b, drop, count] of strings) drawLights(ctx, frame, a, b, drop, count, Math.max(s * (detail + 1) / 2, 0.6));
                at(ctx, spots.sofa, drawSofa, frame);
                at(ctx, spots.digger, drawDigger, frame);
                at(ctx, spots.pickup, pickup, frame);
                at(ctx, spots.lifter, drawChihuahua, frame);
                at(ctx, spots.toolbox, drawToolbox, frame);
                at(ctx, spots.bike, drawWorkshop, frame);
                drawWrench(ctx, spots.wrench.x, spots.wrench.y, 0.08, plan.wrench[2] * s * 4);
                at(ctx, spots.cookout, drawCookout, frame);

                // fireflies come out
                for (const { x, y, phase } of bugs) {
                    const a = Math.max(0, Math.sin(frame * 0.022 + phase * 3));
                    const bx = x + Math.sin(frame * 0.011 + phase) * 22 * u;
                    const by = y + Math.cos(frame * 0.014 + phase) * 13 * u;
                    ell(ctx, bx, by, 6 * u, 6 * u, `rgba(255, 226, 120, ${a * 0.2})`);
                    ell(ctx, bx, by, 2.1 * u, 2.1 * u, `rgba(255, 244, 180, ${a})`);
                }
            },
        };
    },
};
