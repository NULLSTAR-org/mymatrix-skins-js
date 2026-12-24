/** Three little spirits playing over a mountain lake. */
import { rng, TAU, glow, skyGradient, makeStars, drawStars, makeHills, fillHills, hillY, wrap } from './scene-kit.js';

export const skin = {
    order: 162,
    label: 'ghosts',
    wallpaper: 'the haunted lake',
    font: 'nunito',
    palette: { bg: '#080B23', bg2: '#373175', surface: '#101731', text: '#EFFBFF', accent: '#83FFDE', accent2: '#D1B4FF' },
};

function oval(ctx, x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
}

function spirit(ctx, x, y, radius, t, tint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, radius);
    ctx.rotate(0.15 * Math.sin(t));
    glow(ctx, 0, 0.2, 2.8, tint, 0.36);
    const veil = ctx.createLinearGradient(0, -1, 0, 1.65);
    veil.addColorStop(0, '#FFFFFF');
    veil.addColorStop(0.45, `rgba(${tint},0.96)`);
    veil.addColorStop(1, `rgba(${tint},0.26)`);
    const sway = Math.sin(t * 2) * 0.25;
    ctx.beginPath();
    ctx.arc(0, 0, 1, Math.PI, TAU);
    ctx.bezierCurveTo(1, 0.7, 1.18 + sway, 1, 1.23 + sway, 1.36);
    for (let i = 0; i < 3; i++) {
        const u = 1.23 + sway - i * 0.82;
        const wave = 0.24 * Math.sin(t * 2 + i * 2);
        ctx.bezierCurveTo(u - 0.3, 1.94 + wave, u - 0.54, 0.81 + wave, u - 0.82, 1.36);
    }
    ctx.bezierCurveTo(-1.16 + sway, 1, -1, 0.7, -1, 0);
    ctx.fillStyle = veil;
    ctx.fill();
    const look = 0.21 * Math.sin(t * 0.6);
    const blink = Math.max(0.019, Math.min(0.19, 9 * (1 - Math.cos(t * 1.4))));
    for (const side of [-1, 1]) {
        oval(ctx, side * 0.94, 0.54, 0.18, 0.37, veil, side * (0.85 + 0.5 * Math.sin(t * 2 + side)));
        oval(ctx, side * 0.36 + look, 0, 0.105, blink, '#151536');
        oval(ctx, side * 0.57 + look, 0.24, 0.14, 0.064, '#FF89B9AA');
    }
    oval(ctx, look, 0.26, 0.072, 0.1 + 0.04 * Math.sin(t * 2), '#322657');
    ctx.restore();
}

export default {
    create({ width: w, height: h }) {
        const random = rng(1031);
        const unit = Math.min(w, h);
        const water = h * 0.69;
        const moon = w * 0.59;
        const stars = makeStars(random, w, h, { count: 175, share: 0.54 });
        const ridges = ['#494581', '#292852', '#101732'].map((color, i) => {
            const line = makeHills(random, w, h * (0.52 + i * 0.075), h * 0.055);
            const trees = Array.from({ length: 140 }, () => {
                const x = random() * w;
                return { x, y: hillY(line, x), size: unit * (0.012 + random() * 0.095 * Math.abs(2 * x / w - 1)) };
            });
            return { line, color, trees };
        });
        const lights = Array.from({ length: 68 }, () => [random() * w, random() * h, random() * TAU]);
        const ripples = Array.from({ length: 230 }, () => [random() ** 2, random() - 0.5, random() * TAU]);
        const ghosts = [
            [0.23, 0.49, 0.048, '202, 180, 255'],
            [0.79, 0.41, 0.038, '255, 207, 237'],
            [0.42, 0.54, 0.075, '155, 255, 238'],
        ];
        return {
            draw(ctx, frame) {
                const t = frame / 60;
                skyGradient(ctx, w, h, [[0, '#060923'], [0.32, '#373074'], [0.61, '#C18BD4'], [1, '#0A102B']]);
                drawStars(ctx, stars, frame);
                glow(ctx, moon, h * 0.3, unit * 0.36, '139, 242, 255', 0.65);
                oval(ctx, moon, h * 0.3, unit * 0.113, unit * 0.113, '#DCFFF7');
                for (const { line, color, trees } of ridges) {
                    fillHills(ctx, line, h, color);
                    ctx.beginPath();
                    for (const { x, y, size } of trees) {
                        for (let j = 0; j < 3; j++) {
                            const wide = size * (0.12 + j * 0.045);
                            const top = y - size + j * size * 0.28;
                            ctx.moveTo(x, top);
                            ctx.lineTo(x + wide, top + size * 0.54);
                            ctx.lineTo(x - wide, top + size * 0.54);
                        }
                    }
                    ctx.fill();
                }
                ctx.save();
                ctx.translate(0, water);
                skyGradient(ctx, w, h - water, [[0, '#625099'], [0.28, '#262B62'], [1, '#050C23']]);
                for (const [depth, offset, phase] of ripples) {
                    const x = moon + unit * (offset * (0.16 + depth * 0.42) + 0.025 * Math.sin(t + phase));
                    ctx.globalAlpha = (1 - depth) * (0.35 + 0.25 * Math.sin(t * 2 + phase));
                    ctx.fillStyle = '#C5F9FF';
                    ctx.fillRect(x, depth * (h - water), unit * (0.012 + depth * 0.04), 1.4);
                }
                ctx.restore();
                for (const [cx, cy, size, tint] of ghosts) {
                    const phase = t * 0.8 + cx * 14;
                    const x = w * (cx + 0.08 * Math.sin(phase * 0.52));
                    const y = h * cy + unit * 0.037 * Math.sin(phase * 1.7);
                    spirit(ctx, x, y, unit * size, phase, tint);
                    for (let i = 0; i < 14; i++) {
                        const drift = Math.sin(t * 2 + i * 4);
                        oval(ctx, x + drift * unit * 0.012, water + unit * (0.04 + i * 0.008), unit * size * (0.68 + drift * 0.3), 1, `rgba(${tint},${0.24 - i * 0.016})`);
                    }
                }
                for (const [x, y, p] of lights) {
                    const px = wrap(x + t * 8, w, 10);
                    const py = y + 12 * Math.sin(t + p);
                    const r = 1.1 + Math.sin(t * 1.5 + p);
                    glow(ctx, px, py, r * 6, '105, 255, 211', 0.45);
                    oval(ctx, px, py, r, r, '#ADFFEF');
                }
            },
        };
    },
};
