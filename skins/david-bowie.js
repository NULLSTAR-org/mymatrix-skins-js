/**
 * The david bowie skin: a pop stage at its loudest, an homage drawn from scratch (no likeness, photos or lyrics).
 * A mirrored disco ball turns high above, throwing sweeping beams and flecks of light. A glittering lightning
 * bolt pulses in the middle, a neon grid floor runs off into the distance, and silver and pink glitter falls
 * through the spotlights. Every so often the whole stage flashes on the beat.
 */

import { rng, TAU, glow, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 140,
    label: 'david bowie',
    wallpaper: 'disco ball and lightning',
    font: 'modern',
    palette: { bg: '#0A0012', bg2: '#2A0538', surface: '#12001C', text: '#FBEAF6', accent: '#FF2EA0', accent2: '#C9C9E0' },
};

const PINK = '255, 60, 170';
const MAGENTA = '200, 40, 255';
const SILVER = '235, 235, 250';
const BEAT = 64;

// The lightning bolt, centered on (0, 0), `s` tall.
function boltPath(ctx, s) {
    const w = s * 0.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.1, -s / 2);
    ctx.lineTo(-w * 0.45, s * 0.06);
    ctx.lineTo(-w * 0.02, s * 0.06);
    ctx.lineTo(-w * 0.2, s / 2);
    ctx.lineTo(w * 0.45, -s * 0.1);
    ctx.lineTo(w * 0.02, -s * 0.1);
    ctx.lineTo(w * 0.28, -s / 2);
    ctx.closePath();
}

export default {
    create({ width, height }) {
        const random = rng(1986);
        const portrait = height > width;
        const ballX = width / 2;
        const ballY = height * 0.14;
        const ballR = Math.min(width, height) * (portrait ? 0.12 : 0.08);
        const horizon = height * 0.68;
        const boltS = Math.min(height * 0.42, width * (portrait ? 0.6 : 0.3));
        const beams = Array.from({ length: 8 }, (_, i) => ({ phase: (i / 8) * TAU, speed: 0.004 + random() * 0.006, color: [PINK, MAGENTA, SILVER][i % 3] }));
        const flecks = Array.from({ length: 70 }, () => ({ a: random() * TAU, r: 0.2 + random() * 0.8, speed: 0.002 + random() * 0.004, size: 1 + random() * 2.5 }));
        const glitter = Array.from({ length: 140 }, () => ({
            x: random() * width,
            y: random() * height,
            speed: 0.3 + random() * 1.1,
            size: 1 + random() * 2.2,
            phase: random() * TAU,
            color: random() < 0.5 ? SILVER : PINK,
        }));
        const sparkles = Array.from({ length: 50 }, () => ({ u: random() - 0.5, v: random() - 0.5, phase: random() * TAU }));

        return {
            draw(ctx, frame) {
                const beat = frame % BEAT;
                const flash = beat < 6 ? 1 - beat / 6 : 0;
                // the stage: deep purple to black, a pink haze in the middle
                const back = ctx.createLinearGradient(0, 0, 0, height);
                back.addColorStop(0, '#0A0012');
                back.addColorStop(0.6, '#2A0538');
                back.addColorStop(1, '#07000C');
                ctx.fillStyle = back;
                ctx.fillRect(0, 0, width, height);
                glow(ctx, width / 2, horizon, Math.max(width, height) * 0.6, PINK, 0.22 + flash * 0.25);

                // beams from the ball, sweeping
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const beam of beams) {
                    const a = Math.PI / 2 + Math.sin(frame * beam.speed + beam.phase) * 1.1;
                    const len = Math.hypot(width, height);
                    const spread = 0.05;
                    const g = ctx.createLinearGradient(ballX, ballY, ballX + Math.cos(a) * len, ballY + Math.sin(a) * len);
                    g.addColorStop(0, `rgba(${beam.color}, ${0.28 + flash * 0.2})`);
                    g.addColorStop(1, `rgba(${beam.color}, 0)`);
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.moveTo(ballX, ballY);
                    ctx.lineTo(ballX + Math.cos(a - spread) * len, ballY + Math.sin(a - spread) * len);
                    ctx.lineTo(ballX + Math.cos(a + spread) * len, ballY + Math.sin(a + spread) * len);
                    ctx.closePath();
                    ctx.fill();
                }
                // flecks of light the ball throws around the room
                for (const f of flecks) {
                    const a = f.a + frame * f.speed;
                    const x = ballX + Math.cos(a) * f.r * width * 0.6;
                    const y = ballY + height * 0.3 + Math.sin(a) * f.r * height * 0.35;
                    ctx.fillStyle = `rgba(${SILVER}, ${0.35 + 0.35 * Math.sin(frame * 0.1 + f.a * 5)})`;
                    ctx.fillRect(x, y, f.size, f.size);
                }
                ctx.restore();

                // the neon floor, its lines running to the horizon and scrolling toward us
                ctx.fillStyle = '#0B0014';
                ctx.fillRect(0, horizon, width, height - horizon);
                ctx.strokeStyle = `rgba(${PINK}, ${0.5 + flash * 0.4})`;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                for (let i = -12; i <= 12; i += 1) {
                    ctx.moveTo(width / 2 + i * width * 0.02, horizon);
                    ctx.lineTo(width / 2 + i * width * 0.16, height);
                }
                for (let i = 0; i < 10; i += 1) {
                    const t = ((i + (frame * 0.02) % 1) / 10) ** 2;
                    const y = horizon + t * (height - horizon);
                    ctx.moveTo(0, y);
                    ctx.lineTo(width, y);
                }
                ctx.stroke();

                // the disco ball: a sphere of mirror tiles, turning
                ctx.strokeStyle = 'rgba(200, 200, 220, 0.5)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(ballX, 0);
                ctx.lineTo(ballX, ballY - ballR);
                ctx.stroke();
                glow(ctx, ballX, ballY, ballR * 2.2, SILVER, 0.3 + flash * 0.3);
                ctx.save();
                ctx.beginPath();
                ctx.arc(ballX, ballY, ballR, 0, TAU);
                ctx.clip();
                ctx.fillStyle = '#3A3550';
                ctx.fillRect(ballX - ballR, ballY - ballR, ballR * 2, ballR * 2);
                const rows = 10;
                const turn = frame * 0.01;
                for (let r = 0; r < rows; r += 1) {
                    const lat0 = -Math.PI / 2 + (r / rows) * Math.PI;
                    const lat1 = -Math.PI / 2 + ((r + 1) / rows) * Math.PI;
                    const y0 = ballY + Math.sin(lat0) * ballR;
                    const y1 = ballY + Math.sin(lat1) * ballR;
                    const ring = Math.cos((lat0 + lat1) / 2);
                    const cols = Math.max(4, Math.round(16 * ring));
                    for (let c = 0; c < cols; c += 1) {
                        const lon = (c / cols) * TAU + turn;
                        const lon1 = lon + TAU / cols;
                        if (Math.cos(lon) < 0 && Math.cos(lon1) < 0) continue;
                        const x0 = ballX + Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, ((lon + Math.PI) % TAU) - Math.PI))) * ballR * ring;
                        const x1 = ballX + Math.sin(Math.max(-Math.PI / 2, Math.min(Math.PI / 2, ((lon1 + Math.PI) % TAU) - Math.PI))) * ballR * ring;
                        const shine = 0.35 + 0.65 * Math.abs(Math.sin(lon * 3 + r + frame * 0.05));
                        ctx.fillStyle = `rgba(${(r + c) % 5 === 0 ? PINK : SILVER}, ${shine})`;
                        ctx.fillRect(Math.min(x0, x1) + 0.5, y0 + 0.5, Math.abs(x1 - x0) - 1, y1 - y0 - 1);
                    }
                }
                ctx.restore();

                // the bolt, pulsing on the beat, with glitter sparkling on it
                const pulse = 1 + 0.05 * flash;
                const bx = width / 2;
                const by = height * (portrait ? 0.48 : 0.45);
                ctx.save();
                ctx.translate(bx, by);
                ctx.scale(pulse, pulse);
                ctx.rotate(-0.12);
                glow(ctx, 0, 0, boltS * 0.8, PINK, 0.35 + flash * 0.3);
                boltPath(ctx, boltS);
                const fill = ctx.createLinearGradient(-boltS * 0.3, -boltS / 2, boltS * 0.3, boltS / 2);
                fill.addColorStop(0, '#FF8AD0');
                fill.addColorStop(0.5, '#FF2EA0');
                fill.addColorStop(1, '#9B1CFF');
                ctx.fillStyle = fill;
                ctx.fill();
                ctx.strokeStyle = `rgba(${SILVER}, 0.85)`;
                ctx.lineWidth = Math.max(2, boltS * 0.012);
                ctx.stroke();
                ctx.clip();
                for (const s of sparkles) {
                    const a = 0.5 + 0.5 * Math.sin(frame * 0.15 + s.phase);
                    ctx.fillStyle = `rgba(255, 255, 255, ${a})`;
                    ctx.fillRect(s.u * boltS * 0.5, s.v * boltS, 2, 2);
                }
                ctx.restore();

                // glitter falling, catching the light
                for (const g of glitter) {
                    const y = wrap(g.y + frame * g.speed, height, 10);
                    const a = 0.3 + 0.7 * Math.abs(Math.sin(frame * 0.08 + g.phase));
                    ctx.fillStyle = `rgba(${g.color}, ${a})`;
                    ctx.fillRect(g.x + Math.sin(frame * 0.03 + g.phase) * 6, y, g.size, g.size);
                }
                if (flash) {
                    ctx.fillStyle = `rgba(255, 120, 200, ${flash * 0.08})`;
                    ctx.fillRect(0, 0, width, height);
                }
            },
        };
    },
};
