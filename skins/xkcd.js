/**
 * The xkcd skin: stick figures and a hand-drawn graph on white paper, an homage drawn from scratch (no comic is
 * copied). Every line wobbles a little, as if inked by hand, and the ink "boils" a few times a second. A sketched
 * chart draws its own curve (tabs open against time, going one way only), a figure at a desk types away and says
 * things in a speech bubble, and another walks across the bottom, waving now and then.
 */

import { TAU, wrap } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 100,
    label: 'xkcd',
    wallpaper: 'stick figures',
    font: 'hand',
    palette: { bg: '#FFFFFF', bg2: '#EEF1F6', surface: '#FFFFFF', text: '#1B1B1B', accent: '#96A8C8', accent2: '#C8423B' },
};

const INK = '#1B1B1B';
const BLUE = '#4A6FA5';
const RED = '#C8423B';
const HAND = "'Caveat', 'Comic Sans MS', cursive";
const SAYINGS = [
    'just one more commit', 'it works on my machine', 'who wrote this? oh. me.', 'i should go to bed',
    'the tests pass. suspicious.', 'what if i rewrite it all?', 'ok but in rust', 'found the bug! made two more',
];
const SAY_FOR = 300;

// A small hash in [-1, 1]: the same inputs give the same wobble.
function noise(a, b, c) {
    let h = Math.imul(Math.round(a * 13) ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(Math.round(b * 7) + 0x7F4A7C15, 0xC2B2AE35) ^ Math.imul(c + 1, 0x27D4EB2F);
    h ^= h >>> 15;
    h = Math.imul(h, 0x2C1B3C6D);
    h ^= h >>> 12;
    return ((h >>> 0) / 4294967295) * 2 - 1;
}

// A hand-drawn line: a gentle bow in the middle and slightly off ends, changing every few frames.
function line(ctx, x1, y1, x2, y2, tick, wobble = 1.6) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const bow = noise(x1, y2, tick) * Math.min(wobble * 1.5, len * 0.04);
    ctx.moveTo(x1 + noise(x1, y1, tick + 1) * wobble * 0.5, y1 + noise(y1, x1, tick + 2) * wobble * 0.5);
    ctx.quadraticCurveTo((x1 + x2) / 2 + nx * bow, (y1 + y2) / 2 + ny * bow, x2 + noise(x2, y2, tick + 3) * wobble * 0.5, y2 + noise(y2, x2, tick + 4) * wobble * 0.5);
}

// A wobbly circle.
function circle(ctx, x, y, r, tick) {
    const steps = 14;
    for (let i = 0; i <= steps; i += 1) {
        const a = (i / steps) * TAU;
        const rr = r * (1 + noise(i % steps, r, tick) * 0.05);
        const px = x + Math.cos(a) * rr;
        const py = y + Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
    }
}

// A stick figure standing with its feet at (x, y), `s` tall; `pose` moves arms and legs.
function figure(ctx, x, y, s, tick, { step = 0, armL = 0.5, armR = 0.5, sitting = false } = {}) {
    const head = s * 0.13;
    const hip = sitting ? y - s * 0.32 : y - s * 0.45;
    const neck = hip - s * 0.38;
    ctx.beginPath();
    circle(ctx, x, neck - head, head, tick);
    line(ctx, x, neck, x, hip, tick);
    // arms from the shoulders
    const shoulder = neck + s * 0.06;
    line(ctx, x, shoulder, x - Math.cos(armL) * s * 0.28, shoulder + Math.sin(armL) * s * 0.28, tick);
    line(ctx, x, shoulder, x + Math.cos(armR) * s * 0.28, shoulder + Math.sin(armR) * s * 0.28, tick);
    if (sitting) {
        line(ctx, x, hip, x + s * 0.26, hip, tick);
        line(ctx, x + s * 0.26, hip, x + s * 0.26, y, tick);
    } else {
        line(ctx, x, hip, x - s * 0.18 * Math.sin(step) - s * 0.06, y, tick);
        line(ctx, x, hip, x + s * 0.18 * Math.sin(step) + s * 0.06, y, tick);
    }
    ctx.stroke();
}

export default {
    create({ width, height }) {
        const portrait = height > width;
        const s = Math.min(height * 0.22, width * (portrait ? 0.3 : 0.13));
        const floor = height * (portrait ? 0.86 : 0.88);
        const deskX = width * (portrait ? 0.3 : 0.2);
        const chart = portrait
            ? { x: width * 0.14, y: height * 0.14, w: width * 0.74, h: height * 0.3 }
            : { x: width * 0.56, y: height * 0.14, w: width * 0.34, h: height * 0.4 };
        const textSize = Math.max(14, Math.min(24, s * 0.14));

        return {
            draw(ctx, frame) {
                const tick = Math.floor(frame / 8);
                ctx.fillStyle = '#FFFFFF';
                ctx.fillRect(0, 0, width, height);
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.strokeStyle = INK;
                ctx.fillStyle = INK;
                ctx.lineWidth = Math.max(1.8, s * 0.016);

                // the floor
                ctx.beginPath();
                line(ctx, width * 0.04, floor, width * 0.96, floor, tick, 3);
                ctx.stroke();

                // the chart: axes with arrows, labels, and a curve that draws itself
                const { x, y, w, h } = chart;
                ctx.beginPath();
                line(ctx, x, y + h, x, y, tick);
                line(ctx, x, y, x - 6, y + 10, tick);
                line(ctx, x, y, x + 6, y + 10, tick);
                line(ctx, x, y + h, x + w, y + h, tick);
                line(ctx, x + w, y + h, x + w - 10, y + h - 6, tick);
                line(ctx, x + w, y + h, x + w - 10, y + h + 6, tick);
                ctx.stroke();
                ctx.font = `${textSize}px ${HAND}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                ctx.fillText('time', x + w / 2, y + h + 8);
                ctx.save();
                ctx.translate(x - 10, y + h / 2);
                ctx.rotate(-TAU / 4);
                ctx.textBaseline = 'bottom';
                ctx.fillText('tabs open', 0, 0);
                ctx.restore();
                const drawn = Math.min(1, (frame % 900) / 600);
                ctx.strokeStyle = RED;
                ctx.beginPath();
                const points = 40;
                for (let i = 0; i <= points * drawn; i += 1) {
                    const u = i / points;
                    const v = 0.08 + 0.85 * (u ** 2.6) + 0.04 * Math.sin(u * 20);
                    const px = x + 6 + u * (w - 20) + noise(i, 1, tick) * 1.2;
                    const py = y + h - 6 - v * (h - 14) + noise(i, 2, tick) * 1.2;
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.stroke();
                if (drawn >= 1) {
                    ctx.fillStyle = RED;
                    ctx.textAlign = 'right';
                    ctx.textBaseline = 'top';
                    ctx.fillText('you are here', x + w - 22, y + 4);
                }
                ctx.strokeStyle = INK;
                ctx.fillStyle = INK;

                // the desk, the laptop and the figure typing at it
                ctx.beginPath();
                line(ctx, deskX - s * 0.05, floor - s * 0.42, deskX + s * 0.75, floor - s * 0.42, tick);
                line(ctx, deskX + s * 0.05, floor - s * 0.42, deskX + s * 0.05, floor, tick);
                line(ctx, deskX + s * 0.65, floor - s * 0.42, deskX + s * 0.65, floor, tick);
                // laptop
                line(ctx, deskX + s * 0.25, floor - s * 0.44, deskX + s * 0.55, floor - s * 0.44, tick);
                line(ctx, deskX + s * 0.55, floor - s * 0.44, deskX + s * 0.62, floor - s * 0.68, tick);
                ctx.stroke();
                const typing = Math.sin(frame * 0.6) * 0.15;
                // both hands on the keyboard
                figure(ctx, deskX - s * 0.12, floor, s, tick, { sitting: true, armL: Math.PI - 0.35 + typing, armR: 0.25 - typing });
                // its chair
                ctx.beginPath();
                line(ctx, deskX - s * 0.3, floor - s * 0.3, deskX + s * 0.05, floor - s * 0.3, tick);
                line(ctx, deskX - s * 0.3, floor - s * 0.3, deskX - s * 0.3, floor - s * 0.62, tick);
                line(ctx, deskX - s * 0.25, floor - s * 0.3, deskX - s * 0.25, floor, tick);
                ctx.stroke();

                // the speech bubble
                const saying = SAYINGS[Math.floor(frame / SAY_FOR) % SAYINGS.length];
                if (frame % SAY_FOR > 40) {
                    ctx.font = `${textSize}px ${HAND}`;
                    const tw = ctx.measureText(saying).width;
                    const bx = Math.min(width - tw / 2 - 20, Math.max(tw / 2 + 20, deskX - s * 0.12 + s * 0.2));
                    const by = floor - s * 1.25;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'bottom';
                    ctx.fillText(saying, bx, by);
                    ctx.beginPath();
                    line(ctx, bx - tw * 0.1, by + 4, deskX - s * 0.1, floor - s * 1.04, tick);
                    ctx.stroke();
                }

                // the walker, waving now and then
                // it stands still while it waves, then walks on from there
                const waving = frame % 700 > 560;
                const walked = Math.floor(frame / 700) * 560 + Math.min(frame % 700, 560);
                const step = waving ? 0 : walked * 0.12;
                figure(ctx, wrap(walked * 0.6, width, s), floor, s * 0.9, tick, {
                    step,
                    armL: 1.2 + Math.sin(step) * 0.3,
                    armR: waving ? -1.1 + Math.sin(frame * 0.25) * 0.35 : 1.2 - Math.sin(step) * 0.3,
                });

                // a little doodle: a sun with uneven rays
                const sunX = portrait ? width * 0.82 : width * 0.12;
                const sunY = portrait ? height * 0.56 : height * 0.18;
                const sr = s * 0.12;
                ctx.beginPath();
                circle(ctx, sunX, sunY, sr, tick);
                for (let i = 0; i < 9; i += 1) {
                    const a = (i / 9) * TAU + frame * 0.002;
                    line(ctx, sunX + Math.cos(a) * sr * 1.4, sunY + Math.sin(a) * sr * 1.4, sunX + Math.cos(a) * sr * 2, sunY + Math.sin(a) * sr * 2, tick);
                }
                ctx.strokeStyle = BLUE;
                ctx.stroke();
                ctx.lineCap = 'butt';
                ctx.lineJoin = 'miter';
            },
        };
    },
};
