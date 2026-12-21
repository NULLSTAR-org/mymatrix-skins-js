/**
 * Girly skin: a dreamy y2k pastel sky, baby blue at the top melting into pink and peach.
 * A soft rainbow arcs over mint and bubblegum hills and lands in two puffy clouds; more clouds drift by.
 * Glossy hearts float up and wobble, 4-point sparkles twinkle among the glitter, butterflies flutter,
 * soap bubbles rise and pop, daisies sway on a polka-dot hill, giant swirl lollipops with satin bows
 * stand on the left, a bunch of heart balloons bobs on the right, and now and then a glittery
 * shooting star sweeps across the sky.
 */

import { rng, TAU, skyGradient, makeHills, fillHills, hillY, glow, wrap, clamp } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 50,
    label: 'girly',
    wallpaper: 'girly dreams',
    font: 'nunito',
    palette: { bg: '#FFE6F4', bg2: '#F6DDFF', surface: '#FFFAFD', text: '#4A1942', accent: '#FF7EB9', accent2: '#C21C70' },
};

const HOT = '255, 79, 163';
const RAINBOW = ['255, 143, 199', '255, 190, 150', '255, 236, 150', '160, 236, 200', '150, 205, 255', '200, 165, 255'];
const HEARTS = ['#FF4FA3', '#FF8CC6', '#FF6FB5', '#C9A2FF', '#FFA8D5', '#F7699F'];
const GLITTER = ['255, 255, 255', '255, 120, 190', '190, 150, 255', '140, 200, 255', '255, 225, 120'];
const WINGS = [['#C9A2FF', '#9FD3FF'], ['#FF8CC6', '#FFD1EA'], ['#9FD3FF', '#C9F5E6'], ['#FFB86B', '#FFE38A']];

/** A heart centerd on (x, y), `s` wide. */
function heartPath(ctx, x, y, s) {
    const h = s * 0.5;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.95);
    ctx.bezierCurveTo(x - s * 0.95, y + h * 0.2, x - s * 0.55, y - h * 1.15, x, y - h * 0.45);
    ctx.bezierCurveTo(x + s * 0.55, y - h * 1.15, x + s * 0.95, y + h * 0.2, x, y + h * 0.95);
    ctx.closePath();
}

/** A glossy heart: solid color, a darker rim and a white shine on the upper-left lobe. */
function drawHeart(ctx, x, y, s, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    heartPath(ctx, x, y, s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.ellipse(x - s * 0.24, y - s * 0.2, s * 0.12, s * 0.07, -0.6, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
}

/** A 4-point sparkle with long thin rays. */
function sparkle(ctx, x, y, r, color) {
    const k = r * 0.18;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + k, y - k, x + r, y);
    ctx.quadraticCurveTo(x + k, y + k, x, y + r);
    ctx.quadraticCurveTo(x - k, y + k, x - r, y);
    ctx.quadraticCurveTo(x - k, y - k, x, y - r);
    ctx.fill();
}

/** A puffy cloud of overlapping circles with a rounded, faintly pink belly, in units of its width. */
function makeCloud(random, w) {
    const n = 5 + Math.floor(random() * 3);
    const puffs = [];
    for (let i = 0; i < n; i += 1) {
        const u = i / (n - 1) - 0.5;
        puffs.push({ dx: u * w * 0.8, dy: -(1 - Math.abs(u) * 1.6) * w * 0.12 - random() * w * 0.05, r: w * (0.16 + (0.5 - Math.abs(u)) * 0.18 + random() * 0.05) });
    }
    return puffs;
}

function drawCloud(ctx, x, y, w, puffs, alpha = 1) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(255, 214, 236, 0.9)';
    for (const p of puffs) {
        ctx.beginPath();
        ctx.arc(x + p.dx * w, y + (p.dy + 0.03) * w, p.r * w, 0, TAU);
        ctx.fill();
    }
    ctx.fillStyle = '#FFFFFF';
    for (const p of puffs) {
        ctx.beginPath();
        ctx.arc(x + p.dx * w, y + p.dy * w, p.r * w, 0, TAU);
        ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(x, y + w * 0.01, w * 0.42, w * 0.07, 0, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
}

/** A satin bow: two loops, two notched tails and a knot, with a light sheen on each loop. */
function drawBow(ctx, x, y, s, color, light, tilt = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.fillStyle = color;
    for (const side of [-1, 1]) {
        // Tail
        ctx.beginPath();
        ctx.moveTo(side * s * 0.05, s * 0.05);
        ctx.lineTo(side * s * 0.45, s * 0.85);
        ctx.lineTo(side * s * 0.3, s * 0.75);
        ctx.lineTo(side * s * 0.22, s * 0.92);
        ctx.lineTo(-side * s * 0.08, s * 0.1);
        ctx.fill();
        // Loop
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(side * s * 0.4, -s * 0.55, side * s * 0.95, -s * 0.35, side * s * 0.8, s * 0.05);
        ctx.bezierCurveTo(side * s * 0.7, s * 0.4, side * s * 0.3, s * 0.2, 0, 0);
        ctx.fill();
    }
    ctx.fillStyle = light;
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(side * s * 0.5, -s * 0.12, s * 0.16, s * 0.06, side * -0.5, 0, TAU);
        ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.15, s * 0.13, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(-s * 0.04, -s * 0.04, s * 0.04, 0, TAU);
    ctx.fill();
    ctx.restore();
}

/** A butterfly: wings fold by squashing them in x; colors are [upper, lower]. */
function drawButterfly(ctx, x, y, s, flap, colors, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const open = 0.25 + 0.75 * Math.abs(Math.sin(flap));
    for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side * open, 1);
        ctx.fillStyle = colors[0];
        ctx.beginPath();
        ctx.ellipse(s * 0.5, -s * 0.3, s * 0.5, s * 0.38, -0.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = colors[1];
        ctx.beginPath();
        ctx.ellipse(s * 0.38, s * 0.3, s * 0.32, s * 0.26, 0.5, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(s * 0.55, -s * 0.35, s * 0.1, 0, TAU);
        ctx.fill();
        ctx.restore();
    }
    ctx.fillStyle = '#6B3A78';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.07, s * 0.42, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6B3A78';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.38);
    ctx.quadraticCurveTo(-s * 0.1, -s * 0.65, -s * 0.22, -s * 0.7);
    ctx.moveTo(0, -s * 0.38);
    ctx.quadraticCurveTo(s * 0.1, -s * 0.65, s * 0.22, -s * 0.7);
    ctx.stroke();
    ctx.restore();
}

/** A giant swirl lollipop: a stick, a candy disc with a pink spiral, a shine and a bow on the stick. */
function drawLollipop(ctx, x, ground, r, spin, swirl, bow) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - r * 0.07, ground - r * 3.2, r * 0.14, r * 3.2);
    ctx.fillStyle = 'rgba(230, 190, 215, 0.8)';
    ctx.fillRect(x + r * 0.02, ground - r * 3.2, r * 0.05, r * 3.2);
    const cy = ground - r * 3.2 - r * 0.85;
    ctx.fillStyle = '#FFF6FB';
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = swirl;
    ctx.lineWidth = r * 0.17;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 60; i += 1) {
        const t = i / 60;
        const a = spin + t * TAU * 3;
        const rr = t * r * 0.9;
        if (i === 0) ctx.moveTo(x, cy);
        else ctx.lineTo(x + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.4, cy - r * 0.45, r * 0.25, r * 0.12, -0.7, 0, TAU);
    ctx.fill();
    drawBow(ctx, x, ground - r * 2.9, r * 0.75, bow[0], bow[1], 0.1);
}

/** A soap bubble with an iridescent rim and a shine; `pop` (0..1) bursts it into a ring of droplets. */
function drawBubble(ctx, x, y, r, pop) {
    if (pop > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * (1 - pop)})`;
        for (let i = 0; i < 8; i += 1) {
            const a = (i / 8) * TAU;
            const d = r * (1 + pop * 1.2);
            ctx.beginPath();
            ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.6 * (1 - pop) + 0.5, 0, TAU);
            ctx.fill();
        }
        return;
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 140, 200, 0.7)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0.2, 2.2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130, 200, 255, 0.75)';
    ctx.beginPath();
    ctx.arc(x, y, r, 2.2, 4.4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(190, 160, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(x, y, r, 4.4, 6.5);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(x - r * 0.4, y - r * 0.4, r * 0.22, r * 0.12, -0.8, 0, TAU);
    ctx.fill();
}

export default {
    create({ width, height }) {
        const random = rng(14);
        const unit = clamp(Math.min(width, height * 1.4) / 1000, 0.45, 1.4);
        const far = makeHills(random, width, height * 0.8, height * 0.04, 70);
        const near = makeHills(random, width, height * 0.9, height * 0.025, 60);

        // The rainbow arcs over the middle and lands in two clouds near the edges.
        const bow = { x: width * 0.5, y: height * 0.84, r: Math.min(width * 0.4, height * 0.62), band: clamp(width * 0.013, 7, 18) };
        const footCloud = makeCloud(random, 1);
        const feet = [-1, 1].map((side) => ({ x: bow.x + side * (bow.r - bow.band * 2.5), w: clamp(width * 0.16, 110, 260) }));

        // Polka dots and daisies on the near hill.
        const dots = [];
        for (let i = 0; i < Math.round(width / 14); i += 1) {
            const x = random() * width;
            const y = hillY(near, x) + 10 + random() * (height - hillY(near, x));
            dots.push({ x, y, r: 2 + random() * 2.5 });
        }
        const daisies = Array.from({ length: Math.round(width / 45) }, () => {
            const x = random() * width;
            return { x, y: hillY(near, x) + 6 + random() * height * 0.05, r: (3 + random() * 3) * unit + 1.5, phase: random() * TAU, pink: random() < 0.35 };
        });

        const clouds = Array.from({ length: 6 }, (_, i) => ({
            x: random() * width,
            y: height * (0.08 + (i % 3) * 0.12 + random() * 0.08),
            w: (90 + random() * 120) * unit,
            speed: 0.06 + random() * 0.14,
            puffs: makeCloud(random, 1),
        }));
        const glitter = GLITTER.map(() => Array.from({ length: Math.round(width / 40) }, () => ({
            x: random() * width,
            y: random() * height * 0.82,
            r: 0.6 + random() * 1.4,
            speed: 0.02 + random() * 0.06,
            phase: random() * TAU,
        })));
        const sparkles = Array.from({ length: Math.round(width / 70) + 6 }, () => ({
            x: random() * width,
            y: random() * height * 0.8,
            r: (5 + random() * 9) * unit + 2,
            speed: 0.015 + random() * 0.03,
            phase: random() * TAU,
            color: random() < 0.6 ? '#FFFFFF' : `rgb(${GLITTER[1 + Math.floor(random() * 4)]})`,
        }));
        const hearts = Array.from({ length: Math.round(width / 55) + 4 }, () => ({
            x: random() * width,
            y: random() * (height + 80),
            s: (12 + random() * 20) * unit + 4,
            speed: 0.25 + random() * 0.55,
            sway: 10 + random() * 24,
            phase: random() * TAU,
            color: HEARTS[Math.floor(random() * HEARTS.length)],
        }));
        const butterflies = Array.from({ length: 4 }, (_, i) => ({
            cx: width * [0.12, 0.85, 0.35, 0.65][i],
            cy: height * [0.35, 0.3, 0.15, 0.55][i],
            ax: width * (0.08 + random() * 0.08),
            ay: height * (0.05 + random() * 0.06),
            speed: 0.003 + random() * 0.003,
            phase: random() * TAU,
            s: (12 + random() * 6) * unit + 4,
            colors: WINGS[i],
        }));
        const bubbles = Array.from({ length: 9 }, () => ({
            x: random() * width,
            r: (7 + random() * 12) * unit + 3,
            period: 700 + Math.floor(random() * 600),
            offset: Math.floor(random() * 1300),
            rise: height * (0.35 + random() * 0.4),
            phase: random() * TAU,
        }));
        const lollyR = clamp(width * 0.028, 18, 40);
        const lollipops = [
            { x: width * 0.045, r: lollyR, swirl: '#FF6FB5', bow: ['#B784F5', '#E6D4FF'], spin: 0.4 },
            { x: width * 0.045 + lollyR * 2.1, r: lollyR * 0.75, swirl: '#8FC9FF', bow: ['#FF4FA3', '#FFC2E0'], spin: 2 },
        ];
        const balloonX = Math.min(width * 0.94, width - clamp(width * 0.035, 26, 52) * 1.7);
        const balloonBase = { x: balloonX, y: hillY(near, balloonX) + 4 };
        const balloonS = clamp(width * 0.035, 26, 52);
        const balloons = [
            { dx: -0.9, dy: 5.2, color: '#FF4FA3', phase: 0 },
            { dx: 0.55, dy: 5.6, color: '#C9A2FF', phase: 1.7 },
            { dx: -0.1, dy: 6.6, color: '#FF8CC6', phase: 3.1 },
        ];

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#CFE6FF'], [0.35, '#F3D9FF'], [0.62, '#FFD3EC'], [0.85, '#FFE6EE'], [1, '#FFF0E6']]);
                glow(ctx, width * 0.5, height * 0.2, Math.max(width, height) * 0.45, '255, 255, 255', 0.45);

                // Glitter dust over the sky, in five colors.
                glitter.forEach((group, gi) => {
                    for (const g of group) {
                        const a = 0.15 + 0.85 * Math.max(0, Math.sin(frame * g.speed + g.phase));
                        ctx.fillStyle = `rgba(${GLITTER[gi]}, ${a})`;
                        ctx.fillRect(g.x, g.y, g.r * 1.4, g.r * 1.4);
                    }
                });

                // Soft rainbow, outer band first.
                ctx.lineWidth = bow.band;
                RAINBOW.forEach((c, i) => {
                    ctx.strokeStyle = `rgba(${c}, 0.6)`;
                    ctx.beginPath();
                    ctx.arc(bow.x, bow.y, bow.r - i * bow.band, Math.PI, TAU);
                    ctx.stroke();
                });

                // Drifting clouds
                for (const c of clouds) {
                    c.x = wrap(c.x + c.speed, width, c.w);
                    drawCloud(ctx, c.x, c.y, c.w, c.puffs, 0.85);
                }

                // A glittery shooting star every 40 seconds or so, high in the sky.
                const st = (frame % 2400) / 160;
                if (st < 1) {
                    const sx = width * (1.05 - st * 0.9);
                    const sy = height * (0.06 + st * 0.22);
                    for (let i = 14; i >= 0; i -= 1) {
                        const tx = sx + i * width * 0.018;
                        const ty = sy - i * height * 0.0045 + Math.sin(i * 1.7 + frame * 0.3) * 4;
                        const fade = 1 - i / 15;
                        ctx.fillStyle = `rgba(${GLITTER[i % GLITTER.length]}, ${fade})`;
                        ctx.fillRect(tx, ty, 2.5 * fade + 1, 2.5 * fade + 1);
                    }
                    glow(ctx, sx, sy, 26, HOT, 0.35);
                    sparkle(ctx, sx, sy, 12, '#FFFFFF');
                }

                // Hills: mint behind, bubblegum in front with white polka dots and daisies.
                fillHills(ctx, far, height, '#BDF0DA');
                fillHills(ctx, near, height, '#FFBADB');
                ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
                for (const d of dots) {
                    ctx.beginPath();
                    ctx.arc(d.x, d.y, d.r, 0, TAU);
                    ctx.fill();
                }
                for (const d of daisies) {
                    const sway = Math.sin(frame * 0.03 + d.phase) * 0.25;
                    const fx = d.x + sway * d.r * 2;
                    ctx.strokeStyle = '#7FD3A8';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(d.x, d.y + d.r * 3);
                    ctx.quadraticCurveTo(d.x, d.y + d.r, fx, d.y);
                    ctx.stroke();
                    ctx.fillStyle = d.pink ? '#FF8CC6' : '#FFFFFF';
                    for (let p = 0; p < 6; p += 1) {
                        const a = (p / 6) * TAU + sway;
                        ctx.beginPath();
                        ctx.ellipse(fx + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, d.r * 0.6, d.r * 0.36, a, 0, TAU);
                        ctx.fill();
                    }
                    ctx.fillStyle = '#FFD84D';
                    ctx.beginPath();
                    ctx.arc(fx, d.y, d.r * 0.45, 0, TAU);
                    ctx.fill();
                }

                // The rainbow's feet rest in two big clouds.
                for (const f of feet) drawCloud(ctx, f.x, bow.y - f.w * 0.02, f.w, footCloud);

                // Lollipops on the left, a bunch of heart balloons on the right.
                for (const l of lollipops) {
                    drawLollipop(ctx, l.x, hillY(near, l.x) + 8, l.r, l.spin + frame * 0.004, l.swirl, l.bow);
                }
                const knotX = balloonBase.x;
                const knotY = balloonBase.y - balloonS * 2.2;
                ctx.strokeStyle = 'rgba(160, 110, 170, 0.7)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(balloonBase.x, balloonBase.y);
                ctx.lineTo(knotX, knotY);
                ctx.stroke();
                for (const b of balloons) {
                    const bx = knotX + b.dx * balloonS + Math.sin(frame * 0.012 + b.phase) * balloonS * 0.12;
                    const by = knotY - b.dy * balloonS * 0.55 + Math.sin(frame * 0.017 + b.phase) * balloonS * 0.08;
                    ctx.strokeStyle = 'rgba(160, 110, 170, 0.7)';
                    ctx.beginPath();
                    ctx.moveTo(knotX, knotY);
                    ctx.quadraticCurveTo(knotX + b.dx * balloonS * 0.3, (knotY + by) / 2, bx, by + balloonS * 0.5);
                    ctx.stroke();
                    drawHeart(ctx, bx, by, balloonS * 1.3, b.color, 0.95);
                }
                drawBow(ctx, knotX, knotY, balloonS * 0.55, '#FF4FA3', '#FFC2E0', Math.sin(frame * 0.02) * 0.08);

                // Soap bubbles rise from the hills and pop.
                for (const b of bubbles) {
                    const t = ((frame + b.offset) % b.period) / b.period;
                    const life = 0.92;
                    const k = Math.min(t, life) / life;
                    const x = b.x + Math.sin(frame * 0.02 + b.phase) * 18;
                    const y = height * 0.92 - k * b.rise;
                    drawBubble(ctx, x, y, b.r, t > life ? (t - life) / (1 - life) : 0);
                }

                // Butterflies loop around the edges of the sky.
                for (const b of butterflies) {
                    const a = frame * b.speed + b.phase;
                    const x = b.cx + Math.sin(a) * b.ax;
                    const y = b.cy + Math.sin(a * 2) * b.ay;
                    const dx = Math.cos(a) * b.ax;
                    drawButterfly(ctx, x, y, b.s, frame * 0.25 + b.phase, b.colors, dx > 0 ? 0.25 : -0.25);
                }

                // Hearts float up, wobbling, and come back from below.
                for (const h of hearts) {
                    h.y -= h.speed;
                    if (h.y < -h.s * 2) {
                        h.y = height + h.s * 2;
                    }
                    const x = h.x + Math.sin(frame * 0.02 + h.phase) * h.sway;
                    const pulse = 1 + 0.06 * Math.sin(frame * 0.08 + h.phase);
                    drawHeart(ctx, x, h.y, h.s * pulse, h.color, 0.85);
                }

                // Twinkling 4-point sparkles on top of everything.
                for (const s of sparkles) {
                    const tw = Math.sin(frame * s.speed + s.phase);
                    if (tw <= 0) continue;
                    ctx.globalAlpha = tw;
                    sparkle(ctx, s.x, s.y, s.r * (0.5 + 0.5 * tw), s.color);
                }
                ctx.globalAlpha = 1;
            },
        };
    },
};
