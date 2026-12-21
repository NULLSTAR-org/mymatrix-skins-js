/**
 * The chess skin: a wooden board seen from the white side under a warm lamp, drawn from scratch. The pieces play
 * an opening on their own (an italian game: 1.e4 e5 2.♘f3 ♞c6 3.♗c4 ♝c5 4.c3 ♞f6 5.d4 exd4 6.cxd4 ♝b4+
 * 7.♘c3 ♞xe4), the knights hopping and the rest sliding, captured pieces fading away. Then the board rests a
 * moment, clears, and sets itself up again.
 */

import { TAU, glow, clamp } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 120,
    label: 'chess',
    wallpaper: 'the chessboard',
    font: 'serif',
    palette: { bg: '#15110D', bg2: '#2E2218', surface: '#1C1611', text: '#F3E9DC', accent: '#E0B872', accent2: '#8FB573' },
};

const BACK = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
const MOVES = ['e2e4', 'e7e5', 'g1f3', 'b8c6', 'f1c4', 'f8c5', 'c2c3', 'g8f6', 'd2d4', 'e5d4', 'c3d4', 'c5b4', 'b1c3', 'f6e4'];
const PLY_FOR = 110;
const SLIDE_FOR = 46;
const REST_FOR = 260;
const CYCLE = MOVES.length * PLY_FOR + REST_FOR;
// how tall each piece stands, in squares
const HEIGHT = { p: 0.78, r: 0.92, n: 1, b: 1.1, q: 1.25, k: 1.36 };

const square = (name) => [name.charCodeAt(0) - 97, Number(name[1]) - 1];
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

function startingPieces() {
    const pieces = [];
    for (let f = 0; f < 8; f += 1) {
        pieces.push({ type: BACK[f], white: true, f, r: 0 }, { type: 'p', white: true, f, r: 1 });
        pieces.push({ type: BACK[f], white: false, f, r: 7 }, { type: 'p', white: false, f, r: 6 });
    }
    return pieces;
}

// The board after `done` moves, the piece moving now (if any) and where from and to.
function position(done) {
    const pieces = startingPieces().map((p) => ({ ...p, gone: -1 }));
    const at = (f, r) => pieces.find((p) => p.gone < 0 && p.f === f && p.r === r);
    for (let i = 0; i < done; i += 1) {
        const [ff, fr] = square(MOVES[i].slice(0, 2));
        const [tf, tr] = square(MOVES[i].slice(2));
        const taken = at(tf, tr);
        if (taken) taken.gone = i;
        const piece = at(ff, fr);
        Object.assign(piece, { f: tf, r: tr });
    }
    return pieces;
}

// One piece's outline in profile, standing on (0, 0), `h` tall.
function pieceShape(ctx, type, h) {
    const w = h * 0.5;
    ctx.beginPath();
    // the foot, the same for every piece
    ctx.moveTo(-w * 0.5, 0);
    ctx.lineTo(w * 0.5, 0);
    ctx.lineTo(w * 0.45, -h * 0.08);
    ctx.lineTo(w * 0.3, -h * 0.12);
    if (type === 'p') {
        ctx.lineTo(w * 0.16, -h * 0.5);
        ctx.lineTo(w * 0.3, -h * 0.56);
        ctx.lineTo(-w * 0.3, -h * 0.56);
        ctx.lineTo(-w * 0.16, -h * 0.5);
        ctx.lineTo(-w * 0.3, -h * 0.12);
        ctx.closePath();
        ctx.moveTo(w * 0.24, -h * 0.74);
        ctx.arc(0, -h * 0.74, w * 0.24, 0, TAU);
    } else if (type === 'r') {
        ctx.lineTo(w * 0.24, -h * 0.72);
        ctx.lineTo(w * 0.36, -h * 0.76);
        ctx.lineTo(w * 0.36, -h);
        ctx.lineTo(w * 0.18, -h);
        ctx.lineTo(w * 0.18, -h * 0.9);
        ctx.lineTo(w * 0.06, -h * 0.9);
        ctx.lineTo(w * 0.06, -h);
        ctx.lineTo(-w * 0.06, -h);
        ctx.lineTo(-w * 0.06, -h * 0.9);
        ctx.lineTo(-w * 0.18, -h * 0.9);
        ctx.lineTo(-w * 0.18, -h);
        ctx.lineTo(-w * 0.36, -h);
        ctx.lineTo(-w * 0.36, -h * 0.76);
        ctx.lineTo(-w * 0.24, -h * 0.72);
        ctx.lineTo(-w * 0.3, -h * 0.12);
        ctx.closePath();
    } else if (type === 'n') {
        ctx.lineTo(w * 0.32, -h * 0.5);
        ctx.quadraticCurveTo(w * 0.38, -h * 0.9, -w * 0.02, -h);
        ctx.lineTo(-w * 0.1, -h * 0.9);
        ctx.quadraticCurveTo(-w * 0.45, -h * 0.82, -w * 0.52, -h * 0.62);
        ctx.lineTo(-w * 0.42, -h * 0.55);
        ctx.quadraticCurveTo(-w * 0.2, -h * 0.62, -w * 0.06, -h * 0.58);
        ctx.quadraticCurveTo(-w * 0.32, -h * 0.4, -w * 0.3, -h * 0.12);
        ctx.closePath();
    } else if (type === 'b') {
        ctx.lineTo(w * 0.14, -h * 0.6);
        ctx.quadraticCurveTo(w * 0.36, -h * 0.78, 0, -h * 0.95);
        ctx.quadraticCurveTo(-w * 0.36, -h * 0.78, -w * 0.14, -h * 0.6);
        ctx.lineTo(-w * 0.3, -h * 0.12);
        ctx.closePath();
        ctx.moveTo(w * 0.07, -h);
        ctx.arc(0, -h, w * 0.07, 0, TAU);
    } else {
        // queen and king: a tall body and a crown
        const king = type === 'k';
        ctx.lineTo(w * 0.16, -h * 0.66);
        ctx.lineTo(w * 0.34, -h * 0.8);
        if (king) {
            ctx.lineTo(w * 0.26, -h * 0.84);
            ctx.lineTo(-w * 0.26, -h * 0.84);
        } else {
            for (let i = 0; i <= 4; i += 1) {
                const x = w * 0.34 - (i * w * 0.68) / 4;
                ctx.lineTo(x, -h * 0.9);
                if (i < 4) ctx.lineTo(x - w * 0.085, -h * 0.82);
            }
        }
        ctx.lineTo(-w * 0.34, -h * 0.8);
        ctx.lineTo(-w * 0.16, -h * 0.66);
        ctx.lineTo(-w * 0.3, -h * 0.12);
        ctx.closePath();
        if (king) {
            ctx.rect(-w * 0.04, -h, w * 0.08, h * 0.16);
            ctx.rect(-w * 0.12, -h * 0.95, w * 0.24, h * 0.05);
        } else {
            ctx.moveTo(w * 0.07, -h * 0.94);
            ctx.arc(0, -h * 0.94, w * 0.07, 0, TAU);
        }
    }
}

export default {
    create({ width, height }) {
        const portrait = height > width;
        const near = height * 0.96;
        const far = height * (portrait ? 0.5 : 0.42);
        const k = 0.17;
        const zFar = 1 + 8 * k;
        const reach = (near - far) / (1 - 1 / zFar);
        const horizon = near - reach;
        const cell = Math.min(width * (portrait ? 0.96 : 0.62), height * 1.2) / 8;
        const cx = width / 2;
        // board coordinates (files and ranks, 0 to 8 from a1's corner) to the screen
        const z = (v) => 1 + v * k;
        const toScreen = (u, v) => [cx + ((u - 4) * cell) / z(v), horizon + reach / z(v)];
        const boards = Array.from({ length: MOVES.length + 1 }, (_, i) => position(i));

        const drawPiece = (ctx, p, u, v, lift, alpha) => {
            const [x, y] = toScreen(u + 0.5, v + 0.5);
            const h = (cell * HEIGHT[p.type]) / z(v + 0.5);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = `rgba(0, 0, 0, ${0.35 / (1 + lift * 0.02)})`;
            ctx.beginPath();
            ctx.ellipse(x, y, h * 0.3, h * 0.08, 0, 0, TAU);
            ctx.fill();
            ctx.save();
            ctx.translate(x, y - lift);
            // the black knights look the other way
            if (p.type === 'n' && !p.white) ctx.scale(-1, 1);
            pieceShape(ctx, p.type, h);
            const shade = ctx.createLinearGradient(-h * 0.3, 0, h * 0.3, 0);
            shade.addColorStop(0, p.white ? '#FFF8EA' : '#4A3B30');
            shade.addColorStop(1, p.white ? '#CDBBA0' : '#1A130F');
            ctx.fillStyle = shade;
            ctx.fill();
            ctx.lineWidth = Math.max(1, h * 0.02);
            ctx.strokeStyle = p.white ? 'rgba(90, 60, 30, 0.6)' : 'rgba(255, 220, 170, 0.35)';
            ctx.stroke();
            ctx.restore();
            ctx.globalAlpha = 1;
        };

        return {
            draw(ctx, frame) {
                // the room: dark wood, a lamp glowing above
                const room = ctx.createLinearGradient(0, 0, 0, height);
                room.addColorStop(0, '#0E0A07');
                room.addColorStop(0.5, '#1E160F');
                room.addColorStop(1, '#0B0806');
                ctx.fillStyle = room;
                ctx.fillRect(0, 0, width, height);
                glow(ctx, cx, far, Math.max(width, height) * 0.6, '255, 190, 110', 0.2 + 0.02 * Math.sin(frame * 0.02));

                // the board's edge, then its squares
                const corners = [toScreen(-0.35, -0.35), toScreen(8.35, -0.35), toScreen(8.35, 8.35), toScreen(-0.35, 8.35)];
                ctx.fillStyle = '#3B2616';
                ctx.beginPath();
                corners.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = '#24170D';
                ctx.fillRect(corners[0][0], corners[0][1], corners[1][0] - corners[0][0], height * 0.03);
                for (let v = 0; v < 8; v += 1) {
                    for (let u = 0; u < 8; u += 1) {
                        const quad = [toScreen(u, v), toScreen(u + 1, v), toScreen(u + 1, v + 1), toScreen(u, v + 1)];
                        ctx.fillStyle = (u + v) % 2 ? '#D9B98A' : '#7A5234';
                        ctx.beginPath();
                        quad.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                        ctx.closePath();
                        ctx.fill();
                    }
                }

                // where the game is: which move, how far along, or resting and resetting
                const t = frame % CYCLE;
                const ply = Math.min(MOVES.length, Math.floor(t / PLY_FOR));
                const resting = t >= MOVES.length * PLY_FOR;
                const along = resting ? 1 : ease(clamp((t % PLY_FOR) / SLIDE_FOR, 0, 1));
                const fadeAll = resting ? clamp((t - MOVES.length * PLY_FOR - REST_FOR * 0.6) / (REST_FOR * 0.4), 0, 1) : 0;
                const before = boards[ply];
                const after = boards[Math.min(MOVES.length, ply + (resting ? 0 : 1))];

                // the last move's squares, lit
                if (!resting || fadeAll < 1) {
                    const move = MOVES[resting ? MOVES.length - 1 : ply];
                    for (const name of [move.slice(0, 2), move.slice(2)]) {
                        const [u, v] = square(name);
                        const quad = [toScreen(u, v), toScreen(u + 1, v), toScreen(u + 1, v + 1), toScreen(u, v + 1)];
                        ctx.fillStyle = `rgba(143, 181, 115, ${0.45 * along * (1 - fadeAll)})`;
                        ctx.beginPath();
                        quad.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                        ctx.closePath();
                        ctx.fill();
                    }
                }

                // draw far to near so nearer pieces stand in front
                const placed = before.map((p, i) => {
                    const next = after[i];
                    let u = p.f;
                    let v = p.r;
                    let lift = 0;
                    let alpha = p.gone >= 0 ? 0 : 1;
                    if (p.gone < 0 && (next.f !== p.f || next.r !== p.r)) {
                        u = p.f + (next.f - p.f) * along;
                        v = p.r + (next.r - p.r) * along;
                        if (p.type === 'n') lift = Math.sin(along * Math.PI) * cell * 0.6;
                    }
                    if (p.gone < 0 && next.gone >= 0) alpha = 1 - clamp(along * 1.6 - 0.4, 0, 1);
                    if (resting) alpha *= 1 - fadeAll;
                    // after a rest, the fresh set fades in while the first pawn starts out
                    if (frame >= CYCLE) alpha *= clamp(t / 30, 0, 1);
                    return { p, u, v, lift, alpha };
                });
                placed.sort((a, b) => b.v - a.v);
                for (const { p, u, v, lift, alpha } of placed) if (alpha > 0.01) drawPiece(ctx, p, u, v, lift, alpha);

                const vignette = ctx.createRadialGradient(cx, height * 0.55, Math.min(width, height) * 0.3, cx, height * 0.55, Math.max(width, height) * 0.8);
                vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
                vignette.addColorStop(1, 'rgba(0, 0, 0, 0.6)');
                ctx.fillStyle = vignette;
                ctx.fillRect(0, 0, width, height);
            },
        };
    },
};
