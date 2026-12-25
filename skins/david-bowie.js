/**
 * The david bowie skin: an empty stage before the show, an homage drawn from scratch (no likeness, photos or lyrics).
 * A great mirror ball hangs in front of deep plum velvet and turns slowly, sending soft flecks of light across the
 * folds. Beside it one slim bolt of lightning burns in rose and blue, and the black lacquer floor mirrors them both.
 */

import { rng, TAU, lerp, clamp, haze, linear, vignette } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 140,
    label: 'david bowie',
    wallpaper: 'disco ball and lightning',
    font: 'geometric',
    palette: { bg: '#0A0012', bg2: '#2A0538', surface: '#12001C', text: '#FBEAF6', accent: '#FF2EA0', accent2: '#C9C9E0' },
};

// The bolt in a box 1 wide and 2.2 tall, and the ridge that splits it into two colors.
const BOLT = [[0.66, 0], [0.1, 1.2], [0.46, 1.12], [0.22, 2.2], [0.94, 0.86], [0.55, 0.95], [0.98, 0.06]];

function drawBolt(ctx, x, y, size, frame) {
    const path = () => {
        ctx.beginPath();
        for (const [px, py] of BOLT) ctx.lineTo(x + (px - 0.54) * size, y + (py - 1.1) * size);
        ctx.closePath();
    };
    const pulse = 0.85 + 0.15 * Math.sin(frame * 0.02);
    haze(ctx, x, y, size * 1.7, size * 1.9, '255, 46, 140', 0.3 * pulse);
    path();
    ctx.fillStyle = linear(ctx, x - size * 0.4, y - size, x + size * 0.35, y + size, [[0, '#FFB199'], [0.3, '#FF4F6E'], [0.62, '#E01E72'], [1, '#8E1466']]);
    ctx.fill();
    ctx.save();
    path();
    ctx.clip();
    // the blue side, laid along the bolt's right edge
    ctx.fillStyle = linear(ctx, x, y - size, x, y + size, [[0, '#8FD6FF'], [0.5, '#3E86E8'], [1, '#2B3FA8']]);
    ctx.beginPath();
    for (const [px, py] of [[0.84, 0], [0.42, 0.98], [0.72, 0.9], [0.22, 2.2], [1.1, 0.9], [1.1, 0]]) ctx.lineTo(x + (px - 0.54) * size, y + (py - 1.1) * size);
    ctx.fill();
    // a slow gleam slides down it
    const gleam = y + (((frame * 0.004) % 3.4) - 1.7) * size;
    haze(ctx, x, gleam, size * 1.2, size * 0.34, '255, 255, 255', 0.5);
    ctx.restore();
    path();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 238, 240, 0.85)';
    ctx.lineWidth = Math.max(0.8, size * 0.009);
    ctx.stroke();
}

export default {
    create({ width, height }) {
        const random = rng(1972);
        const s = clamp(Math.min(width / 1200, height / 900), 0.5, 1.7);
        const phone = width < 600;
        const floor = height * 0.8;
        const ball = { x: width * (phone ? 0.62 : 0.64), y: height * (phone ? 0.32 : 0.37), r: Math.min(height * 0.205, width * 0.27) };
        const bolt = { x: width * (phone ? 0.27 : 0.285), y: height * (phone ? 0.6 : 0.47), size: Math.min(height * 0.225, width * 0.3) };
        // velvet: folds of uneven width, each a soft swell of light
        const folds = [];
        for (let x = -40; x < width + 40;) {
            const w = (46 + random() * 64) * s;
            folds.push({ x, w, lit: 0.5 + random() * 0.5, phase: random() * TAU });
            x += w;
        }
        // mirrors: rings of tiles around the ball
        const tiles = [];
        const rings = 25;
        for (let i = 0; i < rings; i += 1) {
            const lat = lerp(-Math.PI / 2, Math.PI / 2, (i + 0.5) / rings);
            const count = Math.max(4, Math.round(52 * Math.cos(lat)));
            for (let k = 0; k < count; k += 1) tiles.push({ lat, lon: (k / count) * TAU, half: Math.PI / count, tone: random(), phase: random() * TAU });
        }
        const flecks = Array.from({ length: 95 }, () => ({ a: random() * TAU, lift: random() * 1.9 - 0.75, size: 0.6 + random(), tint: random() }));

        const drawBall = (ctx, frame, plain) => {
            const { x, y, r } = ball;
            const turn = frame * 0.0022;
            ctx.fillStyle = '#1A0820';
            ctx.beginPath();
            ctx.arc(x, y, r, 0, TAU);
            ctx.fill();
            const dLat = Math.PI / rings / 2;
            for (const t of tiles) {
                const lon = ((t.lon + turn) % TAU + TAU) % TAU;
                if (lon > Math.PI) continue;
                const facing = Math.sin(lon) * Math.cos(t.lat);
                if (facing < 0.03) continue;
                // key light from the upper left, a rose one from the right, sparkle where they line up
                const [nx, ny] = [-Math.cos(lon) * Math.cos(t.lat), Math.sin(t.lat)];
                const key = Math.max(0, -nx * 0.55 - ny * 0.6 + facing * 0.58);
                const rose = Math.max(0, nx * 0.85 + ny * 0.3 + facing * 0.1);
                const spark = Math.max(0, Math.sin(lon * 7 + t.phase + t.lat * 5)) ** 14;
                const v = clamp(key ** 1.7 * (0.55 + t.tone * 0.55) + spark * 0.55, 0, 1);
                const red = 44 + v * 211 + rose * 120 * t.tone;
                const green = 24 + v * 220;
                const blue = 58 + v * 194 + rose * 66 * t.tone;
                ctx.fillStyle = `rgb(${Math.min(255, red) | 0}, ${Math.min(255, green) | 0}, ${Math.min(255, blue) | 0})`;
                const gap = 0.9;
                const [y0, y1] = [y + Math.sin(t.lat - dLat * gap) * r, y + Math.sin(t.lat + dLat * gap) * r];
                const [c0, c1] = [Math.cos(t.lat - dLat * gap) * r, Math.cos(t.lat + dLat * gap) * r];
                const [l0, l1] = [Math.cos(clamp(lon - t.half * gap, 0, Math.PI)), Math.cos(clamp(lon + t.half * gap, 0, Math.PI))];
                ctx.beginPath();
                ctx.moveTo(x - l0 * c0, y0);
                ctx.lineTo(x - l1 * c0, y0);
                ctx.lineTo(x - l1 * c1, y1);
                ctx.lineTo(x - l0 * c1, y1);
                ctx.fill();
                if (!plain && spark > 0.86 && v > 0.8) {
                    const [sx, sy] = [x + nx * r, y + ny * r];
                    const long = r * 0.13 * (spark - 0.8) * 5;
                    haze(ctx, sx, sy, long, long, '255, 250, 255', 0.8);
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
                    ctx.fillRect(sx - long, sy - 0.5, long * 2, 1);
                    ctx.fillRect(sx - 0.5, sy - long, 1, long * 2);
                }
            }
            const shade = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.2, x, y, r);
            shade.addColorStop(0, 'rgba(16, 2, 26, 0)');
            shade.addColorStop(0.7, 'rgba(16, 2, 26, 0.08)');
            shade.addColorStop(1, 'rgba(16, 2, 26, 0.7)');
            ctx.fillStyle = shade;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, TAU);
            ctx.fill();
        };

        return {
            draw(ctx, frame) {
                ctx.fillStyle = '#16021E';
                ctx.fillRect(0, 0, width, floor);
                for (const f of folds) {
                    const x = f.x + Math.sin(frame * 0.004 + f.phase) * 3 * s;
                    const a = 0.75 * f.lit;
                    ctx.fillStyle = linear(ctx, x, 0, x + f.w, 0, [[0, 'rgba(10, 0, 16, 0.6)'], [0.3, `rgba(122, 16, 92, ${a * 0.7})`],
                        [0.52, `rgba(176, 30, 118, ${a})`], [0.72, `rgba(92, 10, 78, ${a * 0.7})`], [1, 'rgba(10, 0, 16, 0.6)']]);
                    ctx.fillRect(x, 0, f.w + 1, floor);
                }
                ctx.fillStyle = linear(ctx, 0, 0, 0, floor, [[0, 'rgba(10, 0, 18, 0.88)'], [0.45, 'rgba(10, 0, 18, 0.42)'], [0.8, 'rgba(10, 0, 18, 0.5)'],
                    [1, 'rgba(10, 0, 18, 0.92)']]);
                ctx.fillRect(0, 0, width, floor);
                haze(ctx, ball.x, ball.y, ball.r * 3.4, ball.r * 3, '255, 120, 200', 0.26);

                // flecks of light sweeping over the velvet, stretched toward the edges
                for (const f of flecks) {
                    const a = f.a + frame * 0.0022;
                    const c = Math.cos(a);
                    if (Math.sin(a) < -0.15) continue;
                    const reach = 1 / Math.max(0.3, Math.sin(a) + 0.35);
                    const x = ball.x - c * reach * width * 0.36;
                    const y = ball.y + f.lift * height * 0.34 * (0.7 + reach * 0.3);
                    if (y > floor || x < -30 || x > width + 30) continue;
                    const color = f.tint < 0.55 ? '255, 224, 244' : f.tint < 0.85 ? '255, 126, 190' : '150, 196, 255';
                    const r = 11 * s * f.size;
                    haze(ctx, x, y, r * (0.9 + reach * 0.45), r, color, 0.5);
                }

                // the wire it hangs on, then the ball
                ctx.fillStyle = 'rgba(214, 196, 224, 0.55)';
                ctx.fillRect(ball.x - 0.7, 0, 1.4, ball.y - ball.r);
                ctx.fillStyle = '#8E7C9E';
                ctx.fillRect(ball.x - ball.r * 0.075, ball.y - ball.r * 1.045, ball.r * 0.15, ball.r * 0.07);
                drawBall(ctx, frame, false);
                drawBolt(ctx, bolt.x, bolt.y, bolt.size, frame);

                // black lacquer: both of them again, upside down and dim
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, floor, width, height - floor);
                ctx.clip();
                ctx.fillStyle = '#0C0114';
                ctx.fillRect(0, floor, width, height - floor);
                ctx.save();
                ctx.translate(0, floor + ball.y * 0.3 + ball.r * 0.62);
                ctx.scale(1, -0.3);
                ctx.globalAlpha = 0.5;
                drawBall(ctx, frame, true);
                ctx.restore();
                ctx.save();
                ctx.translate(0, floor + (bolt.y + bolt.size * 1.1) * 0.34 + 8 * s);
                ctx.scale(1, -0.34);
                ctx.globalAlpha = 0.5;
                drawBolt(ctx, bolt.x, bolt.y, bolt.size, frame);
                ctx.restore();
                ctx.fillStyle = linear(ctx, 0, floor, 0, height, [[0, 'rgba(12, 1, 20, 0.1)'], [0.7, 'rgba(12, 1, 20, 0.72)'], [1, 'rgba(10, 0, 16, 0.95)']]);
                ctx.fillRect(0, floor, width, height - floor);
                ctx.restore();
                haze(ctx, width / 2, floor, width * 0.6, 14 * s, '255, 110, 180', 0.3);
                vignette(ctx, width, height, '6, 0, 12', 0.55);
            },
        };
    },
};
