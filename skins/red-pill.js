/**
 * The matrix (the movie) skin: green digital rain on a black terminal screen, an homage drawn from scratch.
 * Three layers of falling code (far, small and dim; near, large and bright), each column a stream of mirrored
 * half-width katakana, digits and a few symbols that flicker as they fall, with a white-hot glyph at its head.
 * A soft green glow breathes in the middle, faint scanlines run over everything, and low in the middle a red
 * and a blue pill float side by side, each in its own glow. Now and then the screen glitches: the rain stalls
 * for a moment and bright bands tear across it, like a déjà vu.
 */

import { rng, TAU, glow } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 70,
    label: 'the Matrix',
    wallpaper: 'red pill or blue pill',
    font: 'mono',
    palette: { bg: '#000502', bg2: '#03200E', surface: '#010C05', text: '#C9FFD9', accent: '#2BFF7A', accent2: '#FF3B4E' },
};

const GREEN = '0, 255, 102';
const RED = '255, 59, 78';
const BLUE = '77, 163, 255';
// Half-width katakana, digits and a few symbols: the code the rain is written in.
const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789Z:.=*+-<>¦|';
// A glitch every GLITCH_EVERY frames, lasting GLITCH_FOR frames.
const GLITCH_EVERY = 900;
const GLITCH_FOR = 26;

// A small integer hash: the same cell at the same moment always shows the same glyph.
function hash(a, b, c) {
    let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15, 0xC2B2AE35) ^ Math.imul(c + 1, 0x27D4EB2F);
    h ^= h >>> 15;
    h = Math.imul(h, 0x2C1B3C6D);
    h ^= h >>> 12;
    return h >>> 0;
}

// One layer of rain: columns `size` pixels apart, each with its own speed, trail and starting point.
function makeLayer(random, width, height, { size, speed, trail, alpha, share = 1 }) {
    const rows = Math.ceil(height / size) + 1;
    const columns = [];
    for (let x = size / 2; x < width + size; x += size) {
        if (random() > share) continue;
        const length = Math.round(trail[0] + random() * (trail[1] - trail[0]));
        columns.push({
            x,
            speed: speed * (0.6 + random() * 0.8),
            length,
            // the gap before the stream comes round again, so columns do not all fall in step
            cycle: rows + length + Math.round(random() * rows),
            offset: random() * 1000,
            flicker: 6 + Math.floor(random() * 14),
            seed: Math.floor(random() * 1e6),
        });
    }
    return { size, rows, alpha, columns };
}

// Draws a layer mirrored, as the code is on screen: glyph shapes flipped left to right.
function drawLayer(ctx, layer, width, time) {
    const { size, alpha } = layer;
    ctx.save();
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
    ctx.font = `${size}px 'JetBrains Mono', ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const col of layer.columns) {
        const head = Math.floor(col.offset + time * col.speed) % col.cycle;
        const x = width - col.x;
        for (let i = 0; i < col.length; i += 1) {
            const row = head - i;
            if (row < 0 || row >= layer.rows) continue;
            const glyph = GLYPHS[hash(col.seed, row, Math.floor((time + row * 3) / col.flicker)) % GLYPHS.length];
            if (i === 0) {
                ctx.fillStyle = `rgba(220, 255, 230, ${Math.min(1, alpha * 1.6)})`;
            } else {
                const fade = 1 - i / col.length;
                ctx.fillStyle = `rgba(${GREEN}, ${alpha * fade * fade})`;
            }
            ctx.fillText(glyph, x, row * size);
        }
    }
    ctx.restore();
}

// A capsule pill on its side, centered on (x, y), `w` long, tilted by `tilt`.
function drawPill(ctx, x, y, w, tilt, color) {
    const h = w * 0.42;
    const r = h / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-w / 2 + r, -r);
    ctx.lineTo(w / 2 - r, -r);
    ctx.arc(w / 2 - r, 0, r, -TAU / 4, TAU / 4);
    ctx.lineTo(-w / 2 + r, r);
    ctx.arc(-w / 2 + r, 0, r, TAU / 4, TAU * 0.75);
    ctx.closePath();
    const body = ctx.createLinearGradient(0, -r, 0, r);
    body.addColorStop(0, `rgba(${color}, 1)`);
    body.addColorStop(1, `rgba(${color}, 0.55)`);
    ctx.fillStyle = body;
    ctx.fill();
    // a shine along the top
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-w * 0.08, -r * 0.45, w * 0.28, r * 0.18, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
}

export default {
    create({ width, height }) {
        const random = rng(1999);
        const base = Math.max(12, Math.min(20, width / 70));
        const layers = [
            makeLayer(random, width, height, { size: Math.round(base * 0.7), speed: 0.16, trail: [12, 26], alpha: 0.32, share: 0.9 }),
            makeLayer(random, width, height, { size: Math.round(base), speed: 0.24, trail: [14, 30], alpha: 0.7, share: 0.8 }),
            makeLayer(random, width, height, { size: Math.round(base * 1.45), speed: 0.34, trail: [10, 24], alpha: 0.95, share: 0.45 }),
        ];
        const pillW = Math.max(34, Math.min(64, width * 0.04));
        const pillY = height * 0.84;
        const bands = Array.from({ length: 5 }, () => ({ y: random(), h: 0.01 + random() * 0.05, shift: (random() - 0.5) * 40 }));

        return {
            draw(ctx, frame) {
                const glitchAt = frame % GLITCH_EVERY;
                const glitching = glitchAt < GLITCH_FOR && frame > GLITCH_FOR;
                // the rain stalls while the screen glitches, then carries on
                const time = frame - (glitching ? glitchAt : 0) - Math.floor(frame / GLITCH_EVERY) * GLITCH_FOR;

                ctx.fillStyle = '#000502';
                ctx.fillRect(0, 0, width, height);
                glow(ctx, width / 2, height * 0.45, Math.max(width, height) * 0.6, '0, 90, 40', 0.28 + 0.06 * Math.sin(frame * 0.01));

                for (const layer of layers) drawLayer(ctx, layer, width, time);

                // The two pills, bobbing gently, each in its own glow.
                for (const [side, color] of [[-1, RED], [1, BLUE]]) {
                    const x = width / 2 + side * pillW * 1.1;
                    const y = pillY + Math.sin(frame * 0.02 + side) * pillW * 0.08;
                    glow(ctx, x, y, pillW * 1.5, color, 0.32 + 0.08 * Math.sin(frame * 0.03 + side * 2));
                    drawPill(ctx, x, y, pillW, side * 0.35 + Math.sin(frame * 0.013 + side) * 0.06, color);
                }

                // The glitch: bright bands torn sideways and a white flash at its start.
                if (glitching) {
                    const k = 1 - glitchAt / GLITCH_FOR;
                    for (const band of bands) {
                        const y = ((band.y + glitchAt * 0.013) % 1) * height;
                        ctx.fillStyle = `rgba(${GREEN}, ${0.16 * k})`;
                        ctx.fillRect(band.shift * k, y, width, band.h * height);
                    }
                    if (glitchAt < 3) {
                        ctx.fillStyle = 'rgba(200, 255, 220, 0.12)';
                        ctx.fillRect(0, 0, width, height);
                    }
                }

                // Scanlines, one path, and a dark vignette at the edges.
                ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
                ctx.beginPath();
                for (let y = 0; y < height; y += 3) ctx.rect(0, y, width, 1);
                ctx.fill();
                const vignette = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.35, width / 2, height / 2, Math.max(width, height) * 0.75);
                vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
                vignette.addColorStop(1, 'rgba(0, 0, 0, 0.75)');
                ctx.fillStyle = vignette;
                ctx.fillRect(0, 0, width, height);
            },
        };
    },
};
