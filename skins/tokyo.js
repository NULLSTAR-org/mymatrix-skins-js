/**
 * Tokyo skin: a rainy night in Tokyo under a big pale moon, with Mt Fuji's snowy cone far behind the city.
 * A hazy skyline glows pink at the horizon; Tokyo Tower stands on the left in red-and-white lattice with
 * blinking lights; nearer buildings carry vertical neon signboards (ラーメン, カラオケ, 居酒屋…) that hum and
 * now and then flicker; red paper lanterns sway on wires; a shinkansen streaks along the elevated track every
 * half a minute or so; light rain falls on a wet street that mirrors the neon; and sakura petals drift down
 * across the whole screen. A plane blinks across the sky now and then.
 */

import { rng, TAU, clamp, skyGradient, makeStars, drawStars, glow, wrap } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 40,
    label: 'tokyo',
    wallpaper: 'tokyo nights',
    font: 'mono',
    palette: { bg: '#07071C', bg2: '#1B1846', surface: '#0D0B26', text: '#F2EEFA', accent: '#FF4FA3', accent2: '#3FE6FF' },
};

const PINK = '255, 79, 163';
const CYAN = '63, 230, 255';
const VERMILION = '255, 75, 43';
const MOON = '246, 240, 228';
const NEONS = [PINK, CYAN, '255, 214, 74', VERMILION, '120, 255, 160', '190, 120, 255'];
const WORDS = ['ラーメン', 'カラオケ', '東京', '夜', '居酒屋', '寿司', '喫茶', '焼鳥', 'ホテル', '営業中', '本屋', 'ゲーム', '酒', '薬'];
const SIGN_FONT = '"Zen Maru Gothic", "Hiragino Sans", "Noto Sans JP", "Yu Gothic", sans-serif';
const FAR_INK = '#1d1745';
const NEAR_INK = '#0b0920';
const FAR_LIGHTS = ['rgba(255, 220, 170, 0.45)', 'rgba(190, 220, 255, 0.35)', 'rgba(255, 170, 210, 0.3)'];
const NEAR_LIGHTS = ['rgba(255, 214, 150, 0.7)', 'rgba(255, 214, 150, 0.5)', 'rgba(170, 225, 255, 0.55)', 'rgba(255, 150, 200, 0.55)'];

/** Mt Fuji: a wide cone with concave slopes, a flat crater top and a jagged snow cap. */
function makeFuji(random, width, height) {
    const cx = width * 0.6;
    const peak = height * (width < 700 ? 0.56 : 0.5);
    const base = height * 0.88;
    const half = Math.max(width * 0.42, 260);
    const top = half * 0.05;
    const side = [];
    for (let i = 0; i <= 24; i += 1) {
        const u = i / 24;
        side.push([top + (half - top) * u, peak + (base - peak) * (1 - (1 - u) ** 1.9)]);
    }
    // The snow line: a ragged edge about a third of the way down, with streaks running into the gullies.
    const snow = [];
    const snowN = 22;
    for (let i = 0; i <= snowN; i += 1) {
        const u = i / snowN;
        const depth = 0.26 + 0.08 * random() + (i % 2 ? 0.07 * random() : 0);
        snow.push([u * 2 - 1, depth]);
    }
    return { cx, peak, base, half, top, side, snow };
}

function fujiX(fuji, sideU) {
    // Half width at depth `sideU` (0 at the top, 1 at the base) on the slope curve.
    const u = 1 - (1 - sideU) ** (1 / 1.9);
    return fuji.top + (fuji.half - fuji.top) * u;
}

function drawFuji(ctx, fuji, height) {
    const { cx, peak, base, side } = fuji;
    const g = ctx.createLinearGradient(0, peak, 0, base);
    g.addColorStop(0, '#3b3f7a');
    g.addColorStop(1, '#2a1f55');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - side[side.length - 1][0], height);
    for (let i = side.length - 1; i >= 0; i -= 1) ctx.lineTo(cx - side[i][0], side[i][1]);
    ctx.lineTo(cx, peak + 2);
    for (const [dx, y] of side) ctx.lineTo(cx + dx, y);
    ctx.lineTo(cx + side[side.length - 1][0], height);
    ctx.fill();
    // Snow cap, moonlit
    ctx.fillStyle = 'rgba(226, 232, 248, 0.82)';
    ctx.beginPath();
    ctx.moveTo(cx - fuji.top, peak);
    ctx.lineTo(cx + fuji.top, peak);
    for (let i = fuji.snow.length - 1; i >= 0; i -= 1) {
        const [s, d] = fuji.snow[i];
        const y = peak + (base - peak) * d;
        ctx.lineTo(cx + s * fujiX(fuji, d), y);
    }
    ctx.closePath();
    ctx.fill();
    // A soft shadow down the right flank
    ctx.fillStyle = 'rgba(40, 40, 90, 0.35)';
    ctx.beginPath();
    ctx.moveTo(cx, peak);
    ctx.lineTo(cx + fuji.top, peak);
    ctx.lineTo(cx + fujiX(fuji, 0.4), peak + (base - peak) * 0.4);
    ctx.lineTo(cx + fujiX(fuji, 0.4) * 0.35, peak + (base - peak) * 0.4);
    ctx.closePath();
    ctx.fill();
}

/** A row of buildings: x, width, height, window grid and lit windows (pre-sorted by color). */
function makeBuildings(random, width, ground, { minW, maxW, heightAt, windowSize, litShare, colors }) {
    const buildings = [];
    const lit = colors.map(() => []);
    let x = -random() * maxW;
    while (x < width) {
        const w = minW + random() * (maxW - minW);
        const h = heightAt(x + w / 2, random);
        const b = { x, w, h, top: ground - h, roof: random() < 0.3 ? Math.floor(random() * 3) : -1, beacon: random() < 0.25, phase: random() * TAU };
        // Windows on a grid inside the facade.
        const gap = windowSize * 1.9;
        const cols = Math.max(1, Math.floor((w - gap * 0.6) / gap));
        const rows = Math.floor((h - gap) / (gap * 1.15));
        const offX = (w - cols * gap) / 2 + gap * 0.25;
        for (let r = 0; r < rows; r += 1) {
            for (let c = 0; c < cols; c += 1) {
                if (random() > litShare) continue;
                lit[Math.floor(random() * colors.length)].push(x + offX + c * gap, b.top + gap * 0.7 + r * gap * 1.15);
            }
        }
        buildings.push(b);
        x += w + random() * maxW * 0.12;
    }
    return { buildings, lit, ground };
}

function drawBuildings(ctx, set, ink, colors, windowSize, height) {
    ctx.fillStyle = ink;
    ctx.beginPath();
    for (const b of set.buildings) {
        ctx.rect(b.x, b.top, b.w, height - b.top);
        // Roof details: a water tank, a stepped crown or an antenna.
        if (b.roof === 0) ctx.rect(b.x + b.w * 0.2, b.top - b.w * 0.18, b.w * 0.25, b.w * 0.18);
        if (b.roof === 1) ctx.rect(b.x + b.w * 0.15, b.top - b.w * 0.12, b.w * 0.7, b.w * 0.12);
        if (b.roof === 2) ctx.rect(b.x + b.w * 0.6, b.top - b.w * 0.5, 2, b.w * 0.5);
    }
    ctx.fill();
    set.lit.forEach((rects, i) => {
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        for (let k = 0; k < rects.length; k += 2) ctx.rect(rects[k], rects[k + 1], windowSize, windowSize * 1.2);
        ctx.fill();
    });
}

/** Blinking red aviation lights on some rooftops. */
function drawBeacons(ctx, set, frame) {
    for (const b of set.buildings) {
        if (!b.beacon) continue;
        const a = Math.sin(frame * 0.05 + b.phase);
        if (a < 0.2) continue;
        const y = b.roof === 2 ? b.top - b.w * 0.5 : b.top - 2;
        const x = b.roof === 2 ? b.x + b.w * 0.6 + 1 : b.x + b.w / 2;
        glow(ctx, x, y, 9, '255, 60, 60', 0.5 * a);
        ctx.fillStyle = `rgba(255, 90, 90, ${a})`;
        ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
    }
}

/** Tokyo Tower: tapered lattice legs with an arch, two decks and an antenna, lit orange and white. */
function makeTower(x, ground, h) {
    const structure = h * 0.8;
    const base = h * 0.3;
    const halfAt = (u) => base / 2 * (1 - u) ** 2.3 + h * 0.012;
    const left = [];
    const right = [];
    for (let i = 0; i <= 20; i += 1) {
        const u = i / 20;
        const y = ground - structure * u;
        left.push([x - halfAt(u), y]);
        right.push([x + halfAt(u), y]);
    }
    return { x, ground, h, structure, base, halfAt, left, right };
}

function towerOutline(ctx, t) {
    ctx.beginPath();
    ctx.moveTo(t.left[0][0], t.left[0][1]);
    for (const [px, py] of t.left) ctx.lineTo(px, py);
    for (let i = t.right.length - 1; i >= 0; i -= 1) ctx.lineTo(t.right[i][0], t.right[i][1]);
    // The arch between the legs
    const inner = t.base * 0.3;
    ctx.lineTo(t.x + inner, t.ground);
    ctx.quadraticCurveTo(t.x + inner * 0.7, t.ground - t.structure * 0.15, t.x, t.ground - t.structure * 0.15);
    ctx.quadraticCurveTo(t.x - inner * 0.7, t.ground - t.structure * 0.15, t.x - inner, t.ground);
    ctx.closePath();
}

function drawTower(ctx, t, frame) {
    const { x, ground, structure, h } = t;
    glow(ctx, x, ground - structure * 0.45, structure * 0.6, '255, 120, 60', 0.16);
    // Antenna
    ctx.fillStyle = '#f3e9e0';
    ctx.fillRect(x - h * 0.006, ground - h, h * 0.012, h - structure + 2);
    ctx.fillStyle = '#ff5a2a';
    for (let k = 0; k < 4; k += 1) ctx.fillRect(x - h * 0.007, ground - h + (k * 2 + 1) * (h - structure) / 9, h * 0.014, (h - structure) / 9);
    // Body in red-orange and white bands, clipped to the outline, with lattice drawn over it.
    ctx.save();
    towerOutline(ctx, t);
    ctx.clip();
    const bands = 11;
    for (let i = 0; i < bands; i += 1) {
        const y0 = ground - structure * (i / bands);
        const y1 = ground - structure * ((i + 1) / bands);
        ctx.fillStyle = i % 2 ? '#f6e8dc' : '#ff4e1f';
        ctx.fillRect(x - t.base, y1 - 1, t.base * 2, y0 - y1 + 2);
    }
    ctx.strokeStyle = 'rgba(60, 6, 10, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const step = clamp(t.base * 0.06, 4, 8);
    for (let d = -structure; d < t.base * 2 + structure; d += step) {
        ctx.moveTo(x - t.base + d, ground);
        ctx.lineTo(x - t.base + d - structure, ground - structure);
        ctx.moveTo(x - t.base + d - structure, ground);
        ctx.lineTo(x - t.base + d, ground - structure);
    }
    ctx.stroke();
    ctx.restore();
    // Main deck and top deck, with lit windows.
    for (const [u, wide, tall] of [[0.4, 1.25, 0.05], [0.74, 1.6, 0.03]]) {
        const hw = t.halfAt(u) * wide + 3;
        const y = ground - structure * u;
        ctx.fillStyle = '#2a0d1a';
        ctx.fillRect(x - hw, y - structure * tall, hw * 2, structure * tall);
        ctx.fillStyle = 'rgba(255, 236, 190, 0.9)';
        ctx.fillRect(x - hw + 2, y - structure * tall * 0.7, hw * 2 - 4, structure * tall * 0.35);
    }
    // Blinking lights at the tip and the decks.
    const blink = Math.sin(frame * 0.045);
    if (blink > 0) {
        for (const [bx, by] of [[x, ground - h], [x - t.halfAt(0.74) * 1.6 - 3, ground - structure * 0.77], [x + t.halfAt(0.74) * 1.6 + 3, ground - structure * 0.77]]) {
            glow(ctx, bx, by, 12, '255, 50, 50', 0.6 * blink);
            ctx.fillStyle = `rgba(255, 120, 110, ${blink})`;
            ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
        }
    }
}

/** Vertical neon signboards stuck to the near buildings. */
function makeSigns(random, set, size, maxCount, width, floor) {
    const signs = [];
    for (const b of set.buildings) {
        if (signs.length >= maxCount || b.h < size * 4 || random() < 0.35) continue;
        const word = WORDS[Math.floor(random() * WORDS.length)];
        const chars = Array.from(word);
        const s = size * (0.85 + random() * 0.3);
        const h = chars.length * s * 1.08 + s * 0.5;
        const onLeft = random() < 0.5;
        const x = clamp(onLeft ? b.x - s * 0.35 : b.x + b.w - s * 0.85, 4, width - s * 1.2 - 4);
        const y = b.top + s * 0.6 + random() * Math.max(0, b.h * 0.5 - h);
        if (y + h > floor) continue;
        signs.push({
            x, y, w: s * 1.2, h, s, chars,
            color: NEONS[Math.floor(random() * NEONS.length)],
            flicker: random() < 0.3,
            dead: random() < 0.2 ? Math.floor(random() * chars.length) : -1,
            period: 400 + Math.floor(random() * 600),
            phase: Math.floor(random() * 1000),
            hum: random() * TAU,
        });
    }
    return signs;
}

function signLevel(sign, frame) {
    // Steady with a slow hum; flickery signs stutter for a moment once in a while.
    let level = 0.88 + 0.12 * Math.sin(frame * 0.03 + sign.hum);
    if (sign.flicker) {
        const t = (frame + sign.phase) % sign.period;
        if (t < 36) level *= (Math.floor(t / 6) % 2) ? 0.3 : 0.95;
    }
    return level;
}

function drawSign(ctx, sign, frame) {
    const level = signLevel(sign, frame);
    const { x, y, w, h, s, color } = sign;
    glow(ctx, x + w / 2, y + h / 2, h * 0.75, color, 0.22 * level);
    ctx.fillStyle = 'rgba(10, 6, 24, 0.92)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = `rgba(${color}, ${0.9 * level})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.font = `900 ${Math.round(s * 0.82)}px ${SIGN_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    sign.chars.forEach((ch, i) => {
        const cy = y + s * 0.25 + s * 1.08 * (i + 0.5);
        const dead = i === sign.dead && Math.sin(frame * 0.01 + sign.hum) > -0.3;
        // A wide faint stroke makes the halo, the fill is the bright tube.
        ctx.strokeStyle = `rgba(${color}, ${(dead ? 0.08 : 0.35) * level})`;
        ctx.lineWidth = 4;
        ctx.strokeText(ch, x + w / 2, cy);
        ctx.fillStyle = dead ? `rgba(${color}, 0.18)` : `rgba(255, 245, 250, ${0.95 * level})`;
        ctx.fillText(ch, x + w / 2, cy);
    });
}

/** A red paper lantern hanging from (x, y) and swinging by `angle`. */
function drawLantern(ctx, x, y, r, angle, frame, phase) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    const cy = r * 1.5;
    const light = 0.85 + 0.15 * Math.sin(frame * 0.09 + phase) * Math.sin(frame * 0.037 + phase);
    glow(ctx, 0, cy, r * 3.2, VERMILION, 0.3 * light);
    ctx.strokeStyle = '#120812';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, cy - r);
    ctx.stroke();
    ctx.fillStyle = `rgb(${Math.round(230 * light)}, ${Math.round(58 * light)}, 36)`;
    ctx.beginPath();
    ctx.ellipse(0, cy, r * 0.8, r, 0, 0, TAU);
    ctx.fill();
    // Ribs and the glowing middle
    ctx.fillStyle = `rgba(255, 210, 120, ${0.4 * light})`;
    ctx.beginPath();
    ctx.ellipse(0, cy, r * 0.45, r * 0.7, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 10, 10, 0.55)';
    ctx.beginPath();
    for (const k of [-0.5, 0, 0.5]) {
        ctx.moveTo(-r * 0.8 * Math.sqrt(1 - k * k), cy + k * r);
        ctx.lineTo(r * 0.8 * Math.sqrt(1 - k * k), cy + k * r);
    }
    ctx.stroke();
    ctx.fillStyle = '#1a0a10';
    ctx.fillRect(-r * 0.45, cy - r * 1.05, r * 0.9, r * 0.2);
    ctx.fillRect(-r * 0.45, cy + r * 0.85, r * 0.9, r * 0.2);
    ctx.restore();
}

function makeLanternWire(random, x0, x1, y, count, r) {
    const sag = (x1 - x0) * 0.08;
    const lanterns = Array.from({ length: count }, (_, i) => {
        const u = (i + 1) / (count + 1);
        return { x: x0 + (x1 - x0) * u, y: y + Math.sin(u * Math.PI) * sag, phase: random() * TAU };
    });
    return { x0, x1, y, sag, r, lanterns };
}

function drawLanternWire(ctx, wire, frame) {
    ctx.strokeStyle = 'rgba(20, 10, 30, 0.9)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(wire.x0, wire.y);
    ctx.quadraticCurveTo((wire.x0 + wire.x1) / 2, wire.y + wire.sag * 2, wire.x1, wire.y);
    ctx.stroke();
    const breeze = Math.sin(frame * 0.011) * 0.12;
    for (const l of wire.lanterns) {
        drawLantern(ctx, l.x, l.y, wire.r, breeze + Math.sin(frame * 0.03 + l.phase) * 0.07, frame, l.phase);
    }
}

/** The shinkansen: white cars with a blue stripe and a long duck-bill nose, `dir` 1 runs right. */
function drawTrain(ctx, front, rail, carLen, carH, cars, dir) {
    ctx.save();
    ctx.translate(front, rail);
    ctx.scale(dir, 1);
    const total = carLen * cars;
    // Speed streaks trailing behind
    const trail = ctx.createLinearGradient(-total - carLen * 3, 0, -total, 0);
    trail.addColorStop(0, `rgba(${CYAN}, 0)`);
    trail.addColorStop(1, `rgba(${CYAN}, 0.35)`);
    ctx.fillStyle = trail;
    ctx.fillRect(-total - carLen * 3, -carH * 0.7, carLen * 3, 1.5);
    ctx.fillRect(-total - carLen * 2, -carH * 0.35, carLen * 2, 1);
    // Body and nose
    ctx.fillStyle = '#eef2f8';
    ctx.beginPath();
    ctx.moveTo(-total, 0);
    ctx.lineTo(-total, -carH);
    ctx.lineTo(-carLen * 0.55, -carH);
    ctx.quadraticCurveTo(-carLen * 0.1, -carH * 0.95, 0, -carH * 0.08);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d4fd8';
    ctx.beginPath();
    ctx.moveTo(-total, -carH * 0.32);
    ctx.lineTo(-carLen * 0.2, -carH * 0.32);
    ctx.lineTo(-carLen * 0.05, -carH * 0.2);
    ctx.lineTo(-total, -carH * 0.2);
    ctx.fill();
    // Lit windows, car gaps, and the cab window
    ctx.fillStyle = 'rgba(255, 236, 180, 0.9)';
    for (let c = 0; c < cars; c += 1) {
        const x0 = -total + c * carLen;
        const end = c === cars - 1 ? x0 + carLen * 0.4 : x0 + carLen - 4;
        for (let wx = x0 + 5; wx < end; wx += carH * 0.42) ctx.fillRect(wx, -carH * 0.72, carH * 0.26, carH * 0.22);
    }
    ctx.fillStyle = 'rgba(30, 40, 70, 0.9)';
    for (let c = 1; c < cars; c += 1) ctx.fillRect(-total + c * carLen - 1, -carH, 1.5, carH);
    ctx.beginPath();
    ctx.moveTo(-carLen * 0.5, -carH * 0.92);
    ctx.quadraticCurveTo(-carLen * 0.32, -carH * 0.9, -carLen * 0.26, -carH * 0.6);
    ctx.lineTo(-carLen * 0.5, -carH * 0.6);
    ctx.fill();
    // Headlight
    glow(ctx, -2, -carH * 0.15, carH * 1.4, '255, 250, 220', 0.5);
    ctx.restore();
}

/** A sakura petal: a rounded teardrop with a notch at the tip. */
function drawPetal(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.bezierCurveTo(-size * 0.9, size * 0.4, -size * 0.7, -size * 0.8, -size * 0.18, -size);
    ctx.lineTo(0, -size * 0.7);
    ctx.lineTo(size * 0.18, -size);
    ctx.bezierCurveTo(size * 0.7, -size * 0.8, size * 0.9, size * 0.4, 0, size);
    ctx.fill();
}

export default {
    create({ width, height }) {
        const random = rng(1964);
        const small = width < 700;
        const stars = makeStars(random, width, height, { count: Math.round(clamp(width / 18, 20, 70)), share: 0.42, maxSize: 1.2 });
        const moon = { x: width * (small ? 0.76 : 0.68), y: height * (small ? 0.17 : 0.15), r: clamp(Math.min(width, height) * 0.085, 34, 92) };
        const fuji = makeFuji(random, width, height);

        // The street, the elevated track, and two rows of buildings standing on the far and near ground.
        const street = height * 0.9;
        const rail = height * 0.835;
        const deck = clamp(height * 0.012, 6, 11);
        const farWin = small ? 1.6 : 2;
        const far = makeBuildings(random, width, height * 0.86, {
            minW: 14, maxW: 46, windowSize: farWin, litShare: 0.22,
            colors: FAR_LIGHTS,
            heightAt: (x, r) => height * (0.05 + 0.1 * r() + (r() < 0.12 ? 0.08 : 0)),
        });
        const nearWin = small ? 2 : 2.6;
        const near = makeBuildings(random, width, street, {
            minW: small ? 26 : 40, maxW: small ? 60 : 110, windowSize: nearWin, litShare: 0.16,
            colors: NEAR_LIGHTS,
            heightAt: (x, r) => {
                const edge = Math.abs(x / width - 0.5) * 2;
                return height * (0.08 + 0.26 * edge ** 1.8 + 0.07 * r());
            },
        });
        const signSize = clamp(width * 0.018, 15, 26);
        const towerH = clamp(height * 0.5, 220, 470);
        const tower = makeTower(width * (small ? 0.2 : 0.25), rail, towerH);
        // Neon signs on the near buildings, keeping clear of the tower's legs.
        const signs = makeSigns(random, near, signSize, Math.round(clamp(width / 120, 3, 12)), width, rail - 8)
            .filter((sign) => Math.abs(sign.x + sign.w / 2 - tower.x) > tower.base * 0.6 + sign.w);
        const pillars = [];
        for (let x = (width % 120) / 2; x < width + 120; x += 120) pillars.push(x);

        // Lantern wires between buildings on each side.
        const lanternR = clamp(width * 0.008, 7, 12);
        const wires = [
            makeLanternWire(random, width * 0.01, width * (small ? 0.3 : 0.24), height * 0.66, small ? 3 : 5, lanternR),
            makeLanternWire(random, width * (small ? 0.7 : 0.76), width * 0.99, height * 0.62, small ? 3 : 5, lanternR),
        ];

        // The shinkansen runs every ~35 seconds, alternating direction; it is mid-way across at the still frame 420.
        const carLen = clamp(width * 0.085, 60, 130);
        const carH = clamp(deck * 1.7, 10, 18);
        const cars = small ? 4 : 8;
        const trainCycle = 2100;
        const trainRun = 240;
        const trainOffset = 1800;

        const rain = Array.from({ length: Math.round(clamp(width * height / 9000, 50, 160)) }, () => ({
            x: random() * width, y: random() * height, len: 8 + random() * 12, speed: 7 + random() * 5,
        }));
        const ripples = Array.from({ length: 10 }, () => ({ x: random() * width, y: street + random() * (height - street), phase: Math.floor(random() * 90) }));
        const petals = Array.from({ length: Math.round(clamp(width * height / 22000, 22, 70)) }, () => ({
            x: random() * width,
            y: random() * height,
            size: 4 + random() * 4.5,
            fall: 0.35 + random() * 0.55,
            sway: 0.4 + random() * 0.8,
            spin: 0.01 + random() * 0.03,
            phase: random() * TAU,
            tone: random() < 0.6 ? '#ffc4dc' : '#ff9ec4',
        }));
        const plane = { cycle: 3000, y: height * (0.08 + random() * 0.1) };

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#06071c'], [0.4, '#121244'], [0.68, '#2e1652'], [0.84, '#5e1f5e'], [1, '#160a2a']]);
                drawStars(ctx, stars, frame, '230, 230, 255', 0.6);

                // A big pale moon with soft maria
                glow(ctx, moon.x, moon.y, moon.r * 3.4, '200, 200, 255', 0.16);
                ctx.fillStyle = `rgb(${MOON})`;
                ctx.beginPath();
                ctx.arc(moon.x, moon.y, moon.r, 0, TAU);
                ctx.fill();
                ctx.fillStyle = 'rgba(196, 190, 206, 0.22)';
                for (const [dx, dy, rr] of [[-0.3, -0.15, 0.22], [0.2, 0.25, 0.18], [0.32, -0.3, 0.12], [-0.1, 0.42, 0.1]]) {
                    ctx.beginPath();
                    ctx.arc(moon.x + dx * moon.r, moon.y + dy * moon.r, rr * moon.r, 0, TAU);
                    ctx.fill();
                }

                // A plane crossing high up, blinking red and white.
                const pt = (frame % plane.cycle) / 1400;
                if (pt < 1) {
                    const px = width * (1.05 - pt * 1.1);
                    const py = plane.y + pt * 20;
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                    ctx.fillRect(px, py, 2, 2);
                    if (frame % 70 < 8) glow(ctx, px + 1, py + 1, 6, '255, 70, 70', 0.9);
                }

                drawFuji(ctx, fuji, height);

                // City haze glowing pink along the horizon
                const haze = ctx.createLinearGradient(0, height * 0.62, 0, height * 0.88);
                haze.addColorStop(0, `rgba(${PINK}, 0)`);
                haze.addColorStop(1, `rgba(${PINK}, 0.22)`);
                ctx.fillStyle = haze;
                ctx.fillRect(0, height * 0.62, width, height * 0.26);

                drawBuildings(ctx, far, FAR_INK, FAR_LIGHTS, farWin, height);
                drawBeacons(ctx, far, frame);
                drawBuildings(ctx, near, NEAR_INK, NEAR_LIGHTS, nearWin, height);
                drawBeacons(ctx, near, frame);
                // The tower stands just behind the track, in front of the near row, so it always shows.
                drawTower(ctx, tower, frame);
                for (const sign of signs) drawSign(ctx, sign, frame);
                for (const wire of wires) drawLanternWire(ctx, wire, frame);

                // The elevated track and its pillars
                ctx.fillStyle = '#0d0b22';
                ctx.beginPath();
                for (const px of pillars) ctx.rect(px - deck * 0.4, rail, deck * 0.8, street - rail);
                ctx.rect(0, rail, width, deck);
                ctx.fill();
                ctx.fillStyle = `rgba(${CYAN}, 0.35)`;
                ctx.fillRect(0, rail, width, 1);

                const tt = (frame + trainOffset) % trainCycle;
                if (tt < trainRun) {
                    const dir = Math.floor((frame + trainOffset) / trainCycle) % 2 ? -1 : 1;
                    const total = carLen * cars;
                    const progress = tt / trainRun;
                    const front = dir > 0 ? -carLen + (width + total + carLen * 4) * progress : width + carLen - (width + total + carLen * 4) * progress;
                    drawTrain(ctx, front, rail, carLen, carH, cars, dir);
                }

                // The wet street: dark asphalt with the neon smeared down in rippling reflections.
                const road = ctx.createLinearGradient(0, street, 0, height);
                road.addColorStop(0, '#120c2c');
                road.addColorStop(1, '#07061a');
                ctx.fillStyle = road;
                ctx.fillRect(0, street, width, height - street);
                const deep = height - street;
                for (const sign of signs) {
                    const level = signLevel(sign, frame);
                    for (let k = 0; k < 9; k += 1) {
                        const y = street + 2 + k * deep / 9;
                        const shift = Math.sin(frame * 0.06 + k * 1.3 + sign.hum) * 3;
                        ctx.fillStyle = `rgba(${sign.color}, ${0.28 * level * (1 - k / 9)})`;
                        ctx.fillRect(sign.x + shift, y, sign.w, deep / 18);
                    }
                }
                for (let k = 0; k < 8; k += 1) {
                    const y = street + 2 + k * deep / 8;
                    const shift = Math.sin(frame * 0.05 + k) * 2;
                    ctx.fillStyle = `rgba(255, 90, 50, ${0.22 * (1 - k / 8)})`;
                    ctx.fillRect(tower.x - tower.base * 0.15 + shift, y, tower.base * 0.3, deep / 16);
                }
                ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
                ctx.fillRect(0, street, width, 1);

                // Rain ripples on the street
                ctx.strokeStyle = 'rgba(200, 220, 255, 0.25)';
                ctx.lineWidth = 1;
                for (const rp of ripples) {
                    const t = ((frame + rp.phase) % 90) / 90;
                    ctx.globalAlpha = 1 - t;
                    ctx.beginPath();
                    ctx.ellipse(rp.x, rp.y, 2 + t * 14, 0.6 + t * 3, 0, 0, TAU);
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;

                // Light rain
                ctx.strokeStyle = 'rgba(190, 210, 255, 0.2)';
                ctx.beginPath();
                for (const drop of rain) {
                    drop.y += drop.speed;
                    drop.x -= drop.speed * 0.15;
                    if (drop.y > height) {
                        drop.y = -drop.len;
                        drop.x = Math.random() * (width + 60);
                    }
                    drop.x = wrap(drop.x, width, 30);
                    ctx.moveTo(drop.x, drop.y);
                    ctx.lineTo(drop.x + drop.len * 0.15, drop.y - drop.len);
                }
                ctx.stroke();

                // Sakura petals drifting down across the whole screen, swaying and tumbling.
                const wind = 0.35 + Math.sin(frame * 0.004) * 0.3;
                for (const p of petals) {
                    p.y += p.fall;
                    p.x = wrap(p.x + wind + Math.sin(frame * 0.02 + p.phase) * p.sway * 0.5, width, 20);
                    if (p.y > height + 10) p.y = -10;
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(frame * p.spin + p.phase);
                    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(frame * p.spin * 1.7 + p.phase)));
                    ctx.fillStyle = p.tone;
                    ctx.globalAlpha = 0.85;
                    drawPetal(ctx, p.size);
                    ctx.restore();
                }
            },
        };
    },
};
