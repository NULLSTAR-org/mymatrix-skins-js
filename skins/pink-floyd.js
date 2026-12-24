/**
 * Pink Floyd skin: a psychedelic 70s night in deep black-indigo space, an homage drawn from scratch.
 * Low on the left a glass prism catches a thin white beam and fans it out into a shimmering spectrum that
 * slowly sweeps; now and then a spark of light runs down the beam and through the colors.
 * High on the right a huge moon is slowly eclipsed by its dark side, and its corona flares at totality.
 * Faint rings pulse out from the moon like a slow heartbeat, liquid-light color blobs drift through the sky,
 * stars twinkle and a shooting star crosses now and then.
 * On the right an old brick power station with four tall chimneys puffs smoke, an inflatable pink pig
 * bobs on its tether above it, and a brick wall runs along the very bottom.
 */

import { rng, TAU, skyGradient, makeStars, drawStars, glow, clamp } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 139,
    label: 'pink floyd',
    wallpaper: 'prism and flying pig',
    font: 'modern',
    palette: { bg: '#05030D', bg2: '#1A0E3A', surface: '#0A0718', text: '#ECE8F7', accent: '#FF6FB5', accent2: '#5CE1E6' },
};

const PINK = '255, 111, 181';
const MOON = '236, 232, 247';
const INK = '#06040c';
// The spectrum, red to violet, as "r, g, b" triples.
const SPECTRUM = ['255, 59, 59', '255, 150, 40', '255, 226, 60', '70, 220, 110', '60, 150, 255', '160, 90, 255'];

// Bricks for the wall at the bottom: two tones, gathered once so each tone is one path.
function makeBricks(random, width, top, height) {
    const rows = 3;
    const bh = height / rows;
    const bw = bh * 2.3;
    const tones = [[], []];
    for (let r = 0; r < rows; r += 1) {
        const offset = r % 2 ? -bw / 2 : 0;
        for (let x = offset; x < width; x += bw) {
            tones[random() < 0.3 ? 1 : 0].push([x + 1.5, top + r * bh + 1.5, bw - 3, bh - 3]);
        }
    }
    return tones;
}

// The power station: a long brick hall with a taller middle block and a chimney at each corner.
function makeStation(random, right, ground, w) {
    const left = right - w;
    const hallH = w * 0.3;
    const chimneyH = w * 0.62;
    const chimneys = [0.04, 0.2, 0.74, 0.9].map((u) => ({ x: left + u * w, w: w * 0.065, top: ground - hallH - chimneyH }));
    const windows = Array.from({ length: 10 }, (_, i) => ({
        x: left + w * (0.08 + i * 0.087),
        lit: random() < 0.45,
        phase: random() * TAU,
    }));
    return { left, right, ground, w, hallH, chimneys, windows };
}

function drawStation(ctx, st, frame) {
    const { left, ground, w, hallH } = st;
    ctx.fillStyle = INK;
    // Low wings, the tall middle block with its stepped roof, then the chimneys.
    ctx.fillRect(left, ground - hallH * 0.7, w, hallH * 0.7);
    ctx.fillRect(left + w * 0.02, ground - hallH, w * 0.96, hallH * 0.35);
    ctx.fillRect(left + w * 0.3, ground - hallH * 1.25, w * 0.4, hallH * 0.3);
    for (const c of st.chimneys) {
        ctx.beginPath();
        ctx.moveTo(c.x - c.w * 0.6, ground - hallH + 2);
        ctx.lineTo(c.x - c.w * 0.45, c.top);
        ctx.lineTo(c.x + c.w * 0.45, c.top);
        ctx.lineTo(c.x + c.w * 0.6, ground - hallH + 2);
        ctx.fill();
        ctx.fillRect(c.x - c.w * 0.55, c.top - 2, c.w * 1.1, 4);
    }
    // A faint moonlit rim along the left edges.
    ctx.fillStyle = 'rgba(160, 140, 230, 0.18)';
    ctx.fillRect(left, ground - hallH * 0.7, 1.5, hallH * 0.7);
    for (const c of st.chimneys) ctx.fillRect(c.x - c.w * 0.5, c.top, 1.2, ground - hallH - c.top);
    // Tall narrow windows, a few dimly lit.
    for (const win of st.windows) {
        const a = win.lit ? 0.35 + 0.15 * Math.sin(frame * 0.01 + win.phase) : 0.08;
        ctx.fillStyle = `rgba(255, 190, 120, ${a})`;
        ctx.fillRect(win.x, ground - hallH * 0.58, w * 0.03, hallH * 0.36);
    }
}

// The inflatable pig, facing right, centerd on (0, 0) after the caller's transform.
function drawPig(ctx, s) {
    ctx.fillStyle = `rgb(${PINK})`;
    ctx.strokeStyle = 'rgba(120, 30, 80, 0.55)';
    ctx.lineWidth = Math.max(1, s * 0.03);
    // Legs
    for (const lx of [-0.32, -0.12, 0.16, 0.34]) {
        ctx.beginPath();
        ctx.ellipse(lx * s, s * 0.3, s * 0.07, s * 0.12, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
    }
    // Ears (back one first), body, head and snout.
    ctx.beginPath();
    ctx.moveTo(s * 0.32, -s * 0.22);
    ctx.lineTo(s * 0.46, -s * 0.48);
    ctx.lineTo(s * 0.5, -s * 0.18);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.5, s * 0.32, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(s * 0.48, -s * 0.04, s * 0.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(s * 0.67, 0, s * 0.06, s * 0.09, 0, 0, TAU);
    ctx.fillStyle = '#F0559E';
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(90, 20, 60, 0.8)';
    ctx.fillRect(s * 0.66, -s * 0.03, s * 0.02, s * 0.03);
    ctx.fillRect(s * 0.66, s * 0.02, s * 0.02, s * 0.03);
    ctx.fillStyle = `rgb(${PINK})`;
    ctx.beginPath();
    ctx.moveTo(s * 0.4, -s * 0.18);
    ctx.lineTo(s * 0.5, -s * 0.44);
    ctx.lineTo(s * 0.58, -s * 0.16);
    ctx.fill();
    ctx.stroke();
    // Eye, a shine on the balloon skin, and the curly tail.
    ctx.fillStyle = '#2a0a1c';
    ctx.beginPath();
    ctx.arc(s * 0.52, -s * 0.1, s * 0.03, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 230, 245, 0.45)';
    ctx.beginPath();
    ctx.ellipse(-s * 0.1, -s * 0.18, s * 0.22, s * 0.06, -0.15, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-s * 0.49, -s * 0.04);
    ctx.bezierCurveTo(-s * 0.65, -s * 0.2, -s * 0.72, s * 0.02, -s * 0.6, -s * 0.02);
    ctx.bezierCurveTo(-s * 0.52, -s * 0.06, -s * 0.62, -s * 0.18, -s * 0.7, -s * 0.12);
    ctx.lineWidth = Math.max(1.2, s * 0.035);
    ctx.strokeStyle = `rgb(${PINK})`;
    ctx.stroke();
}

export default {
    create({ width, height }) {
        const random = rng(73);
        const unit = Math.min(width, height);
        const stars = makeStars(random, width, height, { count: Math.round(clamp(width / 8, 60, 200)), share: 0.85, maxSize: 1.3 });

        // Brick wall along the bottom.
        const narrow = width < 700;
        const wallH = narrow ? clamp(height * 0.1, 40, 90) : clamp(height * 0.065, 30, 60);
        const wallTop = height - wallH;
        const bricks = makeBricks(random, width, wallTop, wallH);

        // A big moon in the open sky (right of center on a desktop, top right on a phone), its dark side sliding across.
        const moon = { x: width * (narrow ? 0.8 : 0.56), y: height * (narrow ? 0.2 : 0.27), r: clamp(unit * 0.15, 52, 150) };
        const craters = Array.from({ length: 9 }, () => ({ a: random() * TAU, d: random() * 0.75, r: 0.04 + random() * 0.08 }));

        // Prism low on the left: an equilateral triangle, apex up.
        const ps = clamp(unit * 0.17, 70, 170);
        const prism = { x: clamp(width * 0.13, ps * 0.75, 260), y: wallTop - ps * 0.75 };
        const ax = prism.x;
        const ay = prism.y - ps * 0.577;
        const bx = prism.x - ps / 2;
        const by = prism.y + ps * 0.289;
        const cx = prism.x + ps / 2;
        const cy = by;
        const inX = ax + (bx - ax) * 0.52;
        const inY = ay + (by - ay) * 0.52;
        const outX = ax + (cx - ax) * 0.5;
        const outY = ay + (cy - ay) * 0.5;
        const beamStart = { x: -10, y: inY + ps * 0.45 };
        const fanLen = clamp(width * 0.4, 220, 600);

        // Power station standing on the wall, with the pig above it: at the right edge on a phone, further in on
        // a desktop, where the daily panels fill the right-hand column.
        const stW = clamp(width * 0.2, 130, 300);
        const station = makeStation(random, narrow ? width - 12 : width * 0.7, wallTop, stW);
        const pigSize = stW * 0.32;
        const anchor = station.chimneys[2];
        const smoke = Array.from({ length: 16 }, (_, i) => ({ chimney: i % 4, phase: random(), drift: 0.5 + random() }));

        // Liquid-light blobs drifting very faintly through the sky.
        const blobs = Array.from({ length: 5 }, (_, i) => ({
            color: SPECTRUM[(i * 2 + 1) % SPECTRUM.length],
            x: random(),
            y: 0.1 + random() * 0.6,
            r: clamp(width * (0.18 + random() * 0.12), 140, 480),
            sx: 0.0004 + random() * 0.0006,
            sy: 0.0003 + random() * 0.0005,
            phase: random() * TAU,
        }));

        const shooting = { y: height * (0.08 + random() * 0.2) };

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#04020b'], [0.45, '#0b0722'], [0.8, '#1a0e3a'], [1, '#08050f']]);

                for (const b of blobs) {
                    const x = width * (b.x + 0.25 * Math.sin(frame * b.sx + b.phase));
                    const y = height * (b.y + 0.12 * Math.cos(frame * b.sy + b.phase * 1.7));
                    glow(ctx, x, y, b.r * (1 + 0.15 * Math.sin(frame * 0.003 + b.phase)), b.color, 0.07);
                }
                drawStars(ctx, stars, frame, '235, 230, 255', 0.85);

                // A shooting star every 37 seconds or so, high across the sky.
                const st = frame % 2200;
                if (st < 70) {
                    const t = st / 70;
                    const sx = width * (0.15 + 0.6 * t);
                    const sy = shooting.y + t * height * 0.08;
                    const g = ctx.createLinearGradient(sx - 120, sy - 16, sx, sy);
                    g.addColorStop(0, 'rgba(255, 255, 255, 0)');
                    g.addColorStop(1, `rgba(255, 255, 255, ${0.8 * Math.sin(t * Math.PI)})`);
                    ctx.strokeStyle = g;
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(sx - 120, sy - 16);
                    ctx.lineTo(sx, sy);
                    ctx.stroke();
                }

                // The eclipse: the dark side drifts across the moon and back about once a minute.
                const shift = Math.sin(frame * 0.0017 + 1.2);
                const total = 1 - Math.min(1, Math.abs(shift) * 1.3);
                const darkX = moon.x + shift * moon.r * 1.15;

                // Heartbeat rings pulse out of the moon: two beats close together, then a rest.
                ctx.lineWidth = 1.2;
                const beat = 170;
                for (let k = 0; k < 4; k += 1) {
                    for (const lag of [0, 22]) {
                        const age = (frame % beat) + k * beat - lag;
                        if (age < 0) continue;
                        const life = age / (beat * 4);
                        const alpha = (lag ? 0.1 : 0.16) * (1 - life) * (0.6 + 0.4 * total);
                        ctx.strokeStyle = `rgba(200, 170, 255, ${alpha})`;
                        ctx.beginPath();
                        ctx.arc(moon.x, moon.y, moon.r * (1.08 + life * 2.6), 0, TAU);
                        ctx.stroke();
                    }
                }

                glow(ctx, moon.x, moon.y, moon.r * 2.4, '190, 170, 255', 0.14 + 0.18 * total);
                ctx.fillStyle = `rgb(${MOON})`;
                ctx.beginPath();
                ctx.arc(moon.x, moon.y, moon.r, 0, TAU);
                ctx.fill();
                ctx.fillStyle = 'rgba(150, 140, 190, 0.2)';
                for (const c of craters) {
                    ctx.beginPath();
                    ctx.arc(moon.x + Math.cos(c.a) * c.d * moon.r, moon.y + Math.sin(c.a) * c.d * moon.r, c.r * moon.r, 0, TAU);
                    ctx.fill();
                }
                ctx.save();
                ctx.beginPath();
                ctx.arc(moon.x, moon.y, moon.r + 0.5, 0, TAU);
                ctx.clip();
                ctx.fillStyle = '#0a0718';
                ctx.beginPath();
                ctx.arc(darkX, moon.y - moon.r * 0.04, moon.r * 1.02, 0, TAU);
                ctx.fill();
                // A faint violet earthshine on the dark side.
                glow(ctx, darkX, moon.y, moon.r, '120, 90, 200', 0.12);
                ctx.restore();
                // The corona: a bright thin ring that flares as the eclipse is total.
                if (total > 0) {
                    ctx.strokeStyle = `rgba(255, 245, 255, ${0.7 * total})`;
                    ctx.lineWidth = 1.5 + total * 2;
                    ctx.beginPath();
                    ctx.arc(moon.x, moon.y, moon.r, 0, TAU);
                    ctx.stroke();
                    glow(ctx, moon.x, moon.y, moon.r * 1.6, '255, 240, 255', 0.25 * total);
                }

                // The white beam into the prism, and the faint path through the glass.
                ctx.lineCap = 'round';
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(beamStart.x, beamStart.y);
                ctx.lineTo(inX, inY);
                ctx.stroke();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
                ctx.beginPath();
                ctx.moveTo(inX, inY);
                ctx.lineTo(outX, outY);
                ctx.stroke();

                // The spectrum fans out to the right, shimmering and sweeping slowly.
                const sweep = 0.06 * Math.sin(frame * 0.004);
                const spread = 0.055;
                const base = 0.12 + sweep;
                for (let i = 0; i < SPECTRUM.length; i += 1) {
                    const a0 = base + i * spread;
                    const a1 = a0 + spread;
                    const shimmer = 0.5 + 0.12 * Math.sin(frame * 0.03 + i * 1.3) + 0.06 * Math.sin(frame * 0.071 + i);
                    const ex = outX + Math.cos(a0 + spread / 2) * fanLen;
                    const ey = outY + Math.sin(a0 + spread / 2) * fanLen;
                    const g = ctx.createLinearGradient(outX, outY, ex, ey);
                    g.addColorStop(0, `rgba(${SPECTRUM[i]}, ${shimmer + 0.2})`);
                    g.addColorStop(0.55, `rgba(${SPECTRUM[i]}, ${shimmer * 0.55})`);
                    g.addColorStop(1, `rgba(${SPECTRUM[i]}, 0)`);
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.moveTo(outX, outY + (i - 3) * 0.6);
                    ctx.lineTo(outX + Math.cos(a0) * fanLen, outY + Math.sin(a0) * fanLen);
                    ctx.lineTo(outX + Math.cos(a1) * fanLen, outY + Math.sin(a1) * fanLen);
                    ctx.closePath();
                    ctx.fill();
                }

                // Every 12 seconds a spark of light runs down the beam and out through the colors.
                const pt = (frame % 720) / 120;
                if (pt < 1) {
                    const t = pt * 1.6;
                    let px;
                    let py;
                    if (t < 1) {
                        px = beamStart.x + (inX - beamStart.x) * t;
                        py = beamStart.y + (inY - beamStart.y) * t;
                    } else {
                        const u = (t - 1) / 0.6;
                        px = outX + Math.cos(base + spread * 3) * fanLen * u * 0.7;
                        py = outY + Math.sin(base + spread * 3) * fanLen * u * 0.7;
                    }
                    glow(ctx, px, py, ps * 0.22, '255, 255, 255', 0.5 * Math.sin(pt * Math.PI));
                }

                // The prism itself: dark glass with bright edges and a soft inner glint.
                ctx.beginPath();
                ctx.moveTo(ax, ay);
                ctx.lineTo(bx, by);
                ctx.lineTo(cx, cy);
                ctx.closePath();
                const glass = ctx.createLinearGradient(bx, ay, cx, by);
                glass.addColorStop(0, 'rgba(60, 50, 110, 0.55)');
                glass.addColorStop(1, 'rgba(10, 8, 30, 0.85)');
                ctx.fillStyle = glass;
                ctx.fill();
                ctx.lineJoin = 'round';
                ctx.lineWidth = 2;
                ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 + 0.15 * Math.sin(frame * 0.02)})`;
                ctx.stroke();
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(ax, ay + ps * 0.12);
                ctx.lineTo(ax - ps * 0.2, ay + ps * 0.47);
                ctx.stroke();

                // Smoke rising slowly from the chimneys.
                for (const p of smoke) {
                    const c = station.chimneys[p.chimney];
                    const t = (frame * 0.0012 * p.drift + p.phase) % 1;
                    const r = c.w * (0.6 + t * 2.4);
                    glow(ctx, c.x + t * stW * 0.25, c.top - t * stW * 0.45, r, '150, 130, 190', 0.16 * (1 - t));
                }

                // The pig on its tether, bobbing and turning a little in the wind.
                const pigX = station.left + stW * 0.52 + Math.sin(frame * 0.006) * stW * 0.08;
                const pigY = anchor.top - pigSize * 0.9 + Math.sin(frame * 0.017) * pigSize * 0.12;
                ctx.strokeStyle = 'rgba(200, 180, 220, 0.4)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(anchor.x, anchor.top);
                ctx.quadraticCurveTo(anchor.x - stW * 0.05, (anchor.top + pigY) / 2, pigX, pigY + pigSize * 0.3);
                ctx.stroke();
                glow(ctx, pigX, pigY, pigSize * 1.2, PINK, 0.12);
                ctx.save();
                ctx.translate(pigX, pigY);
                ctx.rotate(Math.sin(frame * 0.011) * 0.08);
                drawPig(ctx, pigSize);
                ctx.restore();

                drawStation(ctx, station, frame);

                // The brick wall along the bottom.
                ctx.fillStyle = '#07040c';
                ctx.fillRect(0, wallTop, width, wallH);
                bricks.forEach((tone, i) => {
                    ctx.fillStyle = i ? '#241330' : '#1a0d25';
                    ctx.beginPath();
                    for (const [x, y, w, h] of tone) ctx.rect(x, y, w, h);
                    ctx.fill();
                });
                ctx.fillStyle = 'rgba(190, 160, 255, 0.18)';
                ctx.fillRect(0, wallTop, width, 1);
            },
        };
    },
};
