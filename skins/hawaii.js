/**
 * The hawaii skin: a still island morning, drawn from scratch. Green pleated cliffs step back into the mist behind a
 * clear turquoise bay, a faint rainbow stands over them, and small waves fold onto pale sand. Palm fronds hang in
 * from the corner, an outrigger canoe crosses far out, and the clouds turn from rose to white.
 */

import { rng, TAU, lerp, clamp, haze, linear, skyGradient, makeClouds, drawClouds, makeRidge, fillUnder, makeGlints, drawGlints, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 43,
    label: 'hawaii',
    wallpaper: 'aloha beach',
    font: 'nunito',
    palette: { bg: '#DDF6F5', bg2: '#B9EBE3', surface: '#FFFFFF', text: '#12414B', accent: '#FF7D69', accent2: '#0E7C84' },
};

// A frond: a curved rib with fine leaflets hanging from both sides, lit along the rib.
function drawFrond(ctx, x, y, a, long, bend, dark, light) {
    const [cx, cy] = [x + Math.cos(a) * long * 0.55, y + Math.sin(a) * long * 0.55];
    const [ex, ey] = [x + Math.cos(a + bend) * long, y + Math.sin(a + bend) * long];
    const at = (t) => [(1 - t) ** 2 * x + 2 * t * (1 - t) * cx + t * t * ex, (1 - t) ** 2 * y + 2 * t * (1 - t) * cy + t * t * ey];
    for (const side of [-1, 1]) {
        ctx.fillStyle = side < 0 ? light : dark;
        ctx.beginPath();
        for (let i = 2; i < 44; i += 1) {
            const t = i / 44;
            const [px, py] = at(t);
            const [qx, qy] = at(Math.min(1, t + 0.02));
            const dir = Math.atan2(qy - py, qx - px);
            const leaf = long * 0.27 * Math.sin(Math.min(1, t * 1.05 + 0.08) * Math.PI) ** 0.62;
            const out = dir + side * lerp(1.15, 0.5, t);
            const tipX = px + Math.cos(out) * leaf;
            const tipY = py + Math.sin(out) * leaf + leaf * 0.2;
            const w = long * 0.0085;
            ctx.moveTo(px - Math.cos(dir) * w, py - Math.sin(dir) * w);
            ctx.quadraticCurveTo((px + tipX) / 2 + Math.cos(dir) * w * 2, (py + tipY) / 2 - leaf * 0.05, tipX, tipY);
            ctx.lineTo(px + Math.cos(dir) * w, py + Math.sin(dir) * w);
        }
        ctx.fill();
    }
    ctx.strokeStyle = '#B7CE86';
    ctx.lineWidth = Math.max(0.8, long * 0.006);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();
}

export default {
    create({ width, height }) {
        const random = rng(808);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const sea = height * 0.62;
        const shore = height * 0.86;
        const clouds = makeClouds(random, 8, 0.1, 0.42, { size: 1.3 });
        const mist = makeClouds(random, 5, 0.46, 0.6, { size: 1.1, speed: 0.04 });
        const glints = makeGlints(random, 130);

        // cliffs falling from the left to the sea, each one nearer, taller and greener
        const cliffs = [
            { end: 1.02, tall: 0.15, top: '#A9CFD0', foot: '#CDE4DC', cut: 0.1 },
            { end: phone ? 0.86 : 0.76, tall: 0.24, top: '#74AFA8', foot: '#B4D8C4', cut: 0.16 },
            { end: phone ? 0.62 : 0.52, tall: 0.35, top: '#3F8C7C', foot: '#92C79F', cut: 0.24 },
            { end: phone ? 0.36 : 0.29, tall: 0.47, top: '#1F6A60', foot: '#6BAF7C', cut: 0.3 },
        ].map((c) => {
            const line = makeRidge(random, width * c.end, 0, 1, { detail: 6, rough: 0.55 }).map(([x, y]) => {
                const t = clamp(x / (width * c.end), 0, 1);
                return [x, sea + 2 - height * c.tall * (1 - t ** 3.2) * (0.8 - y * 0.26)];
            });
            // folds run down from the crest, each a lit and a shaded side
            const folds = [];
            for (let i = 2; i < line.length - 2; i += 2) {
                const [x, y] = line[i];
                const w = width * c.end * 0.022;
                folds.push([x, y, w * (0.8 + random() * 0.9), (sea - y) * (0.62 + random() * 0.4), (random() - 0.2) * w * 1.6]);
            }
            return { ...c, line, folds };
        });
        const bow = { x: width * (phone ? 0.86 : 0.7), y: sea + height * 0.1, r: Math.min(height * 0.52, width * 0.8) };
        const bands = ['255, 122, 122', '255, 176, 110', '255, 232, 140', '150, 226, 160', '130, 200, 240', '176, 160, 236'];
        const fronds = [[2.72, 0.42], [2.36, 0.3], [2.02, 0.16], [1.72, -0.1],
            [3.05, 0.34]].map(([a, bend], i) => ({ a, bend: -bend, long: (300 - i * 14 + random() * 40) * s * (phone ? 1.05 : 1.15), phase: random() * TAU }));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, sea, [[0, '#7CC7DC'], [0.35, '#A9DEE4'], [0.65, '#DDF0E6'], [0.86, '#FFE9D2'], [1, '#FFDCC4']]);
                haze(ctx, width * 0.62, sea, width * 0.6 + 160, height * 0.36, '255, 246, 214', 0.75);
                drawClouds(ctx, clouds, frame, width, height, '255, 255, 255', 0.6);
                drawClouds(ctx, clouds.slice(0, 4), frame + 900, width, height * 1.07, '255, 196, 184', 0.34);

                ctx.lineWidth = bow.r * 0.02;
                const show = 0.24 + 0.07 * Math.sin(frame * 0.004);
                for (const [i, color] of bands.entries()) {
                    ctx.strokeStyle = `rgba(${color}, ${show})`;
                    ctx.beginPath();
                    ctx.arc(bow.x, bow.y, bow.r * (1 - i * 0.019), Math.PI, TAU);
                    ctx.stroke();
                }

                for (const [i, c] of cliffs.entries()) {
                    const peak = sea - height * c.tall;
                    fillUnder(ctx, c.line, sea + 2, linear(ctx, 0, peak, 0, sea, [[0, c.top], [1, c.foot]]));
                    ctx.fillStyle = linear(ctx, 0, peak, 0, sea, [[0, `rgba(12, 62, 62, ${c.cut})`], [1, 'rgba(12, 62, 62, 0)']]);
                    ctx.beginPath();
                    for (const [x, y, w, h, lean] of c.folds) {
                        ctx.moveTo(x, y);
                        ctx.quadraticCurveTo(x + w * 0.2, y + h * 0.5, x + lean, y + h);
                        ctx.quadraticCurveTo(x + w * 1.1, y + h * 0.6, x, y);
                    }
                    ctx.fill();
                    ctx.fillStyle = linear(ctx, 0, peak, 0, sea, [[0, `rgba(240, 252, 206, ${c.cut * 0.75})`], [1, 'rgba(240, 252, 206, 0)']]);
                    ctx.beginPath();
                    for (const [x, y, w, h, lean] of c.folds) {
                        ctx.moveTo(x, y);
                        ctx.quadraticCurveTo(x - w * 0.8, y + h * 0.5, x + lean - w * 0.4, y + h * 0.92);
                        ctx.quadraticCurveTo(x, y + h * 0.5, x, y);
                    }
                    ctx.fill();
                    haze(ctx, width * c.end * 0.5, sea, width * c.end * 0.7, 46 * s, '255, 250, 240', 0.5);
                    if (i === 1) drawClouds(ctx, mist, frame, width, height, '255, 255, 255', 0.5);
                }

                ctx.fillStyle = linear(ctx, 0, sea, 0, shore + 20 * s, [[0, '#6CC4CC'], [0.25, '#3DB2BE'], [0.6, '#5ECBC8'], [0.88, '#A9E6DA'], [1, '#D6F3E6']]);
                ctx.fillRect(0, sea, width, height - sea);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
                ctx.fillRect(0, sea, width, 1);
                drawGlints(ctx, glints, frame, { x: width * 0.62, y0: sea + 4, y1: shore, near: width * 0.26, far: width * 0.5, color: '255, 255, 255', alpha: 0.65 });

                // the canoe, small and far
                const cx = wrap(width * 0.5 + frame * 0.09, width, 60);
                const cy = sea + 26 * s + Math.sin(frame * 0.02) * 1.2;
                ctx.strokeStyle = '#23525A';
                ctx.fillStyle = '#23525A';
                ctx.lineWidth = 1.5 * s;
                ctx.beginPath();
                ctx.moveTo(cx - 27 * s, cy - 4 * s);
                ctx.quadraticCurveTo(cx, cy + 6 * s, cx + 28 * s, cy - 5 * s);
                ctx.quadraticCurveTo(cx, cy + 1 * s, cx - 27 * s, cy - 4 * s);
                ctx.fill();
                ctx.beginPath();
                ctx.moveTo(cx - 14 * s, cy + 6 * s);
                ctx.lineTo(cx + 15 * s, cy + 6 * s);
                for (const dx of [-8, 8]) {
                    ctx.moveTo(cx + dx * s, cy);
                    ctx.quadraticCurveTo(cx + dx * s, cy + 3 * s, cx + (dx + 2) * s, cy + 6 * s);
                }
                ctx.stroke();
                for (const dx of [-13, -3, 7, 16]) {
                    ctx.beginPath();
                    ctx.ellipse(cx + dx * s, cy - 5 * s, 1.6 * s, 4 * s, 0.2, 0, TAU);
                    ctx.arc(cx + (dx + 1) * s, cy - 10.5 * s, 1.5 * s, 0, TAU);
                    ctx.fill();
                }

                // swells folding toward the sand
                for (let i = 0; i < 4; i += 1) {
                    const t = ((frame * 0.0009 + i / 4) % 1);
                    const y = lerp(sea + height * 0.07, shore, t ** 1.4);
                    const a = Math.sin(t * Math.PI) * 0.75;
                    const amp = lerp(2, 9, t) * s;
                    const wave = (x) => y + Math.sin(x * 0.0055 + i * 2 + frame * 0.002) * amp + Math.sin(x * 0.014 + i) * amp * 0.35;
                    ctx.beginPath();
                    for (let x = 0; x <= width + 12; x += 12) ctx.lineTo(x, wave(x));
                    for (let x = width + 12; x >= 0; x -= 12) ctx.lineTo(x, wave(x) + lerp(1.4, 7, t) * s * (0.55 + 0.45 * Math.sin(x * 0.011 + i * 3)));
                    ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
                    ctx.fill();
                    ctx.beginPath();
                    for (let x = 0; x <= width + 12; x += 12) ctx.lineTo(x, wave(x) - 1);
                    for (let x = width + 12; x >= 0; x -= 12) ctx.lineTo(x, wave(x) - lerp(3, 14, t) * s);
                    ctx.fillStyle = `rgba(18, 138, 150, ${a * 0.24})`;
                    ctx.fill();
                }

                // sand, wet where the last wave reached
                const reach = 9 * s * Math.sin(frame * 0.0113);
                const edge = (x) => shore + reach + Math.sin(x * 0.004 + 1) * 13 * s + Math.sin(x * 0.012) * 3 * s;
                const strip = (offset, fill) => {
                    ctx.beginPath();
                    ctx.moveTo(0, height);
                    for (let x = 0; x <= width + 14; x += 14) ctx.lineTo(x, edge(x) + offset);
                    ctx.lineTo(width + 14, height);
                    ctx.fillStyle = fill;
                    ctx.fill();
                };
                strip(-5 * s, 'rgba(255, 255, 255, 0.9)');
                strip(0, '#D9C3A0');
                strip(20 * s, 'rgba(240, 218, 182, 0.55)');
                strip(34 * s, linear(ctx, 0, shore, 0, height, [[0, '#F3DDB9'], [1, '#FBEBCF']]));

                // fronds from the top right corner
                for (const f of fronds) {
                    drawFrond(ctx, width + 26 * s, -14 * s, f.a + Math.sin(frame * 0.009 + f.phase) * 0.025, f.long, f.bend, '#1C6B58', '#3E9468');
                }
            },
        };
    },
};
