/**
 * The berlin skin: a long night in the city, drawn from scratch. Club lights sweep the sky behind the television
 * tower and its silver ball, the gate with its columns and four horses is lit from below, a yellow train rattles
 * along the raised track, and in front runs a wall painted end to end with bright shapes, a bear among them.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, makeStars, drawStars, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 45,
    label: 'berlin',
    wallpaper: 'berlin after dark',
    font: 'mono',
    palette: { bg: '#0E1216', bg2: '#28343C', surface: '#13181D', text: '#F0F1EC', accent: '#FFD60A', accent2: '#FF6B97' },
};

const PAINT = ['#FF4F81', '#FFD60A', '#23C4B4', '#3E7BFA', '#FF7A2F', '#9B5DE5', '#F4F1E8', '#7ED957'];
const BEAMS = ['255, 107, 151', '80, 220, 210', '255, 214, 60', '140, 120, 255'];

function makeBlocks(random, width, base, unit) {
    const blocks = [];
    for (let x = -random() * unit * 4; x < width;) {
        const cols = 4 + Math.floor(random() * 6);
        const rows = 3 + Math.floor(random() * 6);
        const lit = Array.from({ length: cols * rows }, () => (random() < 0.32 ? random() * TAU : -1));
        blocks.push({ x, y: base - rows * unit * 1.2 - unit * 0.5, w: cols * unit, cols, rows, lit, warm: random() < 0.7 });
        x += cols * unit + random() * unit;
    }
    return blocks;
}

function drawBlocks(ctx, blocks, base, unit, frame) {
    for (const { x, y, w, cols, lit, warm } of blocks) {
        ctx.fillStyle = '#1A2229';
        ctx.fillRect(x, y, w, base - y + 2);
        lit.forEach((phase, i) => {
            if (phase < 0) return;
            ctx.fillStyle = `rgba(${warm ? '255, 206, 128' : '170, 214, 255'}, ${0.5 + 0.22 * Math.sin(frame * 0.007 + phase)})`;
            ctx.fillRect(x + ((i % cols) + 0.28) * unit, y + (Math.floor(i / cols) * 1.2 + 0.5) * unit, unit * 0.44, unit * 0.6);
        });
    }
}

// The television tower: a slim shaft, the ball with its windows, the striped mast.
function drawTvTower(ctx, x, base, h, frame) {
    const shaft = ctx.createLinearGradient(x - h * 0.03, 0, x + h * 0.03, 0);
    shaft.addColorStop(0, '#C9D3D8');
    shaft.addColorStop(1, '#5E6B73');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(x - h * 0.036, base);
    ctx.quadraticCurveTo(x - h * 0.014, base - h * 0.25, x - h * 0.011, base - h * 0.6);
    ctx.lineTo(x + h * 0.011, base - h * 0.6);
    ctx.quadraticCurveTo(x + h * 0.014, base - h * 0.25, x + h * 0.036, base);
    ctx.fill();
    const r = h * 0.056;
    const by = base - h * 0.62;
    glow(ctx, x, by, r * 3.4, '200, 225, 240', 0.3);
    const ball = ctx.createRadialGradient(x - r * 0.35, by - r * 0.4, r * 0.1, x, by, r);
    ball.addColorStop(0, '#FFFFFF');
    ball.addColorStop(0.5, '#A9BAC4');
    ball.addColorStop(1, '#4C5A63');
    ctx.fillStyle = ball;
    ctx.beginPath();
    ctx.arc(x, by, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#26313A';
    ctx.fillRect(x - r * 0.98, by - r * 0.05, r * 1.96, r * 0.34);
    for (let k = 0; k < 9; k += 1) {
        ctx.fillStyle = `rgba(255, 220, 140, ${0.65 + 0.3 * Math.sin(frame * 0.02 + k * 1.7)})`;
        ctx.fillRect(x - r * 0.88 + k * r * 0.2, by + r * 0.03, r * 0.12, r * 0.17);
    }
    ctx.fillStyle = '#8C9AA2';
    ctx.fillRect(x - h * 0.009, by - r - h * 0.05, h * 0.018, h * 0.055);
    const foot = by - r - h * 0.05;
    for (let k = 0; k < 8; k += 1) {
        ctx.fillStyle = k % 2 ? '#F1F1EC' : '#E5383B';
        const half = h * lerp(0.0062, 0.002, k / 7);
        ctx.fillRect(x - half, foot - (k + 1) * h * 0.031, half * 2, h * 0.0315);
    }
    const blink = 0.5 + 0.5 * Math.sin(frame * 0.05);
    glow(ctx, x, foot - h * 0.25, h * 0.045, '255, 60, 60', 0.8 * blink);
}

// The gate: six pairs of columns, the attic, and a chariot with four horses on top.
function drawGate(ctx, x, base, w, frame) {
    const h = w * 0.44;
    glow(ctx, x, base - h * 0.35, w * 0.72, '255, 190, 100', 0.34 + 0.03 * Math.sin(frame * 0.02));
    ctx.fillStyle = '#3A2D24';
    ctx.fillRect(x - w * 0.47, base - h * 0.74, w * 0.94, h * 0.74);
    for (let k = 0; k < 5; k += 1) {
        const half = k === 2 ? 0.062 : 0.045;
        const cx = x + [-0.345, -0.18, 0, 0.18, 0.345][k] * w;
        const inside = ctx.createLinearGradient(0, base - h * 0.7, 0, base);
        inside.addColorStop(0, '#7A4F2C');
        inside.addColorStop(1, '#FFC873');
        ctx.fillStyle = inside;
        ctx.fillRect(cx - half * w, base - h * 0.7, half * w * 2, h * 0.7);
    }
    for (const u of [-0.44, -0.262, -0.09, 0.09, 0.262, 0.44]) {
        const stone = ctx.createLinearGradient(x + (u - 0.026) * w, 0, x + (u + 0.026) * w, 0);
        stone.addColorStop(0, '#F9DEB0');
        stone.addColorStop(1, '#AC7F50');
        ctx.fillStyle = stone;
        ctx.fillRect(x + (u - 0.024) * w, base - h * 0.72, w * 0.048, h * 0.72);
        ctx.fillRect(x + (u - 0.033) * w, base - h * 0.05, w * 0.066, h * 0.05);
        ctx.fillRect(x + (u - 0.033) * w, base - h * 0.74, w * 0.066, h * 0.04);
    }
    ctx.fillStyle = '#E3BD88';
    ctx.fillRect(x - w * 0.51, base - h * 0.86, w * 1.02, h * 0.13);
    ctx.fillStyle = '#C79C68';
    for (let k = 0; k < 24; k += 1) ctx.fillRect(x - w * 0.49 + k * w * 0.0415, base - h * 0.84, w * 0.02, h * 0.07);
    ctx.fillStyle = '#EFCB97';
    ctx.fillRect(x - w * 0.53, base - h * 0.89, w * 1.06, h * 0.035);
    ctx.fillRect(x - w * 0.32, base - h * 1.02, w * 0.64, h * 0.14);
    ctx.fillRect(x - w * 0.14, base - h * 1.08, w * 0.28, h * 0.07);
    // the horses, the driver and her staff, in green copper
    const roof = base - h * 1.08;
    const s = w * 0.05;
    ctx.fillStyle = '#6FBFA4';
    ctx.strokeStyle = '#6FBFA4';
    ctx.lineCap = 'round';
    for (const k of [-1.7, -0.6, 0.6, 1.7]) {
        const lean = k * 0.12;
        ctx.beginPath();
        ctx.ellipse(x + k * s, roof - s * 0.85, s * 0.3, s * 0.42, lean, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(x + (k + lean) * s, roof - s * 1.5, s * 0.17, s * 0.34, lean * 2, 0, TAU);
        ctx.fill();
        ctx.lineWidth = s * 0.14;
        ctx.beginPath();
        ctx.moveTo(x + (k - 0.16) * s, roof - s * 0.6);
        ctx.lineTo(x + (k - 0.2) * s, roof);
        ctx.moveTo(x + (k + 0.16) * s, roof - s * 0.6);
        ctx.lineTo(x + (k + 0.3) * s, roof - s * 0.2);
        ctx.stroke();
    }
    ctx.fillRect(x - s * 0.2, roof - s * 2.4, s * 0.4, s * 1.7);
    ctx.beginPath();
    ctx.arc(x, roof - s * 2.6, s * 0.2, 0, TAU);
    ctx.fill();
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.moveTo(x + s * 0.45, roof - s * 0.9);
    ctx.lineTo(x + s * 0.45, roof - s * 3.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + s * 0.45, roof - s * 3.35, s * 0.24, 0, TAU);
    ctx.stroke();
}

function drawTrain(ctx, x, y, s, cars) {
    for (let c = 0; c < cars; c += 1) {
        const cx = x - c * 124 * s;
        ctx.fillStyle = '#FFD000';
        ctx.fillRect(cx - 60 * s, y - 34 * s, 120 * s, 30 * s);
        ctx.fillStyle = '#D9A900';
        ctx.fillRect(cx - 60 * s, y - 12 * s, 120 * s, 3 * s);
        ctx.fillStyle = '#4C565C';
        ctx.fillRect(cx - 56 * s, y - 38 * s, 112 * s, 4 * s);
        ctx.fillStyle = '#20282D';
        ctx.fillRect(cx - 48 * s, y - 4 * s, 22 * s, 4 * s);
        ctx.fillRect(cx + 26 * s, y - 4 * s, 22 * s, 4 * s);
        for (let k = 0; k < 6; k += 1) {
            ctx.fillStyle = k === 1 || k === 4 ? '#FFF0C2' : '#FFE59A';
            ctx.fillRect(cx + (-54 + k * 18.4) * s, y - 29 * s, 14 * s, (k === 1 || k === 4 ? 23 : 13) * s);
        }
    }
    glow(ctx, x + 60 * s, y - 13 * s, 34 * s, '255, 246, 200', 0.7);
}

// One panel of the painted wall: big flat shapes in a few bright colors.
function makePanel(random, i) {
    const first = Math.floor(random() * PAINT.length);
    return {
        kind: i % 6,
        colors: [0, 2, 3, 5].map((k) => PAINT[(first + k) % PAINT.length]),
        shapes: Array.from({ length: 7 }, () => [random(), random(), random()]),
    };
}

function drawBear(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y + s * 0.34, s * 0.34, s * 0.42, 0, 0, TAU);
    ctx.fill();
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(x + side * s * 0.22, y - s * 0.38, s * 0.11, 0, TAU);
        ctx.fill();
        ctx.save();
        ctx.translate(x + side * s * 0.34, y + s * 0.12);
        ctx.rotate(side * 0.75);
        ctx.fillRect(-s * 0.08, -s * 0.44, s * 0.16, s * 0.5);
        ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(x, y - s * 0.18, s * 0.28, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#F4F1E8';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.09, s * 0.14, s * 0.1, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#14181C';
    for (const [dx, dy, r] of [[-0.1, -0.24, 0.032], [0.1, -0.24, 0.032], [0, -0.13, 0.042]]) {
        ctx.beginPath();
        ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
        ctx.fill();
    }
}

function drawPanel(ctx, { kind, colors, shapes }, x, y, w, h) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.fillStyle = colors[0];
    ctx.fillRect(x, y, w, h);
    if (kind === 0) {
        // the bear in front of a sun
        ctx.fillStyle = colors[1];
        ctx.beginPath();
        ctx.arc(x + w / 2, y + h * 0.55, h * 0.46, 0, TAU);
        ctx.fill();
        drawBear(ctx, x + w / 2, y + h * 0.52, h * 0.72, '#2B2320');
    } else if (kind === 1) {
        for (let k = 0; k < 9; k += 1) {
            ctx.fillStyle = colors[1 + (k % 3)];
            ctx.beginPath();
            ctx.moveTo(x + w / 2, y + h);
            ctx.arc(x + w / 2, y + h, w, Math.PI + (k / 9) * Math.PI, Math.PI + ((k + 0.55) / 9) * Math.PI);
            ctx.fill();
        }
    } else if (kind === 2) {
        for (const [a, b, c] of shapes) {
            ctx.fillStyle = colors[1 + Math.floor(c * 3)];
            ctx.beginPath();
            ctx.arc(x + a * w, y + b * h, h * (0.12 + c * 0.2), 0, TAU);
            ctx.fill();
        }
    } else if (kind === 3) {
        // two faces in profile, nose to nose
        for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(x + w / 2, y);
            ctx.scale(side, 1);
            ctx.fillStyle = side < 0 ? colors[1] : colors[2];
            ctx.beginPath();
            ctx.moveTo(w / 2, 0);
            ctx.lineTo(h * 0.22, 0);
            ctx.quadraticCurveTo(h * 0.2, h * 0.26, h * 0.17, h * 0.34);
            ctx.lineTo(h * 0.03, h * 0.5);
            ctx.lineTo(h * 0.14, h * 0.55);
            ctx.quadraticCurveTo(h * 0.04, h * 0.62, h * 0.13, h * 0.67);
            ctx.quadraticCurveTo(h * 0.05, h * 0.73, h * 0.15, h * 0.78);
            ctx.quadraticCurveTo(h * 0.12, h * 0.94, h * 0.3, h * 0.95);
            ctx.lineTo(h * 0.34, h);
            ctx.lineTo(w / 2, h);
            ctx.fill();
            ctx.fillStyle = '#14181C';
            ctx.beginPath();
            ctx.ellipse(h * 0.28, h * 0.37, h * 0.055, h * 0.03, 0, 0, TAU);
            ctx.fill();
            ctx.restore();
        }
    } else if (kind === 4) {
        ctx.lineWidth = h * 0.13;
        for (let k = 0; k < 6; k += 1) {
            ctx.strokeStyle = colors[1 + (k % 3)];
            ctx.beginPath();
            for (let u = 0; u <= 1.001; u += 0.05) ctx.lineTo(x + u * w, y + h * (k / 5) + Math.sin(u * 9 + k * 0.4) * h * 0.1);
            ctx.stroke();
        }
    } else {
        // a heart over stripes
        ctx.fillStyle = colors[1];
        for (let k = 0; k < 6; k += 2) ctx.fillRect(x + (k * w) / 6, y, w / 6, h);
        const s = h * 0.36;
        const cx = x + w / 2;
        const cy = y + h * 0.42;
        ctx.fillStyle = colors[2];
        ctx.beginPath();
        ctx.moveTo(cx, cy + s);
        ctx.bezierCurveTo(cx - s * 1.9, cy - s * 0.1, cx - s * 0.8, cy - s * 1.2, cx, cy - s * 0.35);
        ctx.bezierCurveTo(cx + s * 0.8, cy - s * 1.2, cx + s * 1.9, cy - s * 0.1, cx, cy + s);
        ctx.fill();
    }
    ctx.restore();
}

export default {
    create({ width, height }) {
        const random = rng(1989);
        const phone = width < 700;
        const small = Math.min(width, height);
        const wallH = height * 0.13;
        const wallY = height * 0.85;
        const track = height * 0.755;
        const unit = clamp(small * 0.016, 8, 15);
        const stars = makeStars(random, width, height, { count: 60, share: 0.45, maxSize: 1.1 });
        const blocks = makeBlocks(random, width, wallY, unit);
        const panelW = wallH * 1.45;
        const panels = Array.from({ length: Math.ceil(width / panelW) }, (_, i) => makePanel(random, i));
        const scale = clamp(height / 900, 0.7, 1.2);
        const beams = BEAMS.map((color, i) => ({ color, x: width * [0.24, 0.38, 0.55, 0.66][i], phase: i * 1.7, speed: 0.004 + i * 0.0011 }));
        const gateW = Math.min(width * (phone ? 0.52 : 0.27), height * 0.42);
        const pillars = Math.ceil(width / (150 * scale)) + 1;

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#0A0E13'], [0.5, '#18242D'], [0.85, '#4A4356']]);
                drawStars(ctx, stars, frame, '225, 235, 245', 0.6);

                // slow club lights over the roofs
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const { color, x, phase, speed } of beams) {
                    const a = -Math.PI / 2 + Math.sin(frame * speed + phase) * 0.62;
                    const long = height * 1.05;
                    const beam = ctx.createLinearGradient(x, wallY, x + Math.cos(a) * long, wallY + Math.sin(a) * long);
                    beam.addColorStop(0, `rgba(${color}, 0.34)`);
                    beam.addColorStop(1, `rgba(${color}, 0)`);
                    ctx.fillStyle = beam;
                    ctx.beginPath();
                    ctx.moveTo(x, wallY);
                    ctx.lineTo(x + Math.cos(a - 0.05) * long, wallY + Math.sin(a - 0.05) * long);
                    ctx.lineTo(x + Math.cos(a + 0.05) * long, wallY + Math.sin(a + 0.05) * long);
                    ctx.fill();
                }
                ctx.restore();

                drawTvTower(ctx, width * (phone ? 0.76 : 0.79), wallY, height * (phone ? 0.62 : 0.74), frame);
                drawBlocks(ctx, blocks, wallY, unit, frame);

                // the raised track and the train
                ctx.fillStyle = '#39464E';
                for (let k = 0; k < pillars; k += 1) {
                    const x = k * 150 * scale;
                    ctx.fillRect(x, track, 9 * scale, wallY - track + 4);
                    ctx.beginPath();
                    ctx.moveTo(x - 20 * scale, track);
                    ctx.lineTo(x + 29 * scale, track);
                    ctx.lineTo(x + 9 * scale, track + 22 * scale);
                    ctx.lineTo(x, track + 22 * scale);
                    ctx.fill();
                }
                const cars = phone ? 3 : 4;
                const route = width + cars * 124 * scale + 500;
                drawTrain(ctx, ((frame * 2 + width * 0.1) % route) - 40, track, scale, cars);
                ctx.fillStyle = '#4D5C65';
                ctx.fillRect(0, track, width, 8 * scale);
                ctx.fillStyle = '#74858E';
                ctx.fillRect(0, track, width, 2);

                drawGate(ctx, width * (phone ? 0.31 : 0.24), wallY + 4, gateW, frame);

                // the painted wall with its round top, and the street in front
                for (const [i, panel] of panels.entries()) drawPanel(ctx, panel, i * panelW, wallY, panelW, wallH);
                ctx.fillStyle = 'rgba(14, 18, 22, 0.55)';
                for (let i = 0; i <= panels.length; i += 1) ctx.fillRect(i * panelW - 1.5, wallY, 3, wallH);
                ctx.fillStyle = '#AEB6B8';
                ctx.fillRect(0, wallY - wallH * 0.05, width, wallH * 0.12);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
                ctx.fillRect(0, wallY - wallH * 0.05, width, wallH * 0.03);
                ctx.fillStyle = '#12171B';
                ctx.fillRect(0, wallY + wallH, width, height);
                for (let k = 0; k * 420 < width + 420; k += 1) glow(ctx, k * 420 + 100, wallY, wallH * 1.5, '255, 214, 140', 0.17);
                // a cyclist going home
                const bx = wrap(width * 0.9 - frame * 0.6, width, 60);
                const by = wallY + wallH + 3;
                const s = scale * 1.25;
                ctx.strokeStyle = '#F0F1EC';
                ctx.lineWidth = 1.8 * s;
                ctx.lineCap = 'round';
                ctx.beginPath();
                for (const dx of [-10, 10]) {
                    ctx.moveTo(bx + dx * s + 7 * s, by - 7 * s);
                    ctx.arc(bx + dx * s, by - 7 * s, 7 * s, 0, TAU);
                }
                const pedal = Math.sin(frame * 0.09) * 3 * s;
                ctx.moveTo(bx + 10 * s, by - 7 * s);
                ctx.lineTo(bx + 4 * s, by - 17 * s);
                ctx.lineTo(bx - 7 * s, by - 17 * s);
                ctx.lineTo(bx, by - 7 * s);
                ctx.lineTo(bx + 10 * s, by - 7 * s);
                ctx.moveTo(bx - 10 * s, by - 7 * s);
                ctx.lineTo(bx - 8 * s, by - 21 * s);
                ctx.lineTo(bx - 11 * s, by - 22 * s);
                ctx.moveTo(bx + 4 * s, by - 20 * s);
                ctx.lineTo(bx - 3 * s, by - 14 * s);
                ctx.lineTo(bx + pedal, by - 6 * s);
                ctx.stroke();
                ctx.lineWidth = 4.5 * s;
                ctx.strokeStyle = '#FF6B97';
                ctx.beginPath();
                ctx.moveTo(bx + 4 * s, by - 21 * s);
                ctx.lineTo(bx, by - 32 * s);
                ctx.stroke();
                ctx.lineWidth = 2 * s;
                ctx.beginPath();
                ctx.moveTo(bx, by - 31 * s);
                ctx.lineTo(bx - 10 * s, by - 23 * s);
                ctx.stroke();
                ctx.fillStyle = '#F2C9A8';
                ctx.beginPath();
                ctx.arc(bx - 2 * s, by - 38 * s, 3.8 * s, 0, TAU);
                ctx.fill();
                glow(ctx, bx - 14 * s, by - 18 * s, 20 * s, '255, 246, 200', 0.5);
            },
        };
    },
};
