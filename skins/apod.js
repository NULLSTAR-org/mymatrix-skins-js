/**
 * The apod skin (astronomy picture of the day): a deep-sky photograph come to life, drawn from scratch.
 * A tilted spiral galaxy turns slowly, its arms dotted with blue-white stars and pink star-forming knots around a
 * warm golden core. Behind it drift magenta and teal nebula clouds, a field of stars of many colors twinkles
 * (the brightest with four diffraction spikes), tiny far galaxies sit in the dark, and now and then a comet
 * crosses with its long tail.
 */

import { rng, TAU, glow } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 110,
    label: 'apod',
    wallpaper: 'spiral galaxy',
    font: 'modern',
    palette: { bg: '#02030A', bg2: '#141033', surface: '#0A0918', text: '#ECEAF7', accent: '#FFB86B', accent2: '#8AB4FF' },
};

const STAR_COLORS = ['255, 255, 255', '200, 220, 255', '255, 236, 200', '255, 210, 170', '170, 200, 255'];
const COMET_EVERY = 1400;
const COMET_FOR = 360;

export default {
    create({ width, height }) {
        const random = rng(1995);
        const portrait = height > width;
        const big = Math.max(width, height);
        const gx = width * (portrait ? 0.5 : 0.62);
        const gy = height * (portrait ? 0.42 : 0.46);
        const radius = Math.min(width, height) * (portrait ? 0.42 : 0.36);
        const tilt = 0.42;
        const angle = -0.45;

        // the galaxy: stars along two logarithmic arms, scattered, plus a round bulge
        const arms = [];
        for (let i = 0; i < 1500; i += 1) {
            const arm = i % 2;
            const t = random() ** 0.8;
            const theta = t * 3.4 * Math.PI + arm * Math.PI + (random() - 0.5) * (0.55 - t * 0.25);
            const r = radius * (0.08 + t * 0.92) * (1 + (random() - 0.5) * 0.12);
            const knot = random() < 0.05 && t > 0.25;
            arms.push({
                r,
                theta,
                size: knot ? 1.6 + random() * 1.6 : 0.6 + random() * 1.1,
                color: knot ? '255, 120, 190' : t < 0.18 ? '255, 220, 160' : random() < 0.7 ? '190, 215, 255' : '255, 245, 230',
                alpha: knot ? 0.7 : 0.35 + random() * 0.5,
            });
        }
        const bulge = Array.from({ length: 260 }, () => {
            const r = radius * 0.16 * Math.abs(random() + random() - 1) * 1.6;
            return { r, theta: random() * TAU, size: 0.6 + random(), alpha: 0.4 + random() * 0.5 };
        });

        const stars = Array.from({ length: Math.round(big * 0.45) }, () => ({
            x: random() * width,
            y: random() * height,
            r: random() < 0.97 ? 0.4 + random() * 0.9 : 1.4 + random() * 1.4,
            color: STAR_COLORS[Math.floor(random() * STAR_COLORS.length)],
            speed: 0.01 + random() * 0.05,
            phase: random() * TAU,
        }));
        const far = Array.from({ length: 14 }, () => ({
            x: random() * width,
            y: random() * height,
            w: 3 + random() * 7,
            a: random() * Math.PI,
            color: random() < 0.5 ? '255, 220, 180' : '200, 215, 255',
        }));
        const clouds = Array.from({ length: 9 }, (_, i) => ({
            x: random() * width,
            y: random() * height,
            r: big * (0.16 + random() * 0.22),
            color: ['190, 60, 160', '60, 150, 180', '120, 70, 200'][i % 3],
            alpha: 0.08 + random() * 0.08,
            drift: (random() - 0.5) * 0.04,
        }));

        const place = (r, theta, spin) => {
            const a = theta + spin;
            const lx = Math.cos(a) * r;
            const ly = Math.sin(a) * r * tilt;
            return [gx + lx * Math.cos(angle) - ly * Math.sin(angle), gy + lx * Math.sin(angle) + ly * Math.cos(angle)];
        };

        return {
            draw(ctx, frame) {
                ctx.fillStyle = '#02030A';
                ctx.fillRect(0, 0, width, height);

                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const c of clouds) {
                    glow(ctx, c.x + Math.sin(frame * 0.0015 + c.r) * c.r * 0.1 + frame * c.drift, c.y, c.r, c.color, c.alpha);
                }

                // the star field, the brightest with spikes
                for (const s of stars) {
                    const a = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame * s.speed + s.phase));
                    ctx.fillStyle = `rgba(${s.color}, ${a})`;
                    ctx.fillRect(s.x - s.r / 2, s.y - s.r / 2, s.r, s.r);
                    if (s.r > 1.4) {
                        const spike = s.r * 6 * a;
                        ctx.fillStyle = `rgba(${s.color}, ${a * 0.35})`;
                        ctx.fillRect(s.x - spike, s.y - 0.5, spike * 2, 1);
                        ctx.fillRect(s.x - 0.5, s.y - spike, 1, spike * 2);
                        glow(ctx, s.x, s.y, s.r * 4, s.color, 0.35 * a);
                    }
                }
                for (const g of far) {
                    ctx.fillStyle = `rgba(${g.color}, 0.35)`;
                    ctx.beginPath();
                    ctx.ellipse(g.x, g.y, g.w, g.w * 0.35, g.a, 0, TAU);
                    ctx.fill();
                }

                // the galaxy: a faint disk, the arms, the bulge and a bright core
                const spin = frame * 0.0008;
                ctx.save();
                ctx.translate(gx, gy);
                ctx.rotate(angle);
                ctx.scale(1, tilt);
                glow(ctx, 0, 0, radius * 1.05, '120, 140, 220', 0.18);
                ctx.restore();
                for (const p of arms) {
                    const [x, y] = place(p.r, p.theta, spin);
                    ctx.fillStyle = `rgba(${p.color}, ${p.alpha})`;
                    ctx.fillRect(x, y, p.size, p.size);
                }
                for (const p of bulge) {
                    const [x, y] = place(p.r, p.theta, spin * 1.6);
                    ctx.fillStyle = `rgba(255, 225, 170, ${p.alpha})`;
                    ctx.fillRect(x, y, p.size, p.size);
                }
                glow(ctx, gx, gy, radius * 0.3, '255, 210, 150', 0.55);
                glow(ctx, gx, gy, radius * 0.08, '255, 250, 235', 0.9);

                // a comet now and then, its tail pointing away from the galaxy's light
                const at = frame % COMET_EVERY;
                if (at < COMET_FOR) {
                    const t = at / COMET_FOR;
                    const fade = Math.sin(t * Math.PI);
                    const cx = width * (1.05 - t * 0.7);
                    const cy = height * (0.08 + t * 0.3);
                    const tail = big * 0.16;
                    const tailGradient = ctx.createLinearGradient(cx, cy, cx + tail, cy - tail * 0.45);
                    tailGradient.addColorStop(0, `rgba(180, 230, 255, ${0.55 * fade})`);
                    tailGradient.addColorStop(1, 'rgba(180, 230, 255, 0)');
                    ctx.fillStyle = tailGradient;
                    ctx.beginPath();
                    ctx.moveTo(cx, cy - 2);
                    ctx.lineTo(cx + tail, cy - tail * 0.45 - tail * 0.06);
                    ctx.lineTo(cx + tail, cy - tail * 0.45 + tail * 0.06);
                    ctx.lineTo(cx, cy + 2);
                    ctx.closePath();
                    ctx.fill();
                    glow(ctx, cx, cy, 10, '220, 245, 255', 0.9 * fade);
                }
                ctx.restore();
            },
        };
    },
};
