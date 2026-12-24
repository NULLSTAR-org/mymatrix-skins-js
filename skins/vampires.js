/**
 * The vampires skin: a gothic night drawn from scratch. A castle of thin spires stands on a crag in front of a huge
 * blood moon, its windows burning red. The count waits on the terrace, his cape stirring and his eyes glowing;
 * bats stream out of the towers, fog crawls between the graves, candles flicker beside a bush of dark roses, and
 * far lightning lights the clouds from behind now and then.
 */

import { rng, TAU, lerp, clamp, glow, skyGradient, makeStars, drawStars, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 161,
    label: 'vampires',
    wallpaper: 'the castle at midnight',
    font: 'serif',
    palette: { bg: '#0C0408', bg2: '#3B0A18', surface: '#16070C', text: '#F7EAE4', accent: '#FF5266', accent2: '#DDB56E' },
};

const INK = '#0B0509';

function drawBat(ctx, x, y, s, flap) {
    const lift = Math.sin(flap) * s * 0.42;
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.12);
    for (const side of [1, -1]) {
        const tip = [x + side * s, y - lift];
        if (side > 0) {
            ctx.quadraticCurveTo(x + s * 0.42, y - s * 0.34 - lift, ...tip);
            ctx.quadraticCurveTo(x + s * 0.76, y + s * 0.02 - lift * 0.5, x + s * 0.62, y + s * 0.2 - lift * 0.4);
            ctx.quadraticCurveTo(x + s * 0.44, y + s * 0.02, x + s * 0.3, y + s * 0.2);
            ctx.quadraticCurveTo(x + s * 0.18, y + s * 0.08, x, y + s * 0.3);
        } else {
            ctx.quadraticCurveTo(x - s * 0.18, y + s * 0.08, x - s * 0.3, y + s * 0.2);
            ctx.quadraticCurveTo(x - s * 0.44, y + s * 0.02, x - s * 0.62, y + s * 0.2 - lift * 0.4);
            ctx.quadraticCurveTo(x - s * 0.76, y + s * 0.02 - lift * 0.5, ...tip);
            ctx.quadraticCurveTo(x - s * 0.42, y - s * 0.34 - lift, x - s * 0.08, y - s * 0.12);
        }
    }
    // the ears
    ctx.lineTo(x - s * 0.1, y - s * 0.3);
    ctx.lineTo(x, y - s * 0.17);
    ctx.lineTo(x + s * 0.1, y - s * 0.3);
    ctx.fill();
}

// A pointed window, lit from inside.
function drawWindow(ctx, x, y, w, h, light) {
    ctx.fillStyle = `rgba(255, 74, 60, ${light})`;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y + h);
    ctx.lineTo(x - w / 2, y + h * 0.4);
    ctx.quadraticCurveTo(x - w / 2, y + h * 0.12, x, y);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.12, x + w / 2, y + h * 0.4);
    ctx.lineTo(x + w / 2, y + h);
    ctx.fill();
    ctx.fillStyle = `rgba(255, 196, 110, ${light * 0.85})`;
    ctx.fillRect(x - w * 0.22, y + h * 0.42, w * 0.44, h * 0.58);
    ctx.fillStyle = INK;
    ctx.fillRect(x - w * 0.05, y, w * 0.1, h);
    ctx.fillRect(x - w / 2, y + h * 0.58, w, h * 0.05);
}

// The castle's towers: [x, half width, height, roof height], in parts of its size.
const TOWERS = [
    [-0.44, 0.05, 0.36, 0.2], [-0.29, 0.07, 0.52, 0.26], [-0.12, 0.05, 0.62, 0.24], [0.03, 0.095, 0.7, 0.36],
    [0.18, 0.045, 0.56, 0.22], [0.31, 0.07, 0.44, 0.24], [0.45, 0.045, 0.3, 0.17],
];

function drawCastle(ctx, x, base, size, frame) {
    const stone = ctx.createLinearGradient(x - size * 0.5, 0, x + size * 0.5, 0);
    stone.addColorStop(0, '#241019');
    stone.addColorStop(0.55, '#150911');
    stone.addColorStop(1, '#0C060B');
    ctx.fillStyle = stone;
    // the crag it stands on
    ctx.beginPath();
    ctx.moveTo(x - size * 1.05, base + size * 0.34);
    for (const [dx, dy] of [[-0.86, 0.2], [-0.72, 0.17], [-0.6, 0.03], [-0.5, -0.02], [0.52, -0.02], [0.6, 0.06], [0.7, 0.1], [0.8, 0.24], [0.98, 0.34]]) ctx.lineTo(x + dx * size, base + dy * size);
    ctx.lineTo(x + size * 1.15, base + size);
    ctx.lineTo(x - size * 1.2, base + size);
    ctx.fill();
    // the walls between the towers, with battlements
    ctx.fillRect(x - size * 0.46, base - size * 0.24, size * 0.92, size * 0.26);
    for (let k = 0; k < 23; k += 1) ctx.fillRect(x - size * 0.46 + k * size * 0.041, base - size * 0.265, size * 0.022, size * 0.03);
    for (const [u, half, h, roof] of TOWERS) {
        const tx = x + u * size;
        const w = half * size;
        const eaves = base - h * size;
        ctx.fillRect(tx - w, eaves, w * 2, h * size + 2);
        ctx.fillRect(tx - w * 1.18, eaves - size * 0.004, w * 2.36, size * 0.028);
        ctx.beginPath();
        ctx.moveTo(tx - w * 1.28, eaves);
        ctx.quadraticCurveTo(tx - w * 0.28, eaves - roof * size * 0.36, tx, eaves - roof * size);
        ctx.quadraticCurveTo(tx + w * 0.28, eaves - roof * size * 0.36, tx + w * 1.28, eaves);
        ctx.fill();
        ctx.fillRect(tx - 0.8, eaves - roof * size - size * 0.045, 1.6, size * 0.05);
    }
    TOWERS.forEach(([u, half, h], i) => {
        const light = 0.72 + 0.16 * Math.sin(frame * 0.03 + i * 2.1) + 0.08 * Math.sin(frame * 0.11 + i);
        const tx = x + u * size;
        const w = half * size * 0.62;
        glow(ctx, tx, base - h * size + w * 2.2, w * 4, '255, 60, 50', 0.32 * light);
        drawWindow(ctx, tx, base - h * size + w, w, w * 2.3, light);
        if (h > 0.5) drawWindow(ctx, tx, base - h * size + w * 5.2, w * 0.8, w * 1.8, light * 0.8);
    });
    // the great door
    const d = size * 0.075;
    glow(ctx, x + size * 0.03, base - d * 0.7, d * 3, '255, 90, 50', 0.4);
    drawWindow(ctx, x + size * 0.03, base - d * 1.9, d * 1.1, d * 1.95, 0.92);
}

// The count, about 200 units tall, standing at (0, 0).
function drawCount(ctx, x, y, s, frame) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const wind = (k) => Math.sin(frame * 0.028 + k) * 7;
    // the cape, dark outside and red within, blown to one side
    const lining = ctx.createLinearGradient(-60, 0, 100, 0);
    lining.addColorStop(0, '#5E0A18');
    lining.addColorStop(0.6, '#B3152B');
    lining.addColorStop(1, '#6A0C1B');
    ctx.fillStyle = lining;
    ctx.beginPath();
    ctx.moveTo(-14, -158);
    ctx.quadraticCurveTo(-46, -110, -52 + wind(0), 0);
    ctx.lineTo(74 + wind(1), -4);
    ctx.quadraticCurveTo(104 + wind(2), -36, 96 + wind(1.4), -52);
    ctx.quadraticCurveTo(50, -92, 14, -158);
    ctx.fill();
    ctx.fillStyle = '#12080F';
    ctx.beginPath();
    ctx.moveTo(-16, -160);
    ctx.quadraticCurveTo(-52, -112, -60 + wind(0), 0);
    ctx.lineTo(-26 + wind(0.5) * 0.5, 0);
    ctx.quadraticCurveTo(-26, -90, -10, -148);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(14, -160);
    ctx.quadraticCurveTo(54, -96, 104 + wind(1.4), -56);
    ctx.quadraticCurveTo(82 + wind(1), -48, 72 + wind(1), -34);
    ctx.quadraticCurveTo(34, -86, 10, -146);
    ctx.fill();
    // the body: a long coat, a red waistcoat, a white shirt front
    ctx.fillStyle = '#0D070D';
    ctx.beginPath();
    ctx.moveTo(-17, -148);
    ctx.lineTo(17, -148);
    ctx.lineTo(16, -86);
    ctx.lineTo(20, 0);
    ctx.lineTo(3, 0);
    ctx.lineTo(0, -66);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-16, -86);
    ctx.fill();
    ctx.fillStyle = '#8E1226';
    ctx.beginPath();
    ctx.moveTo(-9, -146);
    ctx.lineTo(9, -146);
    ctx.lineTo(6, -94);
    ctx.lineTo(0, -88);
    ctx.lineTo(-6, -94);
    ctx.fill();
    ctx.fillStyle = '#F3E9E6';
    ctx.beginPath();
    ctx.moveTo(-7, -148);
    ctx.lineTo(7, -148);
    ctx.lineTo(0, -122);
    ctx.fill();
    ctx.fillStyle = '#DDB56E';
    ctx.beginPath();
    ctx.arc(0, -138, 3, 0, TAU);
    ctx.fill();
    // the tall collar
    ctx.fillStyle = '#A51429';
    ctx.beginPath();
    ctx.moveTo(-10, -146);
    ctx.lineTo(-29, -183);
    ctx.lineTo(-12, -166);
    ctx.lineTo(12, -166);
    ctx.lineTo(29, -183);
    ctx.lineTo(10, -146);
    ctx.fill();
    // the face, pale and sharp
    ctx.fillStyle = '#E9DCDD';
    ctx.beginPath();
    ctx.moveTo(-11, -180);
    ctx.lineTo(-10, -164);
    ctx.lineTo(0, -151);
    ctx.lineTo(10, -164);
    ctx.lineTo(11, -180);
    ctx.fill();
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 10, -174);
        ctx.lineTo(side * 16, -181);
        ctx.lineTo(side * 10, -167);
        ctx.fill();
    }
    ctx.fillStyle = '#0D070D';
    ctx.beginPath();
    ctx.moveTo(-12, -172);
    ctx.quadraticCurveTo(-15, -194, 0, -194);
    ctx.quadraticCurveTo(15, -194, 12, -172);
    ctx.lineTo(8, -182);
    ctx.lineTo(0, -175);
    ctx.lineTo(-8, -182);
    ctx.fill();
    const stare = 0.75 + 0.25 * Math.sin(frame * 0.04);
    for (const side of [-1, 1]) {
        glow(ctx, side * 4.6, -170, 7, '255, 40, 40', 0.4 * stare);
        ctx.fillStyle = '#FF3B3B';
        ctx.beginPath();
        ctx.ellipse(side * 4.6, -170, 2.4, 1.3, side * 0.35, 0, TAU);
        ctx.fill();
    }
    ctx.strokeStyle = '#6A1020';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4.5, -160.5);
    ctx.quadraticCurveTo(0, -158.6, 4.5, -160.5);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 3.6, -160.4);
        ctx.lineTo(side * 2.7, -156.2);
        ctx.lineTo(side * 1.8, -159.8);
        ctx.fill();
    }
    ctx.restore();
}

function drawGrave(ctx, { x, y, s, kind, lean }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(lean);
    ctx.fillStyle = '#2A141E';
    if (kind) {
        ctx.fillRect(-s * 0.09, -s, s * 0.18, s * 1.1);
        ctx.fillRect(-s * 0.32, -s * 0.76, s * 0.64, s * 0.17);
    } else {
        ctx.fillRect(-s * 0.3, -s * 0.62, s * 0.6, s * 0.75);
        ctx.beginPath();
        ctx.arc(0, -s * 0.62, s * 0.3, Math.PI, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 130, 120, 0.16)';
        ctx.fillRect(-s * 0.3, -s * 0.62, s * 0.05, s * 0.7);
        ctx.fillRect(-s * 0.13, -s * 0.56, s * 0.26, s * 0.04);
        ctx.fillRect(-s * 0.13, -s * 0.45, s * 0.26, s * 0.04);
    }
    ctx.restore();
}

function drawRose(ctx, x, y, r) {
    ctx.fillStyle = '#7D0E20';
    for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * TAU;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.46, r * 0.62, 0, TAU);
        ctx.fill();
    }
    ctx.fillStyle = '#C81D38';
    ctx.beginPath();
    ctx.arc(x, y - r * 0.08, r * 0.68, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6A0A1A';
    ctx.lineWidth = r * 0.14;
    ctx.beginPath();
    ctx.arc(x, y - r * 0.08, r * 0.42, 0.4, 4.4);
    ctx.moveTo(x + r * 0.16, y - r * 0.06);
    ctx.arc(x, y - r * 0.08, r * 0.17, 0, 4);
    ctx.stroke();
}

function drawCandle(ctx, { x, y, h, phase }, frame) {
    const w = h * 0.2;
    ctx.fillStyle = '#E9D6C4';
    ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillRect(x - w * 0.5, y - h * 0.9, w * 0.3, h * 0.4);
    ctx.fillStyle = 'rgba(80, 10, 20, 0.35)';
    ctx.fillRect(x + w * 0.16, y - h, w * 0.34, h);
    const flick = Math.sin(frame * 0.13 + phase) * 0.5 + Math.sin(frame * 0.07 + phase * 2) * 0.5;
    glow(ctx, x, y - h - w, w * 7, '255, 150, 70', 0.42 + 0.05 * flick);
    ctx.fillStyle = '#FFD68A';
    ctx.beginPath();
    ctx.moveTo(x - w * 0.3, y - h - w * 0.2);
    ctx.quadraticCurveTo(x - w * 0.42, y - h - w * 0.9, x + flick * w * 0.3, y - h - w * (1.9 + flick * 0.15));
    ctx.quadraticCurveTo(x + w * 0.42, y - h - w * 0.9, x + w * 0.3, y - h - w * 0.2);
    ctx.fill();
}

export default {
    create({ width, height }) {
        const random = rng(1897);
        const phone = width < 700;
        const small = Math.min(width, height);
        const stars = makeStars(random, width, height, { count: 80, share: 0.5, maxSize: 1.1 });
        const size = Math.min(height * 0.58, width * (phone ? 0.86 : 0.5));
        const castle = { x: width * (phone ? 0.56 : 0.66), y: height * (phone ? 0.68 : 0.72) };
        const moon = { x: castle.x - size * 0.08, y: castle.y - size * 0.66, r: size * 0.46 };
        const spots = Array.from({ length: 9 }, () => {
            const a = random() * TAU;
            const d = Math.sqrt(random()) * 0.78;
            return [Math.cos(a) * d, Math.sin(a) * d, 0.05 + random() * 0.12];
        });
        const clouds = Array.from({ length: 10 }, () => ({ x: random() * width, y: height * (0.08 + random() * 0.4), w: width * (0.12 + random() * 0.18) + 60, speed: 0.08 + random() * 0.14 }));
        const bats = Array.from({ length: phone ? 16 : 30 }, () => ({
            start: random(),
            speed: 0.0011 + random() * 0.0009,
            bend: random(),
            s: small * (0.012 + random() * 0.026),
            phase: random() * TAU,
        }));
        const ground = height * 0.88;
        const graves = Array.from({ length: phone ? 5 : 11 }, (_, i) => ({
            x: width * ((phone ? 0.4 : 0.3) + ((i + random() * 0.6) / (phone ? 5 : 11)) * 0.68),
            y: ground + random() * height * 0.045,
            s: small * (0.05 + random() * 0.035),
            kind: random() < 0.4,
            lean: (random() - 0.5) * 0.22,
        }));
        const fog = Array.from({ length: 12 }, (_, i) => ({
            x: random() * width,
            y: lerp(height * 0.76, height * 0.99, i / 11),
            w: width * (0.2 + random() * 0.25) + 90,
            speed: (i % 2 ? 1 : -1) * (0.12 + random() * 0.2),
            phase: random() * TAU,
        }));
        const man = { x: width * (phone ? 0.2 : 0.15), y: height * 0.9, s: (height * (phone ? 0.26 : 0.4)) / 200 };
        const corner = phone ? width * 0.8 : width * 0.9;
        const roses = Array.from({ length: 13 }, () => ({ x: corner + (random() - 0.5) * small * 0.32, y: height * (0.93 + random() * 0.07), r: small * (0.014 + random() * 0.012) }));
        const candles = [-0.27, -0.22, -0.18].map((u, i) => ({ x: corner + u * small, y: height * 0.975, h: small * (0.075 - i * 0.017), phase: i * 2 }));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#0B0308'], [0.4, '#2A0813'], [0.75, '#5E1020']]);
                drawStars(ctx, stars, frame, '255, 220, 215', 0.55);

                glow(ctx, moon.x, moon.y, moon.r * 2.5, '255, 60, 50', 0.42 + 0.04 * Math.sin(frame * 0.015));
                const face = ctx.createRadialGradient(moon.x - moon.r * 0.3, moon.y - moon.r * 0.3, moon.r * 0.1, moon.x, moon.y, moon.r);
                face.addColorStop(0, '#FF9A78');
                face.addColorStop(0.55, '#DE3B36');
                face.addColorStop(1, '#8E1424');
                ctx.fillStyle = face;
                ctx.beginPath();
                ctx.arc(moon.x, moon.y, moon.r, 0, TAU);
                ctx.fill();
                ctx.fillStyle = 'rgba(110, 12, 28, 0.32)';
                for (const [dx, dy, r] of spots) {
                    ctx.beginPath();
                    ctx.ellipse(moon.x + dx * moon.r, moon.y + dy * moon.r, r * moon.r, r * moon.r * 0.8, dx, 0, TAU);
                    ctx.fill();
                }

                // far lightning, a slow swell of light behind the clouds
                const storm = frame % 900;
                const light = storm < 70 ? Math.sin((storm / 70) * Math.PI) * 0.4 : 0;
                if (light) glow(ctx, width * 0.18, height * 0.24, small * 0.7, '255, 170, 190', light);
                for (const { x, y, w, speed } of clouds) {
                    const cx = wrap(x + frame * speed, width, w);
                    ctx.fillStyle = 'rgba(24, 6, 14, 0.42)';
                    ctx.beginPath();
                    ctx.ellipse(cx, y, w, w * 0.055, 0, 0, TAU);
                    ctx.ellipse(cx + w * 0.2, y - w * 0.04, w * 0.55, w * 0.06, 0, 0, TAU);
                    ctx.fill();
                }

                drawCastle(ctx, castle.x, castle.y, size, frame);

                // bats: out of the towers, across the moon and past us
                ctx.fillStyle = INK;
                for (const { start, speed, bend, s, phase } of bats) {
                    const t = (start + frame * speed) % 1;
                    const x = lerp(castle.x, width * (bend - 0.35) * 1.5, t ** 1.2) + Math.sin(t * 9 + phase) * small * 0.07;
                    const y = lerp(castle.y - size * 0.72, height * (0.05 + bend * 0.45), t) - Math.sin(t * Math.PI) * height * 0.12 + Math.sin(frame * 0.05 + phase) * 6;
                    drawBat(ctx, x, y, s * (0.35 + t * 1.5), frame * 0.26 + phase);
                }

                // the graveyard
                ctx.fillStyle = '#160A11';
                ctx.beginPath();
                ctx.moveTo(0, height);
                for (let x = 0; x <= width + 40; x += 40) ctx.lineTo(x, ground + Math.sin(x * 0.006 + 2) * height * 0.014);
                ctx.lineTo(width + 40, height);
                ctx.fill();
                for (const grave of graves) drawGrave(ctx, grave);
                for (const { x, y, w, speed, phase } of fog) {
                    const fx = wrap(x + frame * speed, width, w);
                    ctx.fillStyle = `rgba(214, 150, 160, ${0.055 + 0.02 * Math.sin(frame * 0.012 + phase)})`;
                    ctx.beginPath();
                    ctx.ellipse(fx, y, w, height * 0.026, 0, 0, TAU);
                    ctx.ellipse(fx + w * 0.25, y - height * 0.012, w * 0.6, height * 0.022, 0, 0, TAU);
                    ctx.fill();
                }

                // the terrace and the count
                ctx.fillStyle = '#1D0D15';
                ctx.fillRect(man.x - man.s * 150, man.y, man.s * 300, height - man.y);
                ctx.fillStyle = '#3A1A26';
                ctx.fillRect(man.x - man.s * 158, man.y - man.s * 3, man.s * 316, man.s * 10);
                drawCount(ctx, man.x, man.y, man.s, frame);

                // the roses and the candles
                ctx.fillStyle = '#12201A';
                for (const { x, y, r } of roses) {
                    ctx.beginPath();
                    ctx.ellipse(x + r, y + r, r * 2, r * 1.1, 0.5, 0, TAU);
                    ctx.ellipse(x - r, y + r * 0.8, r * 1.9, r, -0.6, 0, TAU);
                    ctx.fill();
                }
                for (const { x, y, r } of roses) drawRose(ctx, x, y, r);
                for (const candle of candles) drawCandle(ctx, candle, frame);
                // a drop of something red on its way down the moonlight
                const drop = clamp((frame % 420) / 90, 0, 1);
                if (drop < 1) {
                    ctx.fillStyle = `rgba(200, 24, 48, ${1 - drop * 0.4})`;
                    ctx.beginPath();
                    ctx.ellipse(man.x + 3 * man.s, man.y - (155 - drop * drop * 150) * man.s, 1.5 * man.s, 2.6 * man.s, 0, 0, TAU);
                    ctx.fill();
                }
            },
        };
    },
};
