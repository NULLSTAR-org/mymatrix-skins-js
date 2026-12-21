/**
 * The 2027 new year skin: midnight over a city skyline, drawn from scratch. Fireworks rise from behind the
 * rooftops and burst into rings, willows and sparkling crackles, lighting the sky as they go. A big "2027"
 * glows in the middle, shimmering, while confetti drifts down over everything and the windows of the towers
 * blink on and off.
 */

import { rng, TAU, glow, skyGradient, makeStars, drawStars, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 130,
    label: '2027',
    wallpaper: 'fireworks for 2027',
    font: 'modern',
    palette: { bg: '#02020C', bg2: '#2A1440', surface: '#0B0820', text: '#FFF6E6', accent: '#FFD66E', accent2: '#FF6EAA' },
};

const COLORS = ['255, 215, 110', '255, 110, 170', '120, 200, 255', '170, 255, 170', '200, 150, 255', '255, 160, 90'];
const GRAVITY = 0.035;

// The skyline: towers of different heights, each with its own windows.
function makeSkyline(random, width, height, ground) {
    const towers = [];
    let x = -10;
    while (x < width + 10) {
        const w = 26 + random() * 60;
        const h = height * (0.06 + random() * 0.2) * (random() < 0.15 ? 1.6 : 1);
        towers.push({ x, w, h, spire: random() < 0.2, seed: Math.floor(random() * 1e6) });
        x += w + random() * 6;
    }
    return towers.map((t) => ({ ...t, top: ground - t.h }));
}

// One firework: a shell rising, then a burst of sparks of one shape.
function launch(random, width, height, frame) {
    return {
        x: width * (0.1 + random() * 0.8),
        y: height,
        vy: -(height * 0.011 + random() * height * 0.005),
        vx: (random() - 0.5) * 1.2,
        top: height * (0.12 + random() * 0.3),
        color: COLORS[Math.floor(random() * COLORS.length)],
        shape: ['ring', 'willow', 'crackle', 'ring'][Math.floor(random() * 4)],
        size: Math.min(width, height) * (0.12 + random() * 0.1),
        born: frame,
        sparks: null,
    };
}

function burst(random, shell) {
    const count = shell.shape === 'crackle' ? 70 : 90;
    shell.sparks = Array.from({ length: count }, (_, i) => {
        const a = (i / count) * TAU + random() * 0.08;
        const speed = (shell.shape === 'ring' ? 1 : 0.4 + random() * 0.6) * shell.size * 0.045;
        return { x: shell.x, y: shell.y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 1, twinkle: random() * TAU };
    });
}

export default {
    create({ width, height }) {
        const random = rng(2027);
        const ground = height * 0.97;
        const stars = makeStars(random, width, height, { count: 120, share: 0.7 });
        const skyline = makeSkyline(random, width, height, ground);
        const confetti = Array.from({ length: 90 }, () => ({
            x: random() * width,
            y: random() * height,
            w: 3 + random() * 5,
            h: 2 + random() * 3,
            speed: 0.4 + random() * 0.8,
            spin: 0.02 + random() * 0.08,
            sway: random() * TAU,
            color: COLORS[Math.floor(random() * COLORS.length)],
        }));
        const textSize = Math.min(width * 0.24, height * 0.3);
        let shells = [];
        let last = 0;

        // Shells for frames we skipped (the reduced-motion still starts late): fire a few at once.
        const step = (frame) => {
            if (frame < last || frame - last > 400) {
                shells = [];
                last = frame - 200;
            }
            for (let f = last + 1; f <= frame; f += 1) {
                if (f % 14 === 0 || (f % 400 > 340 && f % 6 === 0)) shells.push(launch(random, width, height, f));
                for (const shell of shells) {
                    if (!shell.sparks) {
                        shell.x += shell.vx;
                        shell.y += shell.vy;
                        shell.vy += GRAVITY * 0.4;
                        if (shell.y <= shell.top || shell.vy >= 0) burst(random, shell);
                    } else {
                        for (const s of shell.sparks) {
                            s.x += s.vx;
                            s.y += s.vy;
                            s.vx *= 0.975;
                            s.vy = s.vy * 0.975 + GRAVITY * (shell.shape === 'willow' ? 1.4 : 0.8);
                            s.life -= shell.shape === 'willow' ? 0.007 : 0.011;
                        }
                    }
                }
                shells = shells.filter((shell) => !shell.sparks || shell.sparks[0].life > 0);
            }
            last = frame;
        };

        return {
            draw(ctx, frame) {
                step(frame);
                skyGradient(ctx, width, height, [[0, '#02020C'], [0.6, '#0E0B2E'], [1, '#2A1440']]);
                drawStars(ctx, stars, frame, '255, 250, 235', 0.7);

                // the fireworks, glowing with 'lighter'
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const shell of shells) {
                    if (!shell.sparks) {
                        ctx.fillStyle = `rgba(${shell.color}, 0.9)`;
                        ctx.fillRect(shell.x - 1.5, shell.y - 1.5, 3, 3);
                        ctx.fillStyle = `rgba(${shell.color}, 0.25)`;
                        ctx.fillRect(shell.x - 0.75, shell.y, 1.5, 18);
                        continue;
                    }
                    const life = shell.sparks[0].life;
                    glow(ctx, shell.x, shell.y, shell.size * 1.6, shell.color, life > 0.85 ? 0.06 + (life - 0.85) * 2.5 : 0.06 * life);
                    for (const s of shell.sparks) {
                        if (s.life <= 0) continue;
                        let a = s.life;
                        if (shell.shape === 'crackle') a *= 0.5 + 0.5 * Math.sin(frame * 0.6 + s.twinkle);
                        ctx.fillStyle = `rgba(${shell.color}, ${a})`;
                        ctx.fillRect(s.x - 1.6, s.y - 1.6, 3.2, 3.2);
                        ctx.fillStyle = `rgba(${shell.color}, ${a * 0.4})`;
                        ctx.fillRect(s.x - s.vx * 3 - 1, s.y - s.vy * 3 - 1, 2, 2);
                        ctx.fillRect(s.x - s.vx * 6 - 0.6, s.y - s.vy * 6 - 0.6, 1.2, 1.2);
                    }
                }
                ctx.restore();

                // 2027, glowing and shimmering
                const tx = width / 2;
                const ty = height * 0.46;
                glow(ctx, tx, ty, textSize * 1.6, '255, 200, 120', 0.18 + 0.05 * Math.sin(frame * 0.03));
                ctx.font = `800 ${textSize}px 'Space Grotesk', system-ui, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const fill = ctx.createLinearGradient(tx - textSize * 1.3, 0, tx + textSize * 1.3, 0);
                const shift = (frame * 0.004) % 1;
                fill.addColorStop(0, '#FFD66E');
                fill.addColorStop(Math.max(0.01, Math.min(0.99, shift)), '#FFFFFF');
                fill.addColorStop(1, '#FF6EAA');
                ctx.fillStyle = fill;
                ctx.globalAlpha = 0.92;
                ctx.fillText('2027', tx, ty);
                ctx.globalAlpha = 1;

                // the skyline and its blinking windows
                ctx.fillStyle = '#06040F';
                for (const t of skyline) {
                    ctx.fillRect(t.x, t.top, t.w, ground - t.top + 2);
                    if (t.spire) ctx.fillRect(t.x + t.w / 2 - 1.5, t.top - t.h * 0.25, 3, t.h * 0.25);
                }
                ctx.fillRect(0, ground, width, height - ground);
                for (const t of skyline) {
                    const cols = Math.max(1, Math.floor((t.w - 6) / 8));
                    const rows = Math.max(1, Math.floor((t.h - 8) / 11));
                    for (let r = 0; r < rows; r += 1) {
                        for (let c = 0; c < cols; c += 1) {
                            const n = (t.seed + r * 31 + c * 17 + Math.floor(frame / 240 + ((r * c + t.seed) % 7) * 0.3)) % 9;
                            if (n > 2) continue;
                            ctx.fillStyle = n === 0 ? 'rgba(255, 210, 130, 0.75)' : 'rgba(255, 230, 180, 0.35)';
                            ctx.fillRect(t.x + 4 + c * 8, t.top + 6 + r * 11, 4, 6);
                        }
                    }
                }

                // confetti drifting down
                for (const c of confetti) {
                    const y = wrap(c.y + frame * c.speed, height, 20);
                    const x = c.x + Math.sin(frame * 0.02 + c.sway) * 14;
                    ctx.save();
                    ctx.translate(x, y);
                    ctx.rotate(frame * c.spin + c.sway);
                    ctx.fillStyle = `rgba(${c.color}, 0.85)`;
                    ctx.fillRect(-c.w / 2, (-c.h / 2) * Math.abs(Math.cos(frame * c.spin * 2 + c.sway)), c.w, c.h);
                    ctx.restore();
                }
            },
        };
    },
};
