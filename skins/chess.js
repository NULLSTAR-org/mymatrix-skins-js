/**
 * The chess skin: a cosmic match on an endless polished board, drawn from scratch. We stand beside the board at
 * the h file, so the two armies face each other across the picture: moonstone with gold light inside on the left,
 * obsidian with violet fire inside on the right, kings nearest, and the open middle between them. The squares
 * mirror the pieces, the nebula and a moon that is also a clock; rook towers drift by on islands of rock.
 * The game is a made-up one. The opening in SETUP has already been played; then MOVES play out on a loop,
 * each piece gliding on a ribbon of light to a glowing square, and a taken piece breaks up into sparks.
 */

import { TAU, clamp, lerp, rng } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 120,
    label: 'chess',
    wallpaper: 'a cosmic chess match',
    font: 'serif',
    palette: { bg: '#0A0818', bg2: '#251A42', surface: '#15102A', text: '#F4EEFF', accent: '#F2C772', accent2: '#A98BFF' },
};

// ---- the game: from, to (castling is written as the king's move) ----
const SETUP = ('c2c4 e7e5 b1c3 d7d6 d2d3 g7g6 e2e4 f8g7 g1f3 g8f6 f1e2 e8g8 e1g1 b8c6 g1h1 g8h8 f3g1 f6g8 '
    + 'c1e3 a7a5 a2a3 b7b6 b2b4 a5b4 a3b4 a8a1 d1a1 c6b4 a1c1 b4c6 c3d5 c6e7 d5e7 d8e7 h2h3 h7h6').split(' ');
const MOVES = 'f2f4 e5f4 e3f4 f7f5 e4f5 c8f5 g1f3 g8f6 d3d4 e7d7'.split(' ');
const BACK = 'rnbqkbnr';
const PLY_FOR = 180;
const GLIDE_FOR = 110;
const REST_FOR = 380;
const PLAY_FOR = MOVES.length * PLY_FOR;
const CYCLE = PLAY_FOR + REST_FOR;
// where in the loop frame 0 falls, so the still picture (frame 420) catches a bishop on its way across the board
const START = 5 * PLY_FOR + 80 - 420;

const square = (id) => ({ f: id.charCodeAt(0) - 97, r: Number(id[1]) - 1 });
const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** Every position of the loop: one list of pieces per move played, always in the same order. */
function playOut() {
    const pieces = [];
    for (let f = 0; f < 8; f += 1) {
        pieces.push({ type: BACK[f], white: true, f, r: 0, gone: false }, { type: 'p', white: true, f, r: 1, gone: false });
        pieces.push({ type: BACK[f], white: false, f, r: 7, gone: false }, { type: 'p', white: false, f, r: 6, gone: false });
    }
    const play = (move) => {
        const from = square(move.slice(0, 2));
        const to = square(move.slice(2));
        const at = (q) => pieces.find((p) => !p.gone && p.f === q.f && p.r === q.r);
        const piece = at(from);
        const taken = at(to);
        if (taken) taken.gone = true;
        Object.assign(piece, to);
        if (piece.type === 'k' && to.f - from.f === 2) at({ f: 7, r: to.r }).f = 5;
    };
    SETUP.forEach(play);
    const boards = [pieces.map((p) => ({ ...p }))];
    for (const move of MOVES) {
        play(move);
        boards.push(pieces.map((p) => ({ ...p })));
    }
    return boards;
}

// ---- the pieces: turned on a lathe, [radius, height] in squares, height upward ----
const TALL = { p: 1.13, r: 1.42, n: 1.76, b: 1.75, q: 2.06, k: 2.32 };

/** A curve from (r0, h0) to (r1, h1) that starts wide and narrows quickly, like a trumpet's bell. */
function bell(r0, h0, r1, h1, bend = 2.4) {
    return Array.from({ length: 7 }, (_, i) => [r1 + (r0 - r1) * (1 - i / 6) ** bend, lerp(h0, h1, i / 6)]);
}

/** The foot every piece stands on, `r` wide, and the cushion above it. */
const base = (r) => [[r * 0.98, 0], [r, 0.03], [r, 0.09], [r * 0.96, 0.12], [r * 0.8, 0.16]];
const cushion = (r) => [[r * 0.76, 0.15], [r * 0.84, 0.19], [r * 0.84, 0.22], [r * 0.74, 0.26]];
/** A collar round the stem: its rim and its sloping top. */
const collar = (r, h, wide) => [[wide * 0.94, h + 0.03], [wide, h + 0.045], [wide, h + 0.075], [r * 1.05, h + 0.12]];

// Each piece is painted in three goes: foot, stem, then collars and head.
const turned = (r, body, collars, head = [], more = {}) => ({
    foot: base(r),
    body,
    stem: [...cushion(r), ...body],
    collars,
    head,
    // the shadow each collar throws on the stem, and the stretch of stem that shows the light inside
    under: collars.map((c) => [[c[3][0], c[0][1] - 0.07], [c[3][0] * 0.98, c[0][1]]]),
    open: body.slice(1).filter(([, h]) => h < (collars[0]?.[0][1] ?? 0) - 0.05),
    seams: [[r * 0.8, 0.165], ...collars.map((c) => c[1]), ...(more.seams ?? [])],
    ball: more.ball ?? null,
    // the same stretch in even steps, for the cracks in the obsidian
    crack: Array.from({ length: 7 }, (_, i) => {
        const at = lerp(1, 4.6, i / 6);
        const [a, b] = [body[Math.floor(at)], body[Math.floor(at) + 1]];
        return [lerp(a[0], b[0], at % 1), lerp(a[1], b[1], at % 1)];
    }),
    wide: { foot: r, stem: lerp(body[6][0], body[0][0], 0.45), head: Math.max(0.01, ...[...collars.flat(), ...head].map((q) => q[0])) },
});
const LATHE = {
    p: turned(0.31, bell(0.22, 0.26, 0.105, 0.7), [collar(0.105, 0.68, 0.2)], [], { ball: [0.185, 0.945] }),
    r: turned(0.36, bell(0.27, 0.26, 0.2, 0.92, 2), [collar(0.2, 0.9, 0.27)], [[0.215, 1.0], [0.3, 1.1], [0.305, 1.27]], { seams: [[0.3, 1.12]] }),
    n: turned(0.37, Array.from({ length: 7 }, (_, i) => [0.29 + 0.045 * Math.sin((i / 6) * Math.PI), 0.24 + i * 0.0233]), [], [], { seams: [[0.29, 0.27]] }),
    b: turned(0.35, bell(0.25, 0.26, 0.11, 1.02), [collar(0.11, 0.98, 0.215)],
        [[0.11, 1.09], [0.175, 1.16], [0.2, 1.25], [0.19, 1.35], [0.145, 1.47], [0.085, 1.57], [0.035, 1.64]], { ball: [0.055, 1.69] }),
    q: turned(0.39, bell(0.29, 0.26, 0.125, 1.32), [collar(0.125, 1.16, 0.2), collar(0.125, 1.3, 0.25)],
        [[0.135, 1.41], [0.15, 1.5], [0.19, 1.6], [0.255, 1.71]]),
    k: turned(0.41, bell(0.31, 0.26, 0.14, 1.44), [collar(0.14, 1.26, 0.22), collar(0.14, 1.41, 0.275)],
        [[0.15, 1.52], [0.165, 1.6], [0.205, 1.72], [0.26, 1.83], [0.262, 1.875], [0.25, 1.88], [0.2, 1.95], [0.12, 2.0], [0.05, 2.03]],
        { seams: [[0.262, 1.85]] }),
};

// from the shadow side to the side lit by the moon (eight colors at most: browsers paint longer gradients half as fast)
const MOONSTONE = [[0, '#3E3B6C'], [0.1, '#6F6CA4'], [0.3, '#B9A9C0'], [0.5, '#FFD894'], [0.66, '#FFF3DA'], [0.8, '#E9EBFF'], [0.93, '#98A9E6'], [1, '#F2F6FF']];
const OBSIDIAN = [[0, '#2A1850'], [0.07, '#0C0618'], [0.3, '#0A0515'], [0.5, '#32165E'], [0.72, '#0B0618'], [0.91, '#3C2A78'], [0.97, '#BFA9FF'], [1, '#7C5BE0']];
// the bell flares out past the stem's own shading, so its two ends stay quiet
const quiet = (stops, first, last) => [[0, first], ...stops.slice(1, -1), [1, last]];
const SIDES = {
    white: { stops: MOONSTONE, stem: quiet(MOONSTONE, '#6A679E', '#D3DBFA'), dim: '120, 78, 40', light: '255, 196, 92', hot: '255, 238, 190', edge: '236, 243, 255' },
    black: { stops: OBSIDIAN, stem: quiet(OBSIDIAN, '#150B2A', '#2C1A58'), dim: '62, 26, 128', light: '158, 84, 255', hot: '232, 196, 255', edge: '176, 150, 255' },
};

function across(ctx, r, stops) {
    const g = ctx.createLinearGradient(-r, 0, r, 0);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
}

function round(ctx, x, y, r, stops, fx = 0, fy = 0) {
    const g = ctx.createRadialGradient(x + fx, y + fy, 0, x, y, r);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
}

/** All the gradients a side's pieces need, in piece space, made once per canvas. */
function makePaint(ctx, side) {
    const dark = side === SIDES.black;
    const parts = {};
    const orb = dark
        ? [[0, '#EADFFF'], [0.12, '#8E6CF0'], [0.4, '#2B1552'], [0.75, '#0E0720'], [0.93, '#24134A'], [1, '#6A48C8']]
        : [[0, '#FFFFFF'], [0.3, '#FFF4DC'], [0.62, '#F3D3A2'], [0.86, '#A99BC6'], [1, '#7E7BB4']];
    for (const [type, { wide, ball }] of Object.entries(LATHE)) {
        parts[type] = {
            foot: across(ctx, wide.foot, side.stops),
            stem: across(ctx, wide.stem, side.stem),
            head: across(ctx, wide.head, side.stops),
            ball: ball && round(ctx, 0, ball[1], ball[0] * 1.02, orb, ball[0] * 0.38, ball[0] * 0.4),
        };
    }
    const linear = (x0, y0, x1, y1, stops) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        for (const [at, color] of stops) g.addColorStop(at, color);
        return g;
    };
    return {
        ...side, dark, parts,
        head: linear(-0.42, 1.2, 0.5, 1.5, dark
            ? [[0, '#1C1036'], [0.3, '#0B0616'], [0.52, '#2A144E'], [0.74, '#120A24'], [1, '#33216A']]
            : [[0, '#6E6A9E'], [0.28, '#B7ABC4'], [0.5, '#FBDDAF'], [0.74, '#FFF7E6'], [1, '#CBD6FB']]),
        mane: linear(-0.5, 1, 0, 1.4, dark ? [[0, '#6A48CC'], [0.4, '#2E185F'], [1, '#150A2E']] : [[0, '#8583BE'], [0.4, '#D2C6DC'], [1, '#FFF1D2']]),
        pool: round(ctx, 0, 0, 1, [[0, 'rgba(0, 0, 8, 0.85)'], [0.4, 'rgba(0, 0, 8, 0.75)'], [0.62, `rgba(${side.dim}, 0.42)`], [0.8, `rgba(${side.light}, 0.16)`], [1, `rgba(${side.light}, 0)`]]),
        cheek: round(ctx, 0.12, 1.47, 0.24, dark
            ? [[0, 'rgba(150, 116, 255, 0.75)'], [0.4, 'rgba(96, 62, 200, 0.4)'], [1, 'rgba(60, 34, 140, 0)']]
            : [[0, 'rgba(255, 255, 255, 0.95)'], [0.45, 'rgba(255, 246, 228, 0.6)'], [1, 'rgba(255, 240, 220, 0)']], 0.05, 0.07),
        ember: round(ctx, 0.0, 0.75, 0.42, [[0, `rgba(${side.light}, 0.8)`], [1, `rgba(${side.light}, 0)`]]),
        shine: dark ? 'rgba(206, 190, 255, 0.34)' : 'rgba(255, 255, 255, 0.72)',
        down: dark ? 'rgba(2, 0, 8, 0.6)' : 'rgba(96, 74, 120, 0.3)',
        glint: dark ? '#C08CFF' : '#FFDF9E',
        line: dark ? 'rgba(170, 130, 255, 0.75)' : 'rgba(92, 74, 130, 0.7)',
        soft: dark ? 'rgba(130, 95, 230, 0.4)' : 'rgba(92, 74, 130, 0.3)',
    };
}

/** The outline of a turned shape: round its foot in front, up one side, round the far rim, down the other. */
function outline(ctx, pts, tilt) {
    const [r0, h0] = pts[0];
    const [r1, h1] = pts[pts.length - 1];
    ctx.moveTo(-r0, h0);
    ctx.ellipse(0, h0, r0, r0 * Math.abs(tilt(h0)), 0, Math.PI, TAU);
    for (const [r, h] of pts) ctx.lineTo(r, h);
    ctx.ellipse(0, h1, r1, r1 * Math.abs(tilt(h1)), 0, 0, Math.PI);
    for (let i = pts.length - 1; i > 0; i -= 1) ctx.lineTo(-pts[i][0], pts[i][1]);
    ctx.closePath();
}

function solid(ctx, shapes, tilt, fill) {
    if (!shapes.length) return;
    ctx.beginPath();
    for (const pts of shapes) outline(ctx, pts, tilt);
    ctx.fillStyle = fill;
    ctx.fill();
}

/** A thin line down the side of a turned part, `turn` radians from the front and `half` wide each way. */
function meridian(ctx, pts, tilt, turn, half, wobble = null) {
    if (pts.length < 2) return;
    const line = pts.map(([r, h], i) => {
        const a = turn + (wobble ? wobble[i % wobble.length] : 0);
        return [r * Math.sin(a), h - r * Math.cos(a) * tilt(h)];
    });
    line.forEach(([x, y], i) => (i ? ctx.lineTo(x + half, y) : ctx.moveTo(x + half, y)));
    for (let i = line.length - 1; i >= 0; i -= 1) ctx.lineTo(line[i][0] - half, line[i][1]);
    ctx.closePath();
}

/** The light inside a piece, shining through its flutes or cracks, its seams and the bishop's cut. */
function innerLight(ctx, paint, type, tilt, half, color) {
    const lathe = LATHE[type];
    ctx.beginPath();
    if (type !== 'n') {
        if (paint.dark) CRACKS.forEach(([turn, wobble]) => meridian(ctx, lathe.crack, tilt, turn, half, wobble));
        else FLUTES.forEach((turn) => meridian(ctx, lathe.open, tilt, turn, half));
    }
    for (const [r, h] of lathe.seams) {
        const ry = r * Math.abs(tilt(h));
        ctx.moveTo(-r - half, h);
        ctx.ellipse(0, h, r + half, ry + half, 0, Math.PI, TAU);
        ctx.ellipse(0, h, Math.max(0, r - half), Math.max(0, ry - half), 0, TAU, Math.PI, true);
        ctx.closePath();
    }
    if (type === 'b') {
        ctx.moveTo(0.02 - half, 1.33);
        ctx.quadraticCurveTo(0.09, 1.39, 0.13 - half, 1.5);
        ctx.lineTo(0.13 + half, 1.48);
        ctx.quadraticCurveTo(0.11, 1.37, 0.02 + half, 1.32);
        ctx.closePath();
    }
    ctx.fillStyle = color;
    ctx.fill();
}

const CRACKS = [[-0.95, [0, 0.16, -0.06, 0.2, 0.02, 0.24, 0.05]], [-0.2, [0, -0.14, 0.1, -0.08, 0.16, -0.04, 0.12]], [0.55, [0, 0.12, -0.1, 0.1, -0.08, 0.1, -0.05]]];
const FLUTES = [-1.05, -0.62, -0.2, 0.2, 0.62];

function battlements(ctx, paint, tilt, fill) {
    const [low, high, r] = [1.27, 1.42, 0.305];
    const ring = (h, scale) => [r * scale, r * scale * tilt(h)];
    const [rx, ry] = ring(low, 0.98);
    ctx.fillStyle = `rgb(${paint.dark ? '66, 22, 130' : '214, 150, 60'})`;
    ctx.beginPath();
    ctx.ellipse(0, low, rx, Math.abs(ry), 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = `rgba(${paint.hot}, 0.85)`;
    ctx.beginPath();
    ctx.ellipse(0, low, rx * 0.62, Math.abs(ry) * 0.62, 0, 0, TAU);
    ctx.fill();
    // six blocks, the far ones first; an angle is measured from the front
    const at = (a, h, scale) => [r * scale * Math.sin(a), h - r * scale * Math.cos(a) * tilt(h)];
    const strip = (turn, h0, s0, h1, s1) => {
        const edge = [-0.33, -0.16, 0, 0.16, 0.33].map((d) => turn + d);
        edge.forEach((a, i) => (i ? ctx.lineTo(...at(a, h0, s0)) : ctx.moveTo(...at(a, h0, s0))));
        edge.reverse().forEach((a) => ctx.lineTo(...at(a, h1, s1)));
        ctx.closePath();
    };
    for (const [turns, scale] of [[[Math.PI, 2.1, -2.1], 0.74], [[1.05, -1.05, 0], 1]]) {
        ctx.beginPath();
        for (const turn of turns) strip(turn, low, scale, high, scale);
        ctx.fillStyle = scale < 1 ? (paint.dark ? '#5A2EA8' : '#E8B878') : fill;
        ctx.fill();
        ctx.beginPath();
        for (const turn of turns) strip(turn, high, 1, high, 0.74);
        ctx.fillStyle = paint.dark ? '#7A5FD0' : '#FFFFFF';
        ctx.fill();
    }
}

function coronet(ctx, paint, tilt) {
    const points = 9;
    const at = (turn, r, h) => [r * Math.sin(turn), h - r * Math.cos(turn) * tilt(h)];
    const turns = Array.from({ length: points }, (_, i) => (i / points) * TAU + 0.18);
    const spikes = (list) => {
        ctx.beginPath();
        for (const a of list) {
            ctx.moveTo(...at(a - TAU / points / 2, 0.255, 1.7));
            ctx.quadraticCurveTo(...at(a - 0.1, 0.275, 1.76), ...at(a, 0.325, 1.89));
            ctx.quadraticCurveTo(...at(a + 0.1, 0.275, 1.76), ...at(a + TAU / points / 2, 0.255, 1.7));
            ctx.closePath();
        }
        ctx.fillStyle = paint.parts.q.head;
        ctx.fill();
    };
    spikes(turns.filter((a) => Math.cos(a) < 0));
    // the cap inside the crown
    ctx.beginPath();
    ctx.ellipse(0, 1.77, 0.18, 0.15, 0, 0, TAU);
    ctx.fillStyle = paint.dark ? '#4A2A92' : '#E9C9A6';
    ctx.fill();
    spikes(turns.filter((a) => Math.cos(a) >= 0));
    // a bright bead on every point, and the orb
    ctx.beginPath();
    for (const [x, y, r] of [[0, 1.965, 0.07], ...turns.map((a) => [...at(a, 0.325, 1.9), 0.026])]) {
        ctx.moveTo(x + r, y);
        ctx.arc(x, y, r, 0, TAU);
    }
    ctx.fillStyle = `rgb(${paint.hot})`;
    ctx.fill();
}

/** The king's cross: four flared arms around a small bright stone. */
function cross(ctx, paint) {
    const [cy, a, b, c] = [2.17, 0.13, 0.05, 0.022];
    ctx.beginPath();
    for (let i = 0; i < 4; i += 1) {
        const [cos, sin] = [[1, 0], [0, 1], [-1, 0], [0, -1]][i];
        const put = (x, y) => [x * cos - y * sin, cy + x * sin + y * cos];
        ctx.lineTo(...put(c, -c));
        ctx.quadraticCurveTo(...put(a * 0.6, -c), ...put(a, -b));
        ctx.quadraticCurveTo(...put(a * 0.9, 0), ...put(a, b));
        ctx.quadraticCurveTo(...put(a * 0.6, c), ...put(c, c));
    }
    ctx.closePath();
    ctx.fillStyle = paint.dark ? '#5B3EB4' : '#FFF4D8';
    ctx.fill();
    ctx.strokeStyle = `rgba(${paint.edge}, 0.9)`;
    ctx.lineWidth = 0.012;
    ctx.stroke();
    ctx.fillStyle = `rgb(${paint.hot})`;
    ctx.beginPath();
    ctx.arc(0, cy, 0.034, 0, TAU);
    ctx.fill();
}

// ---- the knight, looking to the right; the curve list is [cx1, cy1, cx2, cy2, x, y] ----
const NECK = [
    [0.3, 0.54, 0.31, 0.7, 0.235, 0.88], [0.17, 1.03, 0.04, 1.12, 0.03, 1.29],
    [0.06, 1.25, 0.13, 1.245, 0.18, 1.27], [0.26, 1.24, 0.31, 1.15, 0.365, 1.07],
    [0.385, 1.025, 0.45, 1.01, 0.475, 1.055], [0.485, 1.08, 0.475, 1.095, 0.465, 1.105],
    [0.52, 1.08, 0.565, 1.11, 0.565, 1.17], [0.565, 1.25, 0.52, 1.31, 0.475, 1.375],
    [0.42, 1.46, 0.35, 1.56, 0.295, 1.67], [0.26, 1.755, 0.21, 1.83, 0.12, 1.87],
    [0.02, 1.92, -0.1, 1.9, -0.19, 1.82], [-0.36, 1.68, -0.42, 1.42, -0.37, 1.14],
    [-0.34, 0.92, -0.29, 0.78, -0.3, 0.6], [-0.31, 0.5, -0.31, 0.46, -0.3, 0.42],
    [-0.2, 0.29, 0.2, 0.29, 0.3, 0.42],
];
// a lock of hair: root, bend, tip, how wide
const MANE_BACK = [
    [-0.04, 1.9, -0.3, 2.02, -0.42, 1.84, 0.1], [-0.14, 1.86, -0.46, 1.86, -0.54, 1.6, 0.11], [-0.24, 1.75, -0.54, 1.66, -0.58, 1.38, 0.11],
    [-0.31, 1.6, -0.56, 1.46, -0.58, 1.16, 0.11], [-0.35, 1.42, -0.54, 1.24, -0.55, 0.94, 0.1], [-0.35, 1.22, -0.5, 1.02, -0.5, 0.74, 0.09],
    [-0.32, 1.02, -0.43, 0.84, -0.42, 0.58, 0.08],
];
const MANE_FRONT = [
    [-0.27, 1.1, -0.26, 0.86, -0.36, 0.64, 0.075], [-0.3, 1.32, -0.18, 1.02, -0.34, 0.82, 0.085], [-0.29, 1.5, -0.1, 1.2, -0.29, 0.98, 0.09],
    [-0.24, 1.66, -0.02, 1.4, -0.23, 1.16, 0.09], [-0.15, 1.78, 0.02, 1.56, -0.17, 1.34, 0.085], [-0.05, 1.87, 0.03, 1.7, -0.09, 1.52, 0.07],
];

function lock(ctx, [x0, y0, cx, cy, x1, y1, w]) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const [nx, ny] = [(-(y1 - y0) / len) * w, ((x1 - x0) / len) * w];
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx + nx, cy + ny, x1, y1);
    ctx.quadraticCurveTo(cx - nx, cy - ny, x0, y0);
}

function hair(ctx, paint, locks) {
    ctx.beginPath();
    for (const one of locks) lock(ctx, one);
    ctx.fillStyle = paint.mane;
    ctx.fill();
    ctx.strokeStyle = paint.line;
    ctx.lineWidth = 0.009;
    ctx.stroke();
    // a strand of light down the middle of each
    ctx.beginPath();
    for (const one of locks) {
        ctx.moveTo(one[0], one[1]);
        ctx.quadraticCurveTo(one[2], one[3], one[4], one[5]);
    }
    ctx.strokeStyle = `rgba(${paint.hot}, ${paint.dark ? 0.5 : 0.8})`;
    ctx.lineWidth = 0.012;
    ctx.stroke();
}

function ear(ctx, paint, x, shade) {
    ctx.beginPath();
    ctx.moveTo(x - 0.06, 1.85);
    ctx.bezierCurveTo(x - 0.09, 1.95, x - 0.03, 2.06, x + 0.035, 2.13);
    ctx.bezierCurveTo(x + 0.075, 2.04, x + 0.08, 1.93, x + 0.05, 1.84);
    ctx.closePath();
    ctx.fillStyle = shade;
    ctx.fill();
}

function horse(ctx, paint) {
    ctx.save();
    ctx.scale(0.83, 0.83);
    ctx.translate(0, 0.02);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    hair(ctx, paint, MANE_BACK);
    ear(ctx, paint, 0.1, paint.dark ? '#0A0514' : '#8C86B4');
    ctx.beginPath();
    ctx.moveTo(0.3, 0.42);
    for (const c of NECK) ctx.bezierCurveTo(...c);
    ctx.closePath();
    ctx.fillStyle = paint.head;
    ctx.fill();
    ctx.fillStyle = paint.ember;
    ctx.fill();
    // the hollow behind the jaw, then the round cheek catching the light
    ctx.fillStyle = paint.dark ? 'rgba(0, 0, 0, 0.4)' : 'rgba(84, 66, 124, 0.26)';
    ctx.beginPath();
    ctx.moveTo(-0.1, 1.62);
    ctx.bezierCurveTo(-0.24, 1.3, -0.12, 1.02, 0.1, 0.9);
    ctx.bezierCurveTo(0.06, 1.08, 0.04, 1.16, 0.03, 1.29);
    ctx.quadraticCurveTo(0.1, 1.24, 0.18, 1.27);
    ctx.lineTo(0.12, 1.5);
    ctx.fill();
    ctx.fillStyle = paint.cheek;
    ctx.beginPath();
    ctx.ellipse(0.12, 1.47, 0.18, 0.21, -0.35, 0, TAU);
    ctx.fill();
    // the long muscles of the neck
    ctx.strokeStyle = paint.soft;
    ctx.lineWidth = 0.03;
    ctx.beginPath();
    ctx.moveTo(-0.02, 1.24);
    ctx.bezierCurveTo(0.0, 1.0, 0.12, 0.84, 0.11, 0.52);
    ctx.moveTo(-0.12, 1.1);
    ctx.bezierCurveTo(-0.1, 0.9, -0.04, 0.72, -0.08, 0.46);
    ctx.stroke();
    // light down the bridge of the nose
    ctx.strokeStyle = paint.shine;
    ctx.lineWidth = 0.034;
    ctx.beginPath();
    ctx.moveTo(0.21, 1.77);
    ctx.bezierCurveTo(0.3, 1.62, 0.39, 1.46, 0.5, 1.27);
    ctx.stroke();
    // jaw, cheekbone, mouth
    ctx.strokeStyle = paint.line;
    ctx.lineWidth = 0.016;
    ctx.beginPath();
    ctx.moveTo(-0.035, 1.55);
    ctx.bezierCurveTo(-0.09, 1.36, 0.01, 1.22, 0.17, 1.275);
    ctx.moveTo(0.25, 1.56);
    ctx.quadraticCurveTo(0.31, 1.44, 0.41, 1.33);
    ctx.moveTo(0.467, 1.105);
    ctx.quadraticCurveTo(0.42, 1.125, 0.375, 1.165);
    ctx.stroke();
    // nostril
    ctx.fillStyle = paint.dark ? `rgb(${paint.light})` : '#5A4478';
    ctx.beginPath();
    ctx.ellipse(0.505, 1.205, 0.022, 0.036, -0.65, 0, TAU);
    ctx.fill();
    // the eye: a dark almond, a glowing iris, the lid above it
    ctx.beginPath();
    ctx.moveTo(0.1, 1.65);
    ctx.quadraticCurveTo(0.17, 1.755, 0.262, 1.65);
    ctx.quadraticCurveTo(0.18, 1.6, 0.1, 1.65);
    ctx.fillStyle = paint.dark ? '#05020C' : '#2C1F48';
    ctx.fill();
    ctx.fillStyle = paint.dark ? '#FFC46A' : '#E79A32';
    ctx.beginPath();
    ctx.arc(0.186, 1.664, 0.032, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0.198, 1.676, 0.011, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0.07, 1.655);
    ctx.quadraticCurveTo(0.165, 1.795, 0.28, 1.66);
    ctx.lineWidth = 0.02;
    ctx.stroke();
    hair(ctx, paint, MANE_FRONT);
    ear(ctx, paint, 0.0, paint.head);
    ctx.beginPath();
    ctx.moveTo(-0.02, 1.89);
    ctx.quadraticCurveTo(-0.02, 2.0, 0.028, 2.07);
    ctx.quadraticCurveTo(0.045, 1.97, 0.02, 1.88);
    ctx.fillStyle = paint.dark ? 'rgba(158, 84, 255, 0.6)' : 'rgba(146, 116, 160, 0.65)';
    ctx.fill();
    hair(ctx, paint, [[0.03, 1.93, 0.17, 1.92, 0.23, 1.74, 0.05], [0.0, 1.92, 0.1, 1.85, 0.12, 1.72, 0.04]]);
    // the moon's edge light on the face and chest
    ctx.beginPath();
    ctx.moveTo(0.3, 0.42);
    ctx.bezierCurveTo(...NECK[0]);
    ctx.moveTo(NECK[5][4], NECK[5][5]);
    for (const c of NECK.slice(6, 10)) ctx.bezierCurveTo(...c);
    ctx.strokeStyle = `rgba(${paint.edge}, 0.9)`;
    ctx.lineWidth = 0.014;
    ctx.stroke();
    ctx.restore();
}

/** A stripe down the side of a turned shape, between two shares of its radius. */
function stripe(ctx, pts, inner, outer) {
    pts.forEach(([r, h], i) => (i ? ctx.lineTo(r * outer, h) : ctx.moveTo(r * outer, h)));
    for (let i = pts.length - 1; i >= 0; i -= 1) ctx.lineTo(pts[i][0] * inner, pts[i][1]);
    ctx.closePath();
}

/** Adds a piece's bare shape to the path being drawn: the mirror images are painted all together. */
function addShape(ctx, type, tilt, gleam) {
    const lathe = LATHE[type];
    if (gleam) {
        // only the bright stripe down the lit side
        for (const pts of [lathe.stem, lathe.head]) stripe(ctx, pts, 0.24, 0.7);
        return;
    }
    for (const pts of [lathe.foot, lathe.stem, ...lathe.collars, lathe.head]) if (pts.length) outline(ctx, pts, tilt);
    const tip = { q: [0, 1.93, 0.11], k: [0, 2.17, 0.1] }[type] ?? (lathe.ball && [0, lathe.ball[1], lathe.ball[0]]);
    if (tip) {
        ctx.moveTo(tip[2], tip[1]);
        ctx.arc(...tip, 0, TAU);
    }
    if (type !== 'n') return;
    const at = (x, y) => [x * 0.83, (y + 0.02) * 0.83];
    ctx.moveTo(...at(0.3, 0.42));
    for (const [a, b, c, d, e, f] of NECK) ctx.bezierCurveTo(...at(a, b), ...at(c, d), ...at(e, f));
    for (const [a, b, c, d, e, f, w] of MANE_BACK) lock(ctx, [...at(a, b), ...at(c, d), ...at(e, f), w * 0.83]);
}

/** A whole piece standing on (0, 0) in piece space, one square = 1. `near` pieces get the finest details. */
function drawPiece(ctx, paint, type, tilt, near) {
    const lathe = LATHE[type];
    const fills = paint.parts[type];
    solid(ctx, [lathe.foot], tilt, fills.foot);
    solid(ctx, [lathe.stem], tilt, fills.stem);
    if (near) solid(ctx, lathe.under, tilt, paint.down);
    // collars and head are about equally wide, so they share a gradient and are filled in one go
    solid(ctx, lathe.head.length ? [...lathe.collars, lathe.head] : lathe.collars, tilt, fills.head);
    if (lathe.ball) {
        ctx.beginPath();
        ctx.arc(0, lathe.ball[1], lathe.ball[0], 0, TAU);
        ctx.fillStyle = fills.ball;
        ctx.fill();
    }
    // the gleam on the lit side of the stem and the head
    ctx.beginPath();
    for (const pts of [lathe.open, lathe.head]) stripe(ctx, pts, 0.6, 0.76);
    ctx.fillStyle = paint.shine;
    ctx.fill();
    if (type === 'r') battlements(ctx, paint, tilt, fills.head);
    if (type === 'q') coronet(ctx, paint, tilt);
    if (type === 'k') cross(ctx, paint);
    if (type === 'n') horse(ctx, paint);
    if (near) innerLight(ctx, paint, type, tilt, 0.022, `rgba(${paint.light}, 0.4)`);
    innerLight(ctx, paint, type, tilt, near ? 0.007 : 0.01, near ? `rgb(${paint.hot})` : paint.glint);
}

/** The outline of a cloud: a lumpy ring, tighter for each deeper `layer`. */
function cloud(random, x, y, rx, ry, lean, layers) {
    const waves = Array.from({ length: 7 }, (_, i) => [i + 2, random() * TAU, (0.3 + random() * 0.35) / (i + 1.6)]);
    const [cos, sin] = [Math.cos(lean), Math.sin(lean)];
    return Array.from({ length: layers }, (_, layer) => {
        const size = 1 - layer / (layers + 0.6);
        return Array.from({ length: 28 }, (__, i) => {
            const a = (i / 28) * TAU;
            const bump = waves.reduce((sum, [n, phase, amp]) => sum + amp * Math.sin(a * n + phase + layer * 0.17 * (n - 3)), 0);
            const r = size * (1 + bump * 0.75);
            const [px, py] = [Math.cos(a) * r * rx, Math.sin(a) * r * ry];
            return [x + px * cos - py * sin, y + px * sin + py * cos];
        });
    });
}

/** Adds a smooth closed line through the points to the path. */
function closedCurve(ctx, points) {
    points.forEach(([x, y], i) => {
        const [nx, ny] = points[(i + 1) % points.length];
        if (i) ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
        else ctx.moveTo((x + nx) / 2, (y + ny) / 2);
    });
    ctx.quadraticCurveTo(...points[0], (points[0][0] + points[1][0]) / 2, (points[0][1] + points[1][1]) / 2);
}

export default {
    create({ width, height }) {
        const portrait = height > width;
        const random = rng(64);
        const cx = width / 2;
        // the camera: how high, how far from the board's near edge, how long the lens is (all in squares and pixels)
        const eye = portrait ? 3.1 : 2.35;
        const gap = 4.2;
        const lens = portrait ? width * 0.62 : Math.min(width * 0.6, height * 1.05);
        const horizon = height * (portrait ? 0.53 : 0.42);
        const big = portrait ? 1.15 : 1;
        const toScreen = (x, z) => [cx + (lens * x) / z, horizon + (lens * eye) / z];
        const depthOf = (f) => gap + 7.5 - f;
        // on a phone the board carries on under our feet; on a wide screen we see its edge
        const front = portrait ? height : toScreen(0, gap)[1];
        const nearest = portrait ? -3 : 0;
        const boards = playOut();

        // the pale squares (the dark ones are the bare mirror): outside the game row by row, fading into the haze;
        // in it, each file of them with its own color
        const shade = (stops, t) => {
            const i = Math.max(1, stops.findIndex(([at]) => at >= t));
            const [[t0, a], [t1, b]] = [stops[i - 1], stops[i]];
            return a.map((v, n) => lerp(v, b[n], clamp((t - t0) / (t1 - t0), 0, 1)));
        };
        const rows = [];
        const cells = Array.from({ length: 8 }, (_, i) => {
            // moonlight down the middle, each army's own light at the sides
            const u = (i - 3.5) / 4;
            const side = u < 0 ? [255, 186, 120] : [142, 104, 255];
            const rgb = [226, 218, 246].map((v, n) => Math.round(lerp(v, side[n], Math.abs(u) * 0.6)));
            return { quads: [], color: `rgba(${rgb}, ${0.42 - Math.abs(u) * 0.14})` };
        });
        for (let row = nearest; row < 20; row += 1) {
            const half = Math.ceil((cx * (gap + row + 1)) / lens) + 1;
            const pale = [];
            const near = clamp(1 - row / 20, 0, 1);
            for (let col = -half; col < half; col += 1) {
                if ((col + 7 - row + 64) % 2 === 0) continue;
                const quad = [toScreen(col, gap + row), toScreen(col + 1, gap + row), toScreen(col + 1, gap + row + 1), toScreen(col, gap + row + 1)];
                if (row > 7 || col < -4 || col > 3) {
                    pale.push(quad);
                    continue;
                }
                cells[col + 4].quads.push(quad);
            }
            // far away three rows share a color
            if (row > 8 && row % 3) rows[rows.length - 1].quads.push(...pale);
            else rows.push({ quads: pale, color: `rgba(168, 150, 226, ${0.25 * near ** 1.5})` });
        }
        const goldLine = [[-4.02, -3.98, 0, 8], [3.98, 4.02, 0, 8], [-4, 4, 7.96, 8.04]]
            .map(([x0, x1, z0, z1]) => [toScreen(x0, gap + z0), toScreen(x1, gap + z0), toScreen(x1, gap + z1), toScreen(x0, gap + z1)]);
        const quadPath = (ctx, quads) => {
            ctx.beginPath();
            for (const [a, b, c, d] of quads) {
                ctx.moveTo(a[0], a[1]);
                ctx.lineTo(b[0], b[1]);
                ctx.lineTo(c[0], c[1]);
                ctx.lineTo(d[0], d[1]);
                ctx.closePath();
            }
        };

        // stars in six groups that twinkle together, a few of them with long rays
        const stars = Array.from({ length: 6 }, (_, g) => ({
            phase: g * 1.9, speed: 0.012 + g * 0.005,
            dots: Array.from({ length: portrait ? 18 : 34 }, () => [random() * width, random() * horizon * 0.96, 0.7 + random() * random() * 1.9]),
            rays: Array.from({ length: 2 }, () => [random() * width, random() * horizon * 0.8, 4 + random() * 5]),
        }));
        // marble veins in the pale squares
        const veins = Array.from({ length: 18 }, () => {
            const row = Math.floor(random() * 8);
            const col = Math.floor(random() * 4) * 2 + (row % 2 ? 0 : 1);
            const at = (u, v) => toScreen(col - 4 + u, gap + 7 - row + v);
            const flat = random() > 0.6;
            let v = random();
            return Array.from({ length: 7 }, (_, i) => {
                v = clamp(v + (random() - 0.5) * 0.3, 0.03, 0.97);
                return flat ? at(i / 6, v) : at(v, i / 6);
            });
        });
        // the nebula: layered clouds, warm on the left and violet on the right, a dark lane of dust through each
        const w = portrait ? width * 1.5 : width;
        const clouds = [
            [-0.33, 0.6, 0.27, 0.3, -0.5, ['214, 92, 116', '255, 158, 92', '255, 214, 150'], 6, 0.066],
            [-0.16, 0.86, 0.2, 0.13, -0.2, ['226, 110, 140', '255, 176, 120', '255, 226, 180'], 5, 0.056],
            [-0.42, 0.2, 0.13, 0.13, -0.7, ['190, 80, 130', '255, 150, 110', '255, 200, 150'], 3, 0.07],
            [0.33, 0.56, 0.27, 0.3, 0.5, ['104, 60, 220', '92, 110, 255', '176, 190, 255'], 6, 0.072],
            [0.17, 0.86, 0.2, 0.13, 0.2, ['170, 70, 210', '150, 110, 255', '214, 190, 255'], 5, 0.056],
            [0.43, 0.18, 0.13, 0.13, 0.7, ['120, 60, 220', '190, 90, 230', '230, 170, 255'], 3, 0.07],
            [-0.3, 0.52, 0.17, 0.045, -0.62, ['10, 5, 28'], 3, 0.13],
            [0.31, 0.46, 0.17, 0.045, 0.62, ['8, 4, 28'], 3, 0.13],
        ].map(([x, y, rx, ry, lean, colors, layers, alpha]) => cloud(random, cx + x * w, y * horizon, rx * w, ry * horizon * 1.5, lean, layers)
            .map((points, i) => ({ points, color: `rgba(${colors[Math.floor((i / layers) * colors.length)]}, ${alpha})` }))).flat();
        const moon = { x: cx, y: horizon * (portrait ? 0.52 : 0.5), r: Math.min(width * 0.2, height * 0.135) };
        const seas = [[-0.32, -0.3, 0.34, 0.26, 0.3], [0.2, -0.42, 0.24, 0.17, -0.3], [-0.12, 0.12, 0.26, 0.2, 0.6], [0.42, 0.02, 0.17, 0.24, 0.2], [-0.5, 0.3, 0.15, 0.2, 0]]
            .map(([x, y, rx, ry, lean]) => cloud(random, x, y, rx, ry, lean, 2)).flat();
        const craters = Array.from({ length: 16 }, () => {
            const [a, d] = [random() * TAU, 0.3 + random() * 0.55];
            return [Math.cos(a) * d, Math.sin(a) * d, 0.02 + random() * random() * 0.07];
        });
        const isle = (x, y, size, phase) => {
            const n = 9;
            const under = Array.from({ length: n + 1 }, (_, i) => {
                const u = i / n;
                return [lerp(-1, 1, u), 0.12 + (1 - Math.abs(u * 2 - 1) ** 1.4) * (0.85 + (i % 2 ? 0.45 : 0)) * (0.8 + random() * 0.4)];
            });
            return { x: x * width, y: y * height, size: size * (portrait ? width : Math.min(width, height * 1.6)), phase, under, violet: x > 0.5 };
        };
        const isles = portrait
            ? [isle(0.15, 0.2, 0.1, 0), isle(0.87, 0.14, 0.085, 2), isle(0.72, 0.4, 0.035, 4), isle(0.27, 0.41, 0.03, 1)]
            : [isle(0.135, 0.235, 0.05, 0), isle(0.868, 0.2, 0.045, 2), isle(0.7, 0.335, 0.017, 4), isle(0.292, 0.35, 0.015, 1)];
        const dust = Array.from({ length: 6 }, (_, g) => ({
            phase: g * 1.1, rgb: g % 2 ? '190, 164, 255' : '255, 214, 150',
            motes: Array.from({ length: 8 }, () => [random(), random(), 1 + random() * 2.4, 0.0002 + random() * 0.0005]),
        }));
        // the sparks of a taken piece, in nine waves
        const waves = Array.from({ length: 9 }, (_, g) => ({
            late: g * 0.04,
            sparks: Array.from({ length: 10 }, () => ({ turn: random() * TAU, up: random(), out: 0.25 + random() * 1.1, rise: 0.3 + random() * 1.3, size: 0.012 + random() * 0.026 })),
        }));
        const sparks = waves.flatMap((wave) => wave.sparks);

        // the sky and its mirror image: thin strips of flat color, much quicker to paint than one tall gradient
        const strips = [];
        const skyStops = [[0, [5, 4, 18]], [0.45, [17, 11, 44]], [0.8, [46, 26, 78]], [1, [112, 64, 114]]];
        const floorStops = [[0, [104, 60, 110]], [0.05, [62, 36, 84]], [0.12, [30, 18, 54]], [0.35, [12, 8, 32]], [1, [6, 4, 18]]];
        for (let y = 0; y < front; y += 4) {
            const rgb = y < horizon ? shade(skyStops, y / horizon) : shade(floorStops, (y - horizon) / (front - horizon));
            const color = `rgb(${rgb.map(Math.round)})`;
            const last = strips[strips.length - 1];
            if (last?.color === color) last.tall += 4;
            else strips.push({ y, tall: 4, color });
        }

        let made = null;
        const make = (ctx) => {
            const fading = (rgb, a) => round(ctx, 0, 0, 1, [[0, `rgba(${rgb}, ${a})`], [0.5, `rgba(${rgb}, ${a * 0.36})`], [1, `rgba(${rgb}, 0)`]]);
            return {
                ctx, pale: fading('255, 230, 210', 0.62), gold: fading('255, 190, 110', 0.55), violet: fading('140, 90, 255', 0.55),
                white: makePaint(ctx, SIDES.white), black: makePaint(ctx, SIDES.black),
                disk: round(ctx, 0, 0, 1, [[0, '#FFF9EC'], [0.55, '#F6E6D6'], [0.86, '#CDB6D6'], [1, '#9A86C8']], -0.3, -0.25),
                rockGold: (() => {
                    const g = ctx.createLinearGradient(-1, 0, 1, 0.6);
                    [[0, '#2A1D3E'], [0.6, '#5C4358'], [1, '#E0A878']].forEach(([at, color]) => g.addColorStop(at, color));
                    return g;
                })(),
                rockViolet: (() => {
                    const g = ctx.createLinearGradient(1, 0, -1, 0.6);
                    [[0, '#130D2C'], [0.6, '#33255F'], [1, '#A48AE8']].forEach(([at, color]) => g.addColorStop(at, color));
                    return g;
                })(),
            };
        };

        // one of the soft lights from `make`, stretched over an ellipse
        const blob = (ctx, fill, x, y, rx, ry, alpha = 1) => {
            ctx.save();
            ctx.globalAlpha *= alpha;
            ctx.translate(x, y);
            ctx.scale(rx, ry);
            ctx.fillStyle = fill;
            ctx.fillRect(-1, -1, 2, 2);
            ctx.restore();
        };

        const drawMoon = (ctx, frame) => {
            const { x, y, r } = moon;
            blob(ctx, made.pale, x, y, r * 1.8, r * 1.8);
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(r, r);
            ctx.fillStyle = made.disk;
            ctx.beginPath();
            ctx.arc(0, 0, 1, 0, TAU);
            ctx.fill();
            ctx.fillStyle = 'rgba(134, 104, 160, 0.17)';
            for (const layer of [0, 1]) {
                ctx.beginPath();
                seas.forEach((points, n) => n % 2 === layer && closedCurve(ctx, points));
                ctx.fill();
            }
            ctx.beginPath();
            for (const [px, py, pr] of craters) {
                ctx.moveTo(px + pr, py);
                ctx.arc(px, py, pr, 0, TAU);
            }
            ctx.fillStyle = 'rgba(120, 92, 150, 0.2)';
            ctx.fill();
            ctx.beginPath();
            for (const [px, py, pr] of craters) {
                ctx.moveTo(px + pr * 0.98, py + pr * 0.2);
                ctx.arc(px, py, pr, 0.2, 2.6);
                ctx.arc(px, py - pr * 0.14, pr, 2.6, 0.2, true);
            }
            ctx.fillStyle = 'rgba(255, 252, 240, 0.6)';
            ctx.fill();
            // the clock: an orbit with twelve stones around the moon, and two slender hands
            ctx.strokeStyle = 'rgba(255, 214, 150, 0.45)';
            ctx.lineWidth = 0.01;
            ctx.beginPath();
            ctx.arc(0, 0, 1.17, 0, TAU);
            ctx.stroke();
            ctx.fillStyle = '#FFE2AE';
            ctx.beginPath();
            for (let i = 0; i < 12; i += 1) {
                const a = (i / 12) * TAU;
                const s = i % 3 ? 0.022 : 0.05;
                const [px, py] = [Math.sin(a) * 1.17, -Math.cos(a) * 1.17];
                ctx.moveTo(px, py - s * 1.4);
                ctx.lineTo(px + s, py);
                ctx.lineTo(px, py + s * 1.4);
                ctx.lineTo(px - s, py);
                ctx.closePath();
            }
            ctx.fill();
            ctx.fillStyle = 'rgba(70, 42, 110, 0.78)';
            for (const [turn, long, wide] of [[5.35 + frame * 0.0001, 0.5, 0.036], [0.62 + frame * 0.0012, 0.86, 0.024]]) {
                ctx.save();
                ctx.rotate(turn);
                ctx.beginPath();
                ctx.moveTo(0, 0.14);
                ctx.lineTo(wide, 0);
                ctx.lineTo(0, -long);
                ctx.lineTo(-wide, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }
            ctx.beginPath();
            ctx.arc(0, 0, 0.05, 0, TAU);
            ctx.fill();
            ctx.restore();
        };

        const drawIsle = (ctx, one, frame) => {
            const { size, violet, under } = one;
            const paint = violet ? made.black : made.white;
            if (size > 40) blob(ctx, violet ? made.violet : made.gold, one.x, one.y - size * 0.7, size * 1.5, size * 1.6, 0.9);
            ctx.save();
            ctx.translate(one.x, one.y + Math.sin(frame * 0.012 + one.phase) * size * 0.07);
            ctx.scale(size, size);
            // the rock, its lit facets and the ground on it
            ctx.fillStyle = violet ? made.rockViolet : made.rockGold;
            ctx.beginPath();
            ctx.moveTo(-1, 0);
            under.forEach(([px, py]) => ctx.lineTo(px, py));
            ctx.lineTo(1, 0);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(8, 4, 24, 0.32)';
            ctx.beginPath();
            for (let i = 1; i < under.length - 1; i += 2) {
                ctx.moveTo(under[i][0] * 0.8, 0.05);
                ctx.lineTo(under[i][0], under[i][1]);
                ctx.lineTo(under[i + 1][0], under[i + 1][1]);
                ctx.closePath();
            }
            ctx.fill();
            ctx.fillStyle = violet ? '#8C74DA' : '#F1CB92';
            ctx.beginPath();
            ctx.ellipse(0, 0.02, 1.02, 0.09, 0, 0, TAU);
            ctx.fill();
            // the tower is a rook, seen from below
            ctx.translate(violet ? 0.1 : -0.1, 0.02);
            ctx.scale(violet ? -1.5 : 1.5, -1.5);
            drawPiece(ctx, paint, 'r', () => 0.05, false);
            ctx.fillStyle = `rgb(${paint.hot})`;
            ctx.beginPath();
            for (const [wx, wy] of [[-0.05, 0.5], [0.06, 0.72], [-0.07, 1.16], [0.09, 1.16]]) {
                ctx.rect(wx - 0.018, wy, 0.036, 0.06);
                ctx.moveTo(wx + 0.018, wy + 0.06);
                ctx.arc(wx, wy + 0.06, 0.018, 0, Math.PI);
            }
            ctx.fill();
            ctx.restore();
        };

        const cellQuad = (f, r) => {
            const z = gap + 7 - f;
            return [toScreen(r - 4, z), toScreen(r - 3, z), toScreen(r - 3, z + 1), toScreen(r - 4, z + 1)];
        };

        const lightSquare = (ctx, f, r, rgb, strength) => {
            if (strength <= 0) return;
            quadPath(ctx, [cellQuad(f, r)]);
            ctx.fillStyle = `rgba(${rgb}, ${0.5 * strength})`;
            ctx.fill();
            ctx.lineJoin = 'round';
            ctx.strokeStyle = `rgba(${rgb}, ${0.35 * strength})`;
            ctx.lineWidth = 7;
            ctx.stroke();
            ctx.strokeStyle = `rgba(255, 250, 235, ${0.9 * strength})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
        };

        const stand = (ctx, one) => {
            const z = depthOf(one.f);
            const [sx, sy] = toScreen(one.r - 3.5, z);
            const size = (lens / z) * big * one.grow;
            ctx.save();
            ctx.globalAlpha = one.alpha;
            ctx.translate(sx, sy - one.lift * (lens / z));
            ctx.scale(one.white ? size : -size, -size);
            drawPiece(ctx, one.white ? made.white : made.black, one.type, (h) => (eye - h) / z, one.f > 5.5);
            ctx.restore();
        };

        // one side's mirror images, upside down in the floor, as a single shape
        const mirror = (ctx, list, color, gleam) => {
            ctx.beginPath();
            for (const one of list) {
                // the farthest pieces' images are lost behind the others
                if (one.f < 1.5) continue;
                const z = depthOf(one.f);
                const [sx, sy] = toScreen(one.r - 3.5, z);
                const size = (lens / z) * big * one.grow;
                ctx.save();
                ctx.translate(sx, sy + one.lift * (lens / z));
                ctx.scale(one.white ? size : -size, size * one.alpha);
                addShape(ctx, one.type, (h) => (eye + h) / z, gleam);
                ctx.restore();
            }
            ctx.fillStyle = color;
            ctx.fill();
        };

        // the light a piece throws on the floor, and the shadow it stands in
        const pool = (ctx, one) => {
            const z = depthOf(one.f);
            const r = (lens / z) * 0.74 * big * one.grow;
            blob(ctx, (one.white ? made.white : made.black).pool, ...toScreen(one.r - 3.5, z), r, (r * eye) / z, one.alpha * (1 - one.lift * 0.5));
        };

        const drawTrail = (ctx, from, to, along, strength, side) => {
            const at = (t) => toScreen(lerp(from.r, to.r, t) - 3.5, depthOf(lerp(from.f, to.f, t)));
            const [ax, ay] = at(0);
            const [bx, by] = at(along);
            const len = Math.hypot(bx - ax, by - ay);
            if (len < 2 || strength <= 0) return;
            const g = ctx.createLinearGradient(ax, ay, bx, by);
            g.addColorStop(0, `rgba(${side.light}, 0)`);
            g.addColorStop(1, `rgba(${side.light}, ${0.95 * strength})`);
            const wide = [(lens / depthOf(from.f)) * 0.05, (lens / depthOf(lerp(from.f, to.f, along))) * 0.24];
            const [nx, ny] = [-(by - ay) / len, (bx - ax) / len];
            for (const share of [1, 0.45]) {
                ctx.beginPath();
                ctx.moveTo(ax + nx * wide[0] * share, ay + ny * wide[0] * share);
                ctx.lineTo(bx + nx * wide[1] * share, by + ny * wide[1] * share);
                ctx.lineTo(bx - nx * wide[1] * share, by - ny * wide[1] * share);
                ctx.lineTo(ax - nx * wide[0] * share, ay - ny * wide[0] * share);
                ctx.closePath();
                ctx.fillStyle = g;
                ctx.fill();
            }
            ctx.fillStyle = `rgba(${side.hot}, ${0.85 * strength})`;
            for (let i = 0; i < 22; i += 1) {
                const s = sparks[i];
                const t = along * s.up;
                const [px, py] = at(t);
                const unit = lens / depthOf(lerp(from.f, to.f, t));
                const r = unit * s.size * (0.35 + t * 0.6);
                ctx.fillRect(px + Math.cos(s.turn) * unit * 0.16 - r / 2, py - unit * s.out * 0.32 * (1.2 - t) - r / 2, r, r);
            }
        };

        const drawSparks = (ctx, one, t) => {
            if (t <= 0 || t >= 1) return;
            const z = depthOf(one.f);
            const unit = lens / z;
            const [x, y] = toScreen(one.r - 3.5, z);
            const side = one.white ? SIDES.white : SIDES.black;
            blob(ctx, one.white ? made.gold : made.violet, x, y - unit * 0.5, unit, unit, Math.sin(Math.PI * Math.min(1, t * 1.6)));
            for (const { late, sparks: wave } of waves) {
                const u = clamp((t - late * 0.5) / (1 - late), 0, 1);
                if (u <= 0 || u >= 1) continue;
                ctx.beginPath();
                for (const s of wave) {
                    const spread = 0.16 + s.out * (1 - (1 - u) ** 2) * 0.62;
                    const px = x + Math.cos(s.turn + u * 0.9) * spread * unit;
                    const py = y - (s.up * TALL[one.type] + s.rise * u * 0.9) * unit + Math.sin(s.turn) * spread * unit * 0.3;
                    const r = unit * s.size * 1.5 * (1 - u * 0.7);
                    ctx.moveTo(px, py - r * 1.5);
                    ctx.lineTo(px + r, py);
                    ctx.lineTo(px, py + r * 1.5);
                    ctx.lineTo(px - r, py);
                    ctx.closePath();
                }
                ctx.fillStyle = `rgba(${late > 0.17 ? side.light : side.hot}, ${(1 - u) * 0.95})`;
                ctx.fill();
            }
        };

        return {
            draw(ctx, frame) {
                if (made?.ctx !== ctx) made = make(ctx);
                // where the game is: the move being played, how far along it is, or the rest at the end
                const t = (((frame + START) % CYCLE) + CYCLE) % CYCLE;
                const resting = t >= PLAY_FOR;
                const ply = resting ? MOVES.length - 1 : Math.floor(t / PLY_FOR);
                const clock = resting ? PLY_FOR : t % PLY_FOR;
                const along = ease(clamp((clock - 14) / GLIDE_FOR, 0, 1));
                const from = square(MOVES[ply].slice(0, 2));
                const to = square(MOVES[ply].slice(2));
                // at the end the moved pieces sink into their squares and the first position rises again
                const leave = resting ? clamp((t - PLAY_FOR - REST_FOR * 0.5) / 70, 0, 1) : 0;
                const back = resting ? clamp((t - PLAY_FOR - REST_FOR * 0.5 - 70) / 90, 0, 1) : 0;
                const [before, after] = [boards[ply], boards[ply + 1]];
                const placed = [];
                let taken = null;
                let mover = null;
                before.forEach((p, i) => {
                    if (p.gone) return;
                    const next = after[i];
                    const first = boards[0][i];
                    const one = { type: p.type, white: p.white, f: p.f, r: p.r, lift: 0, alpha: 1, grow: 1 };
                    if (next.gone) {
                        taken = one;
                        one.alpha = 1 - clamp((clock - 90) / 36, 0, 1);
                    } else if (next.f !== p.f || next.r !== p.r) {
                        mover = one;
                        one.f = lerp(p.f, next.f, along);
                        one.r = lerp(p.r, next.r, along);
                        one.lift = Math.sin(along * Math.PI) * (p.type === 'n' ? 1.15 : 0.14);
                    }
                    if (leave && (first.f !== next.f || first.r !== next.r)) one.grow = 1 - ease(leave);
                    if (one.alpha > 0.01 && one.grow > 0.01) placed.push(one);
                });
                if (back > 0.05) {
                    boards[0].forEach((p, i) => {
                        const last = boards[MOVES.length][i];
                        if (last.gone || last.f !== p.f || last.r !== p.r) placed.push({ type: p.type, white: p.white, f: p.f, r: p.r, lift: 0, alpha: 1, grow: ease(back) });
                    });
                }
                placed.sort((a, b) => a.f - b.f || Math.abs(b.r - 3.5) - Math.abs(a.r - 3.5));

                // the sky
                for (const { y, tall, color } of strips) {
                    ctx.fillStyle = color;
                    ctx.fillRect(0, y, width, tall);
                }
                blob(ctx, made.gold, cx - w * 0.33, horizon * 0.62, w * 0.18, horizon * 0.34, 0.9);
                blob(ctx, made.violet, cx + w * 0.33, horizon * 0.58, w * 0.18, horizon * 0.34, 1);
                for (const { points, color } of clouds) {
                    ctx.beginPath();
                    closedCurve(ctx, points);
                    ctx.fillStyle = color;
                    ctx.fill();
                }
                for (const { phase, speed, dots, rays } of stars) {
                    ctx.beginPath();
                    for (const [x, y, r] of dots) ctx.rect(x, y, r, r);
                    for (const [x, y, r] of rays) {
                        for (const [a, b] of [[r, r * 0.13], [r * 0.13, r]]) {
                            ctx.moveTo(x - a, y);
                            ctx.lineTo(x, y - b);
                            ctx.lineTo(x + a, y);
                            ctx.lineTo(x, y + b);
                            ctx.closePath();
                        }
                    }
                    ctx.fillStyle = `rgba(255, 244, 232, ${0.62 + 0.3 * Math.sin(frame * speed + phase)})`;
                    ctx.fill();
                }
                drawMoon(ctx, frame);

                // the board is a mirror: the sky upside down, then the pieces, then the squares over them
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, horizon, width, front - horizon);
                ctx.clip();
                const deep = front - horizon;
                blob(ctx, made.pale, cx, horizon + deep * 0.36, moon.r * 1.3, deep * 0.36);
                const sides = [placed.filter((one) => one.white), placed.filter((one) => !one.white)];
                mirror(ctx, sides[0], 'rgba(150, 124, 170, 0.34)', false);
                mirror(ctx, sides[0], 'rgba(255, 226, 180, 0.34)', true);
                mirror(ctx, sides[1], 'rgba(78, 42, 170, 0.36)', false);
                mirror(ctx, sides[1], 'rgba(150, 104, 255, 0.3)', true);
                for (const { quads, color } of [...rows, ...cells]) {
                    quadPath(ctx, quads);
                    ctx.fillStyle = color;
                    ctx.fill();
                }
                ctx.beginPath();
                for (const vein of veins) vein.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                ctx.strokeStyle = 'rgba(255, 244, 230, 0.2)';
                ctx.lineWidth = 1.2;
                ctx.stroke();
                // the moon's road over the squares
                ctx.beginPath();
                for (let i = 0; i < 26; i += 1) {
                    const u = i / 26;
                    const y = horizon + deep * (0.03 + u * u * 0.62);
                    const x = cx + Math.sin(frame * 0.017 + i * 2.1) * moon.r * 0.12;
                    const long = moon.r * (0.4 + 0.3 * Math.sin(i * 1.7 + frame * 0.009)) * (1 - u * 0.4);
                    ctx.moveTo(x + long, y);
                    ctx.ellipse(x, y, long, 0.7 + u * 1.6, 0, 0, TAU);
                }
                ctx.fillStyle = 'rgba(255, 238, 216, 0.2)';
                ctx.fill();
                // the gold line around the field of play
                quadPath(ctx, goldLine);
                ctx.fillStyle = '#F2CB86';
                ctx.fill();

                const side = mover?.white ? SIDES.white : SIDES.black;
                const settle = resting ? 1 - clamp((t - PLAY_FOR) / 60, 0, 1) : 1 - clamp((clock - 150) / 20, 0, 1) * 0.35;
                const hello = clamp(clock / 24, 0, 1);
                lightSquare(ctx, from.f, from.r, side.light, 0.42 * hello * settle);
                lightSquare(ctx, to.f, to.r, side.light, (0.35 + 0.65 * along) * hello * settle);
                drawTrail(ctx, from, to, along, resting ? 0 : 1 - clamp((clock - 104) / 46, 0, 1), side);
                for (const one of placed) pool(ctx, one);
                ctx.restore();

                for (const one of isles) drawIsle(ctx, one, frame);

                for (const one of placed) stand(ctx, one);
                if (taken) drawSparks(ctx, taken, clamp((clock - 84) / 94, 0, 1));

                // the near edge of the board, with a stone set under every line
                if (front < height) {
                    for (const [color, tall] of [['#120B28', 1], ['#2A1B4C', 0.62], ['#C99A4C', 0.1], ['#FFE3A4', 0.04]]) {
                        ctx.fillStyle = color;
                        ctx.fillRect(0, front, width, (height - front) * tall);
                    }
                    ctx.fillStyle = 'rgba(255, 214, 146, 0.75)';
                    ctx.beginPath();
                    const mid = lerp(front, height, 0.45);
                    for (let i = -5; i <= 5; i += 1) {
                        const x = toScreen(i, gap)[0];
                        ctx.moveTo(x, mid - 7);
                        ctx.lineTo(x + 5, mid);
                        ctx.lineTo(x, mid + 7);
                        ctx.lineTo(x - 5, mid);
                        ctx.closePath();
                    }
                    ctx.fill();
                }

                for (const { phase, rgb, motes } of dust) {
                    ctx.beginPath();
                    for (const [x, y, r, speed] of motes) {
                        ctx.rect(((x + frame * speed * 0.5) % 1) * width, (1 - ((y + frame * speed) % 1)) * height, r, r);
                    }
                    ctx.fillStyle = `rgba(${rgb}, ${0.42 + 0.2 * Math.sin(frame * 0.02 + phase)})`;
                    ctx.fill();
                }
            },
        };
    },
};
