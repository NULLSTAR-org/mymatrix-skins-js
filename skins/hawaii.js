/**
 * The hawaii skin: a bright island morning, drawn from scratch. A rainbow bends over green volcanic ridges and a
 * crater headland, turquoise waves roll onto the sand, a surfer rides one of them, a sea turtle swims by,
 * coconut palms lean over the beach and hibiscus flowers open in the corners while petals drift past.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 43,
    label: 'hawaii',
    wallpaper: 'aloha beach',
    font: 'nunito',
    palette: { bg: '#DDF6F5', bg2: '#B9EBE3', surface: '#FFFFFF', text: '#12414B', accent: '#FF7D69', accent2: '#0E7C84' },
};

const RAINBOW = ['255, 110, 110', '255, 176, 96', '255, 236, 120', '126, 220, 140', '110, 186, 255', '176, 140, 240'];
const FLOWERS = [['#FF5E7E', '#C92A55'], ['#FFB13D', '#E2662B'], ['#FF86B8', '#D13C80'], ['#FFF3E4', '#FF7D69']];

function drawCloud(ctx, x, y, s) {
    ctx.beginPath();
    for (const [dx, dy, r] of [[-0.6, 0.06, 0.26], [-0.25, -0.1, 0.36], [0.18, -0.06, 0.32], [0.55, 0.08, 0.23]]) {
        ctx.moveTo(x + dx * s + r * s, y + dy * s);
        ctx.arc(x + dx * s, y + dy * s, r * s, 0, TAU);
    }
    ctx.rect(x - s * 0.6, y + s * 0.02, s * 1.15, s * 0.28);
    ctx.fill();
}

// A folded green ridge: peaks across the width, shaded on one side of every fold.
function makeRidge(random, from, to, base, tall) {
    const count = 9;
    const peaks = Array.from({ length: count }, (_, i) => {
        const u = i / (count - 1);
        return [lerp(from, to, u), base - tall * Math.sin(Math.PI * clamp(u, 0.02, 0.98)) * (0.62 + random() * 0.38)];
    });
    return { peaks, base };
}

function drawRidge(ctx, { peaks, base }, light, shade) {
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(peaks[0][0], base);
    for (const [x, y] of peaks) ctx.lineTo(x, y);
    ctx.lineTo(peaks[peaks.length - 1][0], base);
    ctx.fill();
    ctx.fillStyle = shade;
    for (let i = 1; i < peaks.length - 1; i += 1) {
        const [x, y] = peaks[i];
        const step = peaks[1][0] - peaks[0][0];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + step * 0.1, lerp(y, base, 0.5), x - step * 0.12, base);
        ctx.lineTo(x + step * 0.5, base);
        ctx.quadraticCurveTo(x + step * 0.34, lerp(y, base, 0.6), x, y);
        ctx.fill();
    }
}

function drawPalm(ctx, { x, base, h, lean, phase }, frame) {
    const sway = Math.sin(frame * 0.013 + phase) * h * 0.02;
    const cx = x + lean * h + sway;
    const cy = base - h;
    ctx.lineCap = 'round';
    // the trunk, in short rings that get thinner
    let px = x;
    let py = base;
    for (let k = 1; k <= 16; k += 1) {
        const u = k / 16;
        const nx = x + lean * h * u ** 1.7 + sway * u * u;
        const ny = base - h * u;
        ctx.strokeStyle = k % 2 ? '#8A6242' : '#A17650';
        ctx.lineWidth = h * lerp(0.05, 0.026, u);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        px = nx;
        py = ny;
    }
    for (let i = 0; i < 11; i += 1) {
        const a = lerp(-Math.PI * 1.12, Math.PI * 0.12, i / 10) + Math.sin(frame * 0.018 + phase + i) * 0.05;
        const r = h * (0.4 + 0.05 * Math.sin(i * 2.3));
        const mx = cx + Math.cos(a) * r * 0.6;
        const my = cy + Math.sin(a) * r * 0.62;
        const tx = cx + Math.cos(a) * r;
        const ty = cy + Math.sin(a) * r * 0.55 + r * 0.42;
        ctx.strokeStyle = i % 2 ? '#2F8F57' : '#1F7449';
        ctx.lineWidth = Math.max(1.5, h * 0.011);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(mx, my, tx, ty);
        for (let k = 1; k < 17; k += 1) {
            const u = k / 17;
            const lx = (1 - u) * (1 - u) * cx + 2 * u * (1 - u) * mx + u * u * tx;
            const ly = (1 - u) * (1 - u) * cy + 2 * u * (1 - u) * my + u * u * ty;
            const long = r * 0.24 * Math.sin(Math.PI * (0.16 + u * 0.8));
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + Math.cos(a) * long * 0.7 - long * 0.25, ly + long);
            ctx.moveTo(lx, ly);
            ctx.lineTo(lx + Math.cos(a) * long * 0.7 + long * 0.25, ly + long * 0.8);
        }
        ctx.stroke();
    }
    ctx.fillStyle = '#6E4A30';
    for (const [dx, dy] of [[-0.03, 0.035], [0.03, 0.04], [0, 0.055]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * h, cy + dy * h, h * 0.026, 0, TAU);
        ctx.fill();
    }
}

function drawHibiscus(ctx, x, y, r, [petal, heart], turn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    for (let k = 0; k < 5; k += 1) {
        ctx.save();
        ctx.rotate((k / 5) * TAU);
        ctx.fillStyle = petal;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-r * 0.75, -r * 0.35, -r * 0.6, -r * 1.1, 0, -r * 0.98);
        ctx.bezierCurveTo(r * 0.6, -r * 1.1, r * 0.75, -r * 0.35, 0, 0);
        ctx.fill();
        ctx.strokeStyle = heart;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = r * 0.03;
        ctx.beginPath();
        for (const lean of [-0.22, 0, 0.22]) {
            ctx.moveTo(0, 0);
            ctx.lineTo(lean * r, -r * 0.7);
        }
        ctx.stroke();
        ctx.restore();
    }
    ctx.fillStyle = heart;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#FFE27A';
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.08;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.3, -r * 0.2, r * 0.55, -r * 0.55);
    ctx.stroke();
    ctx.fillStyle = '#FFC93C';
    for (let k = 0; k < 5; k += 1) {
        ctx.beginPath();
        ctx.arc(r * (0.42 + (k % 3) * 0.08), -r * (0.38 + k * 0.05), r * 0.045, 0, TAU);
        ctx.fill();
    }
    ctx.restore();
}

function drawLeaf(ctx, x, y, r, turn, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(turn);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(r * 0.7, -r * 0.5, r * 2, 0);
    ctx.quadraticCurveTo(r * 0.7, r * 0.5, 0, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = r * 0.04;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * 1.8, 0);
    ctx.stroke();
    ctx.restore();
}

function drawTurtle(ctx, x, y, s, frame) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#3F8F6B';
    const flap = Math.sin(frame * 0.035) * 0.45;
    for (const [fx, fy, long, turn] of [[9, -8, 19, -2.2 + flap], [9, 8, 19, 2.2 - flap], [-14, -7, 10, -2.7 - flap * 0.5], [-14, 7, 10, 2.7 + flap * 0.5]]) {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(turn);
        ctx.beginPath();
        ctx.ellipse(long / 2, 0, long / 2, 4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
    }
    ctx.beginPath();
    ctx.ellipse(23, 0, 7, 5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#7A5C34';
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 14, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#C9A566';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 6.5, 0, 0, TAU);
    for (let k = 0; k < 6; k += 1) {
        const a = (k / 6) * TAU + 0.4;
        ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 6.5);
        ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 13);
    }
    ctx.stroke();
    ctx.restore();
}

function drawSurfer(ctx, x, y, s, tilt) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.rotate(tilt);
    ctx.fillStyle = '#FFD24A';
    ctx.beginPath();
    ctx.ellipse(0, 0, 27, 3.6, -0.06, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#FF6B5E';
    ctx.fillRect(-10, -2, 20, 2);
    ctx.strokeStyle = '#8A5638';
    ctx.fillStyle = '#8A5638';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-10, -3);
    ctx.lineTo(-7, -12);
    ctx.lineTo(-1, -18);
    ctx.lineTo(7, -11);
    ctx.lineTo(11, -3);
    ctx.moveTo(-1, -18);
    ctx.lineTo(3, -31);
    ctx.stroke();
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(-14, -27);
    ctx.lineTo(2, -29);
    ctx.lineTo(18, -33);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5, -37, 4.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#E2455F';
    ctx.beginPath();
    ctx.ellipse(0, -17, 6, 4.4, 0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
}

export default {
    create({ width, height }) {
        const random = rng(808);
        const phone = width < 700;
        const small = Math.min(width, height);
        const sea = height * 0.58;
        const shore = height * 0.85;
        const ridge = makeRidge(random, width * (phone ? -0.35 : -0.12), width * (phone ? 0.85 : 0.56), sea + 2, height * 0.27);
        const nearRidge = makeRidge(random, width * -0.25, width * (phone ? 0.5 : 0.3), sea + 2, height * 0.16);
        const clouds = Array.from({ length: phone ? 4 : 7 }, () => ({ x: random() * width, y: height * (0.09 + random() * 0.25), s: small * (0.08 + random() * 0.09), speed: 0.06 + random() * 0.1 }));
        const waves = Array.from({ length: 7 }, (_, i) => ({ u: i / 6, phase: random() * TAU, speed: 0.008 + random() * 0.006 }));
        const glints = Array.from({ length: Math.round(clamp(width / 14, 30, 110)) }, () => ({ x: random() * width, u: random(), phase: random() * TAU }));
        const palms = phone
            ? [{ x: width * 0.98, base: height * 0.95, h: height * 0.44, lean: -0.24, phase: 0 }]
            : [{ x: width * 0.9, base: height * 0.96, h: height * 0.6, lean: -0.2, phase: 0 }, { x: width * 0.95, base: height * 0.98, h: height * 0.45, lean: 0.06, phase: 2 }];
        const r = small * 0.06;
        const flowers = [[0.03, 0.99, 1.25, 0], [0.085, 1.0, 0.95, 1], [0.01, 0.9, 0.85, 2], [0.14, 1.01, 0.7, 3]]
            .map(([u, v, k, c]) => ({ x: phone ? width * u * 2.6 : width * u, y: height * v, r: r * k, colors: FLOWERS[c], turn: random() * TAU, phase: random() * TAU }));
        const petals = Array.from({ length: 16 }, () => ({
            x: random() * width,
            y: random() * height,
            s: 4 + random() * 4,
            speed: 0.25 + random() * 0.4,
            phase: random() * TAU,
            color: FLOWERS[Math.floor(random() * 3)][0],
        }));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#4FB4EC'], [0.35, '#9ADCF5'], [0.58, '#FDEFD2']]);
                glow(ctx, width * 0.76, height * 0.17, small * 0.5, '255, 250, 210', 0.75);
                ctx.fillStyle = '#FFF6CF';
                ctx.beginPath();
                ctx.arc(width * 0.76, height * 0.17, small * 0.06, 0, TAU);
                ctx.fill();

                const arc = Math.min(width * 0.42, height * 0.5);
                ctx.lineWidth = arc * 0.028;
                RAINBOW.forEach((color, i) => {
                    ctx.strokeStyle = `rgba(${color}, ${0.42 + 0.06 * Math.sin(frame * 0.01)})`;
                    ctx.beginPath();
                    ctx.arc(width * (phone ? 0.5 : 0.42), sea, arc - i * arc * 0.027, Math.PI, TAU);
                    ctx.stroke();
                });
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                for (const { x, y, s, speed } of clouds) drawCloud(ctx, wrap(x + frame * speed, width, s * 1.2), y, s);

                // the crater headland, then the ridges
                const hx = width * (phone ? 0.86 : 0.72);
                const hw = small * 0.4;
                ctx.fillStyle = '#A9A07A';
                ctx.beginPath();
                ctx.moveTo(hx - hw, sea + 2);
                ctx.quadraticCurveTo(hx - hw * 0.5, sea - hw * 0.12, hx - hw * 0.3, sea - hw * 0.36);
                ctx.quadraticCurveTo(hx - hw * 0.05, sea - hw * 0.24, hx + hw * 0.22, sea - hw * 0.27);
                ctx.quadraticCurveTo(hx + hw * 0.5, sea - hw * 0.1, hx + hw, sea + 2);
                ctx.fill();
                ctx.fillStyle = 'rgba(96, 128, 86, 0.6)';
                ctx.beginPath();
                ctx.moveTo(hx - hw, sea + 2);
                ctx.quadraticCurveTo(hx, sea - hw * 0.2, hx + hw, sea + 2);
                ctx.fill();
                drawRidge(ctx, ridge, '#5DAE7C', '#3F8E68');
                drawRidge(ctx, nearRidge, '#3C9462', '#277650');

                const ocean = ctx.createLinearGradient(0, sea, 0, shore);
                ocean.addColorStop(0, '#1686A8');
                ocean.addColorStop(0.45, '#22B2BE');
                ocean.addColorStop(1, '#9BEBDD');
                ctx.fillStyle = ocean;
                ctx.fillRect(0, sea, width, height - sea);
                for (const { x, u, phase } of glints) {
                    ctx.fillStyle = `rgba(255, 255, 255, ${0.15 + 0.35 * Math.max(0, Math.sin(frame * 0.03 + phase))})`;
                    ctx.fillRect(x, lerp(sea + 4, shore - 20, u), 6 + u * 16, 1.4);
                }
                drawTurtle(ctx, wrap(width * 0.18 + frame * 0.3, width, 60), height * 0.755 + Math.sin(frame * 0.012) * 8, clamp(small / 800, 0.6, 1.2), frame);

                // the sand, and waves that slide up and back
                ctx.fillStyle = '#F6DFB0';
                ctx.beginPath();
                ctx.moveTo(0, height);
                for (let x = 0; x <= width + 30; x += 30) ctx.lineTo(x, shore + Math.sin(x * 0.004 + 1) * height * 0.022);
                ctx.lineTo(width + 30, height);
                ctx.fill();
                for (const { u, phase, speed } of waves) {
                    const y = lerp(sea + height * 0.05, shore + height * 0.012, u) + Math.sin(frame * speed + phase) * height * 0.012;
                    const amp = 2 + u * 7;
                    const line = (x) => y + Math.sin(x * 0.012 + phase + frame * 0.01) * amp + Math.sin(x * 0.004 + 1) * height * 0.022 * u;
                    ctx.strokeStyle = `rgba(255, 255, 255, ${0.3 + u * 0.55})`;
                    ctx.lineWidth = 1.5 + u * 5;
                    ctx.beginPath();
                    for (let x = -20; x <= width + 20; x += 20) ctx.lineTo(x, line(x));
                    ctx.stroke();
                }

                // the big wave and its surfer
                const wx = wrap(width * 0.72 - frame * 0.34, width, small * 0.35);
                const wy = height * 0.71;
                const ws = small * 0.26;
                const face = ctx.createLinearGradient(0, wy - ws * 0.42, 0, wy);
                face.addColorStop(0, '#7FE3DA');
                face.addColorStop(1, '#1BA2B4');
                ctx.fillStyle = face;
                ctx.beginPath();
                ctx.moveTo(wx - ws * 1.1, wy);
                ctx.quadraticCurveTo(wx - ws * 0.4, wy - ws * 0.02, wx - ws * 0.12, wy - ws * 0.4);
                ctx.quadraticCurveTo(wx + ws * 0.5, wy - ws * 0.34, wx + ws * 1.7, wy);
                ctx.fill();
                // foam: thick at the breaking crest, thinning along the shoulder, and a little under the board
                ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
                ctx.beginPath();
                for (let k = 0; k < 26; k += 1) {
                    const u = k / 25;
                    const v = 1 - u;
                    const fx = v * v * (wx - ws * 0.14) + 2 * u * v * (wx + ws * 0.5) + u * u * (wx + ws * 1.6);
                    const fy = v * v * (wy - ws * 0.38) + 2 * u * v * (wy - ws * 0.33) + u * u * wy;
                    const fr = ws * (0.075 * v + 0.012) * (0.85 + 0.25 * Math.sin(frame * 0.05 + k * 1.9));
                    ctx.moveTo(fx + fr, fy);
                    ctx.arc(fx, fy + fr * 0.3, fr, 0, TAU);
                }
                for (let k = 0; k < 12; k += 1) {
                    const fr = ws * (0.012 + 0.012 * (0.5 + 0.5 * Math.sin(frame * 0.06 + k * 2.3)));
                    const fx = wx + ws * (-0.2 + k * 0.1);
                    ctx.moveTo(fx + fr, wy);
                    ctx.arc(fx, wy - ws * 0.01, fr, 0, TAU);
                }
                ctx.fill();
                ctx.save();
                ctx.translate(wx - ws * 0.33, wy - ws * 0.09 + Math.sin(frame * 0.04) * 2);
                ctx.scale(-1, 1);
                drawSurfer(ctx, 0, 0, clamp(small / 760, 0.6, 1.25), -0.22 + 0.05 * Math.sin(frame * 0.03));
                ctx.restore();

                for (const palm of palms) drawPalm(ctx, palm, frame);
                for (const { x, y, r: size, phase } of flowers) {
                    for (const [turn, color] of [[-0.5, '#2A8655'], [-1.7, '#37A067'], [-2.6, '#237047']]) drawLeaf(ctx, x, y, size, turn + 0.04 * Math.sin(frame * 0.015 + phase), color);
                }
                for (const { x, y, r: size, colors, turn, phase } of flowers) drawHibiscus(ctx, x, y - size * 0.5, size, colors, turn + 0.05 * Math.sin(frame * 0.014 + phase));
                for (const { x, y, s, speed, phase, color } of petals) {
                    ctx.save();
                    ctx.translate(wrap(x + frame * speed * 0.8, width, 20), wrap(y + frame * speed, height, 20));
                    ctx.rotate(frame * 0.012 + phase);
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    ctx.ellipse(0, 0, s, s * 0.5 * (0.4 + 0.6 * Math.abs(Math.cos(frame * 0.018 + phase))), 0, 0, TAU);
                    ctx.fill();
                    ctx.restore();
                }
            },
        };
    },
};
