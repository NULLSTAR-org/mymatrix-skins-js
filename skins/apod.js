/** NASA APOD tribute: Orion and the James Webb Space Telescope against a spiral galaxy. */

import { rng, TAU, glow } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 110,
    label: 'nasa apod',
    wallpaper: 'artemis, webb & the spiral galaxy',
    font: 'geometric',
    palette: { bg: '#02030A', bg2: '#141033', surface: '#0A0918', text: '#ECEAF7', accent: '#FFD16B', accent2: '#75DFFF' },
};

const STAR_COLORS = ['255, 255, 255', '200, 220, 255', '255, 236, 200', '255, 210, 170', '170, 200, 255'];
const COMET_EVERY = 1400;
const COMET_FOR = 360;

// Webb seen from the cold side, with five foil layers and eighteen gilded mirror segments.
function drawWebb(ctx, x, y, scale, frame) {
    ctx.save();
    ctx.translate(x, y + scale * 4 * Math.sin(frame * 0.006));
    ctx.rotate(-0.22 + 0.025 * Math.sin(frame * 0.004));
    ctx.scale(scale, scale);

    function polygon(points, fill, edge, weight = 1) {
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        for (const point of points.slice(1)) ctx.lineTo(...point);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = weight;
        ctx.strokeStyle = edge;
        ctx.stroke();
    }

    for (let i = 4; i >= 0; i -= 1) {
        const dy = i * 3;
        const foil = ctx.createLinearGradient(-130, 0, 130, 0);
        ['#bacdf9', '#313959', '#98a8ca', '#192038', '#7783a8', '#e0f4ff'].forEach((color, j) => foil.addColorStop(j / 5, color));
        polygon([[-134, 36 + dy], [-32, 13 + dy], [122, 38 + dy], [49, 68 + dy], [-54, 89 + dy]], foil, '#b2c2e9', 0.8);
    }
    polygon([[-134, 36], [0, 43], [-54, 89]], '#161e3b99', '#d7e5ff');
    polygon([[122, 38], [0, 43], [-54, 89]], '#ecfaff33', '#d7e5ff');
    polygon([[-22, 48], [-15, -32], [14, -32], [24, 48]], '#151827', '#657290');

    ctx.translate(0, -30);
    ctx.scale(0.87, 1);
    for (let q = -2; q <= 2; q += 1) {
        for (let r = -2; r <= 2; r += 1) {
            if (Math.abs(q + r) > 2 || (!q && !r)) continue;
            const cx = q * 24;
            const cy = (r + q / 2) * 16 * Math.sqrt(3);
            const gold = ctx.createLinearGradient(cx - 12, cy - 12, cx + 12, cy + 12);
            gold.addColorStop(0, '#fff5bf');
            gold.addColorStop(0.5, (q - r) % 3 ? '#ffba35' : '#e98a16');
            gold.addColorStop(1, '#99410a');
            polygon(Array.from({ length: 6 }, (_, i) => [
                cx + 16 * Math.cos(i * TAU / 6), cy + 16 * Math.sin(i * TAU / 6),
            ]), gold, '#201829', 1.8);
        }
    }
    for (const [px, py] of [[0, -70], [-56, 35], [56, 35]]) {
        polygon([[px - 2, py], [px + 2, py], [-30, 15]], '#101522', '#101522', 2);
    }
    polygon([[-40, 10], [-30, 4], [-20, 10], [-20, 21], [-30, 26], [-40, 21]], '#1a2032', '#a2aec5', 2);
    ctx.restore();
}

// Artemis's Orion, seen slightly nose-on. The far pair of wings passes behind the service module.
function drawOrion(ctx, x, y, scale, frame) {
    const t = frame * 0.003;
    ctx.save();
    ctx.translate(x + 16 * scale * Math.sin(t), y + 9 * scale * Math.cos(t * 1.3));
    ctx.rotate(-0.34 + 0.045 * Math.sin(t));
    ctx.scale(scale, scale);

    const metal = ctx.createLinearGradient(0, -32, 0, 32);
    ['#95B5DC', '#FFFFFF', '#BDCDE0', '#637897', '#202B49', '#8495BF'].forEach((color, i) => metal.addColorStop(i / 5, color));
    const wing = (side, depth) => {
        ctx.save();
        ctx.translate(-20, side * 9);
        ctx.scale(depth, side);
        ctx.rotate(0.86 + 0.09 * depth * side * Math.sin(t * 0.8));
        ctx.fillStyle = '#C59A55';
        ctx.fillRect(0, -2, 38, 4);
        ctx.fillStyle = '#FDE4AD';
        ctx.fillRect(0, -2, 38, 1);
        const cells = ctx.createLinearGradient(32, 0, 145, 0);
        cells.addColorStop(0, '#0B1944');
        cells.addColorStop(0.58 + 0.23 * Math.sin(t + side), depth > 0 ? '#477BD6' : '#304C9E');
        cells.addColorStop(1, '#101B4D');
        for (let i = 0; i < 3; i++) {
            const left = 32 + i * 38;
            ctx.fillStyle = '#ABBADE';
            ctx.fillRect(left, -12, 37, 24);
            ctx.fillStyle = cells;
            ctx.fillRect(left + 1, -11, 35, 22);
            ctx.fillStyle = '#ABC9FF80';
            for (let j = 1; j < 8; j++) ctx.fillRect(left + j * 4.5, -11, 0.65, 22);
            for (let j = -1; j <= 1; j++) ctx.fillRect(left, j * 5.5, 36, 0.7);
        }
        ctx.restore();
    };
    for (const side of [-1, 1]) wing(side, -1);

    // Engine bell, cylindrical service module, foil bands and radiators.
    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.moveTo(-70, -14);
    ctx.lineTo(-43, -7);
    ctx.lineTo(-43, 7);
    ctx.lineTo(-70, 14);
    ctx.fill();
    ctx.fillRect(-49, -25, 57, 50);
    for (const px of [-50, -42, -27, -12, 3]) {
        ctx.fillStyle = '#17203899';
        ctx.fillRect(px, -25, 2, 50);
    }
    ctx.fillStyle = '#C89650';
    ctx.fillRect(-48, -23, 5, 46);
    ctx.fillRect(-6, -26, 10, 52);
    for (const side of [-1, 1]) wing(side, 1);

    // The broad heat shield tapers to the docking collar.
    ctx.fillStyle = '#10162C';
    ctx.fillRect(4, -31, 9, 62);
    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.moveTo(10, -32);
    ctx.lineTo(19, -32);
    ctx.lineTo(57, -13);
    ctx.lineTo(57, 13);
    ctx.lineTo(19, 32);
    ctx.lineTo(10, 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(58, -11, 6, 22);
    ctx.fillStyle = '#121F39';
    for (const py of [-13, -2]) {
        ctx.fillRect(40, py, 10, 8);
        ctx.fillStyle = '#78DBFF';
        ctx.fillRect(41, py + 1, 8, 2);
        ctx.fillStyle = '#121F39';
    }
    ctx.fillRect(14, -31, 2, 62);
    ctx.fillRect(54, -14, 3, 28);
    // Center the insignia on the sunlit panel between the heat shield and the windows.
    ctx.save();
    ctx.translate(27.5, -5);
    ctx.scale(0.89, 0.89);
    ctx.fillStyle = '#0752A6';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    for (const [x, y] of [[-6, -5], [-1, -8], [4, -5], [7, 4], [2, 7], [-4, 6]]) {
        ctx.fillRect(x, y, 0.8, 0.8);
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 3.5, 0.84, 0, TAU);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 0.55;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-13, 5);
    ctx.quadraticCurveTo(2, -2, 14, -9);
    ctx.quadraticCurveTo(6, 2, -9, 10);
    ctx.quadraticCurveTo(3, 2, 10, -6);
    ctx.closePath();
    ctx.fillStyle = '#FF3428';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 7px serif';
    ctx.textAlign = 'center';
    ctx.fillText('NASA', 0, 2.5, 19);
    ctx.restore();

    glow(ctx, 19, -31, 15, '201, 239, 255', 0.55 + 0.35 * Math.sin(t * 2));
    ctx.restore();
}

export default {
    create({ width, height }) {
        const random = rng(1995);
        const portrait = height > width;
        const big = Math.max(width, height);
        const gx = width * (portrait ? 0.5 : 0.58);
        const gy = height * (portrait ? 0.35 : 0.42);
        const radius = Math.min(width, height) * (portrait ? 0.61 : 0.56);
        const tilt = 0.48;
        const angle = -0.45;

        // the galaxy: stars along two logarithmic arms, scattered, plus a round bulge
        const arms = [];
        for (let i = 0; i < 1500; i += 1) {
            const arm = i % 2;
            const t = random() ** 0.8;
            const theta = Math.log1p(t * 6) * 1.15 * Math.PI + arm * Math.PI + (random() - 0.5) * (0.55 - t * 0.25);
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
                    glow(ctx, c.x + Math.sin(frame * 0.0015 + c.r) * c.r * 0.1, c.y, c.r, c.color, c.alpha);
                }

                // the star field, the brightest with spikes
                for (const s of stars) {
                    const a = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(frame * s.speed + s.phase));
                    ctx.fillStyle = `rgba(${s.color}, ${a})`;
                    ctx.fillRect(s.x - s.r / 2, s.y - s.r / 2, s.r, s.r);
                    if (s.r > 1.4) {
                        const spike = s.r * 10 * a;
                        ctx.save();
                        ctx.translate(s.x, s.y);
                        glow(ctx, 0, 0, spike, s.color, 0.3 * a);
                        ctx.fillStyle = `rgba(${s.color}, ${a * 0.55})`;
                        ctx.fillRect(-spike / 2, -0.4, spike, 0.8);
                        for (let i = 0; i < 3; i += 1) {
                            ctx.rotate(i ? TAU / 6 : TAU / 12);
                            ctx.fillRect(-spike, -0.5, spike * 2, 1);
                        }
                        ctx.restore();
                    }
                }
                for (const g of far) {
                    ctx.fillStyle = `rgba(${g.color}, 0.35)`;
                    ctx.beginPath();
                    ctx.ellipse(g.x, g.y, g.w, g.w * 0.35, g.a, 0, TAU);
                    ctx.fill();
                }

                // the galaxy: a faint disk, the arms, the bulge and a bright core
                const spin = frame * 0.00028;
                ctx.save();
                ctx.translate(gx, gy);
                ctx.rotate(angle);
                ctx.scale(1, tilt);
                glow(ctx, 0, 0, radius * 1.05, '120, 140, 220', 0.18);
                ctx.restore();
                // Blend diffuse blue starlight and pink emission regions beneath the individual stars.
                for (let i = 0; i < arms.length; i += 7) {
                    const p = arms[i];
                    const [x, y] = place(p.r, p.theta, spin);
                    glow(ctx, x, y, radius * 0.12, '60, 125, 255', 0.14);
                }
                for (const p of arms) {
                    const [x, y] = place(p.r, p.theta, spin);
                    if (p.size > 1.7) glow(ctx, x, y, radius * 0.044, p.color, 0.45);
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
                drawOrion(ctx, width * (portrait ? 0.29 : 0.21), height * (portrait ? 0.22 : 0.39),
                    Math.min(width * 0.00165, height * 0.00138), frame);
                drawWebb(ctx, width * (portrait ? 0.61 : 0.8), height * 0.73,
                    Math.min(width * 0.0023, height * 0.00145), frame);
            },
        };
    },
};
