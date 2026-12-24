/**
 * America skin: the last gold light of a summer day over the open West, with the first fireworks of the evening.
 * The sun goes down behind far snowy mountains and red-rock buttes. A river winds through a terraced canyon on the
 * left, and on the right a long road runs to the horizon with an old red pickup driving home, hay in the bed.
 * A big stars-and-stripes flag waves at the left (13 stripes, 50 stars in rows of 6 and 5), a bald eagle soars at
 * the upper right, soft red, white and blue fireworks open in the dusk above, and wheat, poppies, daisies and
 * blue lupines sway along the bottom edge.
 */

import { rng, TAU, clamp, lerp, skyGradient, makeStars, glow } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 2,
    label: 'america',
    wallpaper: 'fourth of july in the west',
    font: 'serif',
    palette: { bg: '#0E1238', bg2: '#3A2A62', surface: '#151538', text: '#FFF4E6', accent: '#FF7A6B', accent2: '#8FC2FF' },
};

const HAZE = [246, 160, 122];
const LIT = [240, 122, 70];
const SHADE = [84, 34, 66];

/** Mixes two [r, g, b] colors. */
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t)));
const rgb = (c) => `rgb(${c.join(', ')})`;

/** Adds a closed polygon of [x, y] points to the current path. */
function poly(ctx, points) {
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
}

function fillPoly(ctx, points, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    poly(ctx, points);
    ctx.fill();
}

/** A soft glow stretched into an ellipse: clouds, haze, light on the ground. */
function softEllipse(ctx, x, y, rx, ry, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    glow(ctx, 0, 0, rx, color, alpha);
    ctx.restore();
}

/** A gradient from (x0, y0) to (x1, y1) with [offset, color] stops. */
function linear(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [at, color] of stops) g.addColorStop(at, color);
    return g;
}

/* ---------- sky ---------- */

/** The first stars, in five groups that twinkle slowly out of step: one fill for each group. */
function drawTwinkles(ctx, stars, frame) {
    for (let group = 0; group < 5; group += 1) {
        ctx.fillStyle = `rgba(240, 236, 255, ${0.58 + 0.3 * Math.sin(frame * (0.017 + group * 0.004) + group * 1.9)})`;
        ctx.beginPath();
        for (let i = group; i < stars.length; i += 5) {
            ctx.moveTo(stars[i].x + stars[i].r, stars[i].y);
            ctx.arc(stars[i].x, stars[i].y, stars[i].r, 0, TAU);
        }
        ctx.fill();
    }
}

/** Long evening clouds: violet above, lit rose and gold from below where they come near the sun. */
function makeClouds(random, W, hz, sun) {
    const clouds = [];
    const count = W < 700 ? 6 : 7;
    for (let i = 0; i < count; i += 1) {
        const v = 0.36 + 0.56 * ((i + random() * 0.8) / count);
        const x = random() * W;
        const near = clamp(1 - Math.abs(x - sun.x) / (W * 0.6), 0, 1);
        const rx = clamp(W * (0.1 + random() * 0.14), 70, 330) * (1.15 - v * 0.35);
        const strands = Array.from({ length: 2 }, () => ({
            dx: (random() - 0.5) * rx * 1.3, dy: (random() - 0.5) * rx * 0.09, k: 0.6 + random() * 0.4, a: 0.75 + random() * 0.4,
        }));
        clouds.push({ x, y: hz * v, rx, ry: rx * (0.05 + random() * 0.035), v, near, strands, speed: 0.015 + random() * 0.03 });
    }
    return clouds;
}

function drawClouds(ctx, clouds, W, frame) {
    for (const c of clouds) {
        const span = W + c.rx * 4;
        const x = ((c.x + frame * c.speed + c.rx * 2) % span) - c.rx * 2;
        const warm = clamp((c.v - 0.35) * 1.5 + c.near * 0.25, 0, 1);
        const under = mix([226, 112, 142], [255, 206, 128], warm).join(', ');
        const over = mix([92, 70, 136], [196, 96, 122], warm).join(', ');
        for (const s of c.strands) {
            const rx = c.rx * s.k;
            softEllipse(ctx, x + s.dx, c.y + s.dy, rx, c.ry * s.k * 1.5, over, 0.5 * s.a);
            softEllipse(ctx, x + s.dx * 0.95, c.y + s.dy + c.ry * 0.5, rx * 0.9, c.ry * s.k * 0.6, under, 0.75 * s.a);
        }
    }
}

/* ---------- fireworks ---------- */

const FIRE = { red: '255, 82, 84', white: '255, 240, 222', blue: '116, 168, 255', gold: '255, 200, 120' };

/** Six shells on their own clocks. `age` is how far each one is open in the still picture (frame 420). */
function makeShells(random, W, H, small) {
    const u = Math.min(W * 1.15, H);
    const plan = small ? [
        [0.7, 0.17, 0.17, 44, 'red', 'white'], [0.24, 0.085, 0.1, 62, 'blue', 'white'], [0.88, 0.075, 0.085, 34, 'white', 'gold'],
        [0.3, 0.36, 0.1, 40, 'blue', 'red'], [0.52, 0.28, 0.07, 88, 'gold', 'gold'], [0.5, 0.09, 0.07, 128, 'red', 'red'],
    ] : [
        [0.46, 0.2, 0.17, 46, 'red', 'white'], [0.61, 0.13, 0.115, 58, 'blue', 'white'], [0.345, 0.12, 0.08, 36, 'white', 'gold'],
        [0.93, 0.115, 0.09, 42, 'blue', 'red'], [0.565, 0.34, 0.065, 30, 'white', 'blue'], [0.71, 0.1, 0.075, 92, 'gold', 'gold'],
    ];
    return plan.map(([x, y, r, age, outer, inner], i) => {
        const period = 330 + i * 47;
        // Directions spread evenly over a ball, seen flat: that is what makes a burst look round and deep.
        const n = Math.round(clamp(r * u * 0.72, 38, 92));
        const rays = Array.from({ length: n }, (_, k) => {
            const z = 1 - (2 * (k + 0.5)) / n;
            const ring = Math.sqrt(1 - z * z);
            const a = k * 2.39996 + random() * 0.25;
            const reach = 0.9 + random() * 0.14;
            return [Math.cos(a) * ring * reach, Math.sin(a) * ring * reach];
        });
        const core = Array.from({ length: Math.round(n * 0.32) }, (_, k) => {
            const a = k * 2.39996;
            const reach = 0.42 * Math.sqrt((k + 0.5) / (n * 0.32));
            return [Math.cos(a) * reach, Math.sin(a) * reach];
        });
        const shifts = Array.from({ length: 5 }, () => [(random() - 0.5) * 0.08, (random() - 0.5) * 0.06]);
        shifts[0] = [0, 0];
        return { x: x * W, y: y * H, r: r * u, period, start: 420 - age - period, outer, inner, rays, core, shifts };
    });
}

function drawRays(ctx, rays, x, y, r, t, drop, color, alpha, width) {
    const open = (at) => 1 - Math.pow(0.952, Math.max(0, at));
    // A long dim tail and a hot head: two strokes for the whole burst.
    for (const [from, to, a, w] of [[23, 5, 0.36, 0.85], [6, 0, 1, 1.25]]) {
        const k0 = open(t - from) * r;
        const k1 = open(t - to) * r;
        const d0 = drop * Math.pow(Math.max(0, t - from), 2);
        const d1 = drop * Math.pow(Math.max(0, t - to), 2);
        ctx.strokeStyle = `rgba(${color}, ${a * alpha})`;
        ctx.lineWidth = width * w;
        ctx.beginPath();
        for (const [dx, dy] of rays) {
            ctx.moveTo(x + dx * k0, y + dy * k0 + d0);
            ctx.lineTo(x + dx * k1, y + dy * k1 + d1 + 0.01);
        }
        ctx.stroke();
    }
}

function drawFireworks(ctx, shells, frame, floor) {
    ctx.save();
    for (const s of shells) {
        const since = frame - s.start;
        const cycle = Math.floor(since / s.period);
        const age = since - cycle * s.period;
        const [jx, jy] = s.shifts[(cycle + 4) % 5];
        const x = s.x + jx * s.r * 6;
        const y = s.y + jy * s.r * 6;
        const life = 150;
        if (age < life) {
            const fade = Math.pow(clamp(1 - age / life, 0, 1), 0.8) * clamp(age / 5, 0, 1);
            const drop = s.r * 0.000022;
            ctx.globalCompositeOperation = 'lighter';
            glow(ctx, x, y, s.r * 1.05, FIRE[s.outer], 0.28 * fade);
            ctx.globalCompositeOperation = 'source-over';
            drawRays(ctx, s.rays, x, y, s.r, age, drop, FIRE[s.outer], fade, clamp(s.r / 75, 0.9, 2));
            drawRays(ctx, s.core, x, y, s.r, age, drop, FIRE[s.inner], fade * 0.9, clamp(s.r / 85, 0.8, 1.7));
        }
        // The next rocket climbs toward its place during the last second of the wait.
        const climb = (age - (s.period - 70)) / 70;
        if (climb > 0) {
            const [nx, ny] = s.shifts[(cycle + 5) % 5];
            const rx = s.x + nx * s.r * 6;
            const ry = lerp(floor, s.y + ny * s.r * 6, 1 - Math.pow(1 - climb, 2));
            ctx.strokeStyle = linear(ctx, rx, ry, rx, ry + 46, [[0, `rgba(${FIRE.gold}, ${0.8 * (1 - climb * 0.6)})`], [1, `rgba(${FIRE.gold}, 0)`]]);
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(rx, ry);
            ctx.lineTo(rx, ry + 46);
            ctx.stroke();
        }
    }
    ctx.restore();
}

/* ---------- far land ---------- */

/** A snowy range: craggy peaks with a sunlit and a shaded face, lower where the sun goes down, and foothills. */
function makeRange(random, W, base, tall, step, sunX) {
    const peaks = [];
    for (let x = -step; x < W + step; x += step * (0.4 + random() * 0.55)) {
        const h = tall * (0.34 + 0.66 * random()) * clamp(Math.abs(x - sunX) / (W * 0.17), 0.3, 1);
        const side = x < sunX ? 1 : -1;
        const edge = (dir) => {
            const pts = [];
            for (let i = 1; i <= 6; i += 1) {
                const t = i / 6;
                pts.push([x + dir * h * (1.5 * Math.pow(t, 1.12) + (random() - 0.5) * 0.12), base - h * (1 - t) + (i < 6 ? (random() - 0.5) * h * 0.09 : 0)]);
            }
            return pts;
        };
        // the ridge zigzags down from the summit, with one face on each side of it
        const ridge = [[x, base - h]];
        for (let i = 1; i <= 6; i += 1) ridge.push([x + h * ((i % 2 ? -0.07 : 0.06) * side * (1 - i / 9) - side * i * 0.018 + (random() - 0.5) * 0.03), base - h * (1 - i / 6)]);
        const dark = edge(-side);
        const bright = edge(side);
        const snow = (outer) => {
            const depth = 2 + Math.round(random());
            const pts = [...ridge.slice(0, depth + 1)];
            const [x0, y0] = ridge[depth];
            const [x1, y1] = outer[depth - 1];
            for (let i = 1; i < 9; i += 1) {
                const t = i / 9;
                pts.push([lerp(x0, x1, t), lerp(y0, y1, t) + (i % 2 ? -0.09 - random() * 0.08 : 0.04 + random() * 0.08) * h * (1 - t * 0.6)]);
            }
            for (let i = depth - 1; i >= 0; i -= 1) pts.push(outer[i]);
            return pts;
        };
        peaks.push({
            h,
            faces: [[[...ridge, ...[...dark].reverse()], '#7d6096'], [[...ridge, ...[...bright].reverse()], '#b87c92'], [snow(dark), '#a594c8'], [snow(bright), '#ffdccf']],
        });
    }
    const hills = [[-10, base + 2]];
    for (let x = -10; x <= W + 20; x += step * 0.16) {
        hills.push([x, base - tall * (0.13 + 0.07 * Math.sin(x * 0.021) + 0.05 * Math.sin(x * 0.053 + 1) + random() * 0.05)]);
    }
    hills.push([W + 20, base + 2]);
    return { peaks: peaks.sort((a, b) => b.h - a.h), hills };
}

function drawRange(ctx, range) {
    for (const p of range.peaks) for (const [pts, fill] of p.faces) fillPoly(ctx, pts, fill);
    fillPoly(ctx, range.hills, '#b0707c');
}

/** A red-rock butte: rock columns of different tone under a flat cap, on a skirt of fallen stone. */
function makeButte(random, { x, base, w, h, far, sunX, spire = false }) {
    const cliffFoot = base - h * 0.36;
    const crown = base - h;
    const lightSide = x < sunX ? 1 : -1;
    const tone = (t) => rgb(mix(mix(SHADE, LIT, clamp(t, 0, 1)), HAZE, far));
    const columns = [];
    const rim = [];
    const count = Math.max(6, Math.round(w / clamp(w * 0.06, 6, 13)));
    let at = 0;
    const steps = Array.from({ length: count }, () => 0.35 + random() * 1.3);
    const total = steps.reduce((a, b) => a + b, 0);
    const shoulder = [0.66 + random() * 0.12, 0.84 + random() * 0.07];
    let sway = 0;
    for (let i = 0; i < count; i += 1) {
        const u0 = at / total;
        at += steps[i];
        const u1 = at / total;
        const mid = (u0 + u1) / 2 - 0.5;
        const out = Math.abs(mid) * 2;
        // shoulders step down at both ends, the middle stays level like a real mesa
        const step = out > shoulder[1] ? 0.3 + random() * 0.16 : out > shoulder[0] ? 0.07 + random() * 0.11 : random() * 0.022;
        const y0 = crown + h * (step + (spire ? out * out * 0.3 : 0));
        const y1 = cliffFoot + (0.02 + random() * 0.07) * h;
        const x0 = x + (u0 - 0.5) * w * 0.94;
        const x1 = x + (u1 - 0.5) * w * 0.94;
        // the walls lean in a little toward the top, and every column breaks off unevenly
        const lean = (v) => v * w * 0.075;
        const peak = lerp(x0, x1, 0.25 + random() * 0.5);
        const crag = h * (0.006 + random() * 0.018);
        const head = [[x0, y0 + crag * random()], [peak, y0 - crag], [x1 + 0.6, y0 + crag * random()]];
        rim.push(...head);
        sway = clamp(sway + (random() - 0.5) * 0.7, -0.32, 0.32);
        const light = Math.round(clamp(0.45 + mid * lightSide * 0.95 + sway + (random() - 0.5) * 0.16, 0, 1) * 9);
        const split = lerp(x0, x1, 0.55 + random() * 0.3);
        const crack = far < 0.5 && random() < 0.6 ? [[split, y0 + h * 0.02], [split + clamp(w * 0.012, 0.7, 3), y0 + h * 0.03], [split + lean(mid), lerp(y0, y1, 0.45 + random() * 0.5)]] : null;
        columns.push({ y0, x0, x1, pts: [...head, [x1 + 0.6 + lean(u1 - 0.5), y1], [x0 + lean(u0 - 0.5), y1]], light, crack });
    }
    const flare = w * 0.5 + h * (spire ? 0.32 : 0.46);
    const skirt = [[x - flare, base]];
    for (let i = 1; i < 6; i += 1) {
        const t = i / 6;
        skirt.push([lerp(x - flare, x - w / 2, Math.pow(t, 0.8)), lerp(base, cliffFoot, Math.pow(t, 1.35)) + (random() - 0.5) * h * 0.012]);
    }
    skirt.push([x - w / 2, cliffFoot], [x + w / 2, cliffFoot]);
    for (let i = 5; i > 0; i -= 1) {
        const t = i / 6;
        skirt.push([lerp(x + flare, x + w / 2, Math.pow(t, 0.8)), lerp(base, cliffFoot, Math.pow(t, 1.35)) + (random() - 0.5) * h * 0.012]);
    }
    skirt.push([x + flare, base]);
    // gullies: thin fans of light and shade running down the skirt
    const gullies = Array.from({ length: far > 0.5 ? 0 : Math.round(count * 0.75) }, (_, i) => {
        const u = (i + random() * 0.8) / (count * 0.75) - 0.5;
        const wide = (0.02 + random() * 0.035) * flare * 2;
        const foot = x + u * flare * 1.9;
        return [[x + u * w * 0.98, cliffFoot], [foot + wide, base], [foot - wide, base]];
    });
    const bands = (far > 0.5 ? [] : [0.1, 0.47]).map((v) => ({ v: v + random() * 0.05, thick: 0.008 + random() * 0.012 }));
    // columns of one tone are painted together
    const tones = Array.from({ length: 10 }, (_, i) => ({ fill: tone(i / 9), list: columns.filter((c) => c.light === i) })).filter((t) => t.list.length);
    return {
        columns, tones, rim, skirt, gullies, bands, crown, h, cliffFoot, base, x, w,
        skirtTop: tone(0.5), skirtFoot: rgb(mix(mix([150, 62, 62], LIT, 0.25), HAZE, far * 1.05)),
        dark: rgb(mix(SHADE, HAZE, far * 0.9)), bright: rgb(mix([255, 176, 104], HAZE, far)), lightSide,
    };
}

function drawButte(ctx, b) {
    fillPoly(ctx, b.skirt, linear(ctx, 0, b.cliffFoot, 0, b.base, [[0, b.skirtTop], [1, b.skirtFoot]]));
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = b.dark;
    ctx.beginPath();
    for (const g of b.gullies) poly(ctx, g);
    ctx.fill();
    ctx.globalAlpha = 1;
    for (const t of b.tones) {
        ctx.fillStyle = t.fill;
        ctx.beginPath();
        for (const c of t.list) poly(ctx, c.pts);
        ctx.fill();
    }
    // darker beds of rock run through every column, and cracks split some of them
    ctx.fillStyle = b.dark;
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    for (const band of b.bands) {
        for (const c of b.columns) {
            const y = b.crown + b.h * (band.v + (c.light % 3) * 0.009);
            if (y > c.y0 + b.h * 0.03) ctx.rect(c.x0, y, c.x1 - c.x0, b.h * band.thick);
        }
    }
    for (const c of b.columns) if (c.crack) poly(ctx, c.crack);
    ctx.fill();
    // the last sun along the rim
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = b.bright;
    ctx.lineWidth = clamp(b.h * 0.012, 0.8, 2.2);
    ctx.lineJoin = 'bevel';
    ctx.beginPath();
    ctx.moveTo(...b.rim[0]);
    for (const [px, py] of b.rim) ctx.lineTo(px, py);
    ctx.stroke();
    ctx.globalAlpha = 1;
}

/* ---------- canyon and road: s is nearness, 0 at the horizon and 1 at the bottom edge ---------- */

/** The canyon as ribbons, each one deeper and narrower than the one before, with the river at the bottom. */
function makeCanyon(random, land) {
    const { W, hz, G, vpx, small } = land;
    const rows = [];
    for (let i = 0; i <= 48; i += 1) rows.push(0.03 * Math.pow(50, i / 48));
    const wob = Array.from({ length: 8 }, () => random() * TAU);
    const center = (s) => {
        const l = Math.log(s);
        return vpx - W * 0.055 - W * (small ? 0.4 : 0.31) * s + W * (small ? 0.12 : 0.085) * Math.pow(s, 0.72) * Math.sin(l * 3.3 + 2.2);
    };
    const rough = (s, k) => {
        const l = Math.log(s);
        return Math.sin(l * 13 + wob[k]) * 0.1 + Math.sin(l * 29 + wob[k + 1]) * 0.07 + Math.sin(l * 53 + wob[k + 2]) * 0.035;
    };
    const wide = W * (small ? 0.3 : 0.2);
    // [depth, half width, color]: cliffs drop almost straight down, terraces run inward
    const beds = [
        [0, 1.015, '#ffb476'], [0.012, 0.985, '#b04a48'], [0.11, 0.8, '#e07a50'], [0.23, 0.74, '#8c3346'],
        [0.25, 0.6, '#c65f4c'], [0.4, 0.52, '#6d2a4a'], [0.42, 0.4, '#a04a50'], [0.55, 0.33, '#4c2148'],
    ];
    // Worked out row by row down the picture: a deeper ribbon shows only between the walls above it.
    const ys = rows.map((s) => hz + G * s * 0.7);
    let walls = null;
    const ribbon = (depth, half, k) => {
        const next = ys.map((y, i) => {
            const s = (y - hz) / (G * (1 + depth));
            const c = center(s);
            const left = c - wide * s * half * (1 + (k < 0 ? 0 : rough(s, k)));
            const right = c + wide * s * half * (1 + (k < 0 ? 0 : rough(s, k + 3)));
            if (!walls) return [left, right];
            const l = clamp(left, walls[i][0], walls[i][1]);
            return [l, clamp(right, l, walls[i][1])];
        });
        walls = next;
        return [...next.map(([l], i) => [l, ys[i]]), ...next.map(([, r], i) => [r, ys[i]]).reverse()];
    };
    const cut = beds.map(([d, h, fill]) => ({ pts: ribbon(d, h, 1), fill }));
    const river = ribbon(0.56, 0.2, -1);
    const shore = walls;
    const open = (y) => shore[clamp(Math.round((Math.log((y - hz) / (G * 0.7) / 0.03) / Math.log(50)) * 48), 0, 48)];
    const ripples = Array.from({ length: 46 }, () => ({ s: 0.06 * Math.pow(12, random()), u: random() * 1.6 - 0.8, len: 0.1 + random() * 0.3, phase: random() * TAU }));
    return { beds: cut, river, open, ripples, center, wide };
}

function drawCanyon(ctx, canyon, land, frame, waterFill, shadeFill) {
    const { hz, G } = land;
    ctx.save();
    // the first bed is the sunlit lip of the rim
    for (const bed of canyon.beds) fillPoly(ctx, bed.pts, bed.fill);
    fillPoly(ctx, canyon.river, waterFill);
    // light on the water, drifting with the current
    ctx.lineCap = 'round';
    for (const half of [0, 1]) {
        ctx.strokeStyle = half ? 'rgba(255, 240, 205, 0.75)' : 'rgba(255, 176, 150, 0.6)';
        ctx.lineWidth = half ? 1 : 1.5;
        ctx.beginPath();
        canyon.ripples.forEach((r, i) => {
            if (i % 2 !== half) return;
            const s = 0.06 * Math.pow(12, (Math.log(r.s / 0.06) / Math.log(12) + frame * 0.00035) % 1);
            const y = hz + G * 1.56 * s;
            const w = canyon.wide * s * 0.2;
            const x = canyon.center(s) + r.u * w * 0.75;
            const l = r.len * w * (0.6 + 0.4 * Math.sin(frame * 0.04 + r.phase));
            const [left, right] = canyon.open(y);
            if (x - l < left + w * 0.08 || x + l > right - w * 0.08) return;
            ctx.moveTo(x - l, y);
            ctx.lineTo(x + l, y);
        });
        ctx.stroke();
    }
    fillPoly(ctx, canyon.beds[0].pts, shadeFill);
    ctx.restore();
}

/** The road's middle line and its width at nearness s. */
function makeRoad(land) {
    const { W, hz, G, vpx, small } = land;
    const half = W * (small ? 0.3 : 0.185);
    const mid = (s) => vpx + W * (small ? 0.2 : 0.235) * s + W * 0.5 * s * Math.pow(Math.max(0, 1 - s), 4);
    const strip = (from, to, u0, u1) => {
        const a = [];
        const b = [];
        const n = 6;
        for (let i = 0; i <= n; i += 1) {
            const s = from * Math.pow(to / from, i / n);
            a.push([mid(s) + half * s * u0, hz + G * s]);
            b.push([mid(s) + half * s * u1, hz + G * s]);
        }
        return [...a, ...b.reverse()];
    };
    const join = (u0, u1) => {
        const a = [];
        const b = [];
        for (let i = 0; i <= 30; i += 1) {
            const s = 0.006 * Math.pow(1.2 / 0.006, i / 30);
            a.push([mid(s) + half * s * u0, hz + G * s]);
            b.push([mid(s) + half * s * u1, hz + G * s]);
        }
        return [...a, ...b.reverse()];
    };
    const dashes = [];
    for (let z = 0.86; z < 26; z += 0.42) dashes.push(strip(1 / (z + 0.21), 1 / z, -0.018, 0.018));
    return { half, mid, bed: join(-1.16, 1.16), tar: join(-1, 1), lines: [join(-0.95, -0.915), join(0.915, 0.95)], tracks: [join(-0.7, -0.24), join(0.24, 0.7)], dashes };
}

/** Low swells of the plain: long flat lenses, some in shade and some catching the light. */
function makeSwells(random, land) {
    const lens = (s) => {
        const x = random() * land.W;
        const y = land.hz + land.G * s;
        const w = land.W * (0.1 + random() * 0.16) * (0.7 + s);
        const h = land.G * (0.008 + s * 0.05);
        const pts = [];
        for (let i = 0; i <= 10; i += 1) pts.push([x + (i / 5 - 1) * w, y - h * Math.sin((i / 10) * Math.PI) * (0.7 + random() * 0.5)]);
        for (let i = 9; i > 0; i -= 1) pts.push([x + (i / 5 - 1) * w, y + h * 0.5 * Math.sin((i / 10) * Math.PI) * (0.6 + random() * 0.6)]);
        return pts;
    };
    const row = (n) => Array.from({ length: n }, (_, i) => lens(0.05 + 0.75 * Math.pow((i + random()) / n, 1.5)));
    return [[row(land.small ? 5 : 9), 'rgba(116, 38, 74, 0.2)'], [row(land.small ? 5 : 8), 'rgba(255, 190, 116, 0.17)']];
}

/** Sagebrush and stones over the plain, bigger as they come nearer, clear of the road and the canyon. */
function makeBrush(random, land, road, canyon) {
    const brush = [];
    const count = land.small ? 230 : 520;
    const kx = 9 / land.W;
    for (let i = 0; i < count; i += 1) {
        const s = 0.035 * Math.pow(26, random());
        const x = random() * land.W;
        const y = land.hz + land.G * s;
        // it grows in loose drifts, with open sand between them
        if (Math.sin(x * kx + Math.log(s) * 4) + Math.sin(x * kx * 2.3 - Math.log(s) * 7) < random() * 1.6 - 0.2) continue;
        if (Math.abs(x - road.mid(s)) < road.half * s * 1.35) continue;
        if (Math.abs(x - canyon.center(s)) < canyon.wide * s * 1.3) continue;
        brush.push({ x, y, r: (1.6 + random() * random() * 4.6) * (0.35 + s * 3.1), lit: random() < 0.5, k: 0.8 + random() * 0.5 });
    }
    return brush.sort((a, b) => a.y - b.y);
}

function drawBrush(ctx, brush, sunX) {
    // long shadows first, stretched away from the sun, then the bushes and their lit crowns
    ctx.fillStyle = 'rgba(70, 24, 62, 0.34)';
    ctx.beginPath();
    for (const b of brush) {
        const away = clamp((b.x - sunX) / 500, -1, 1) * b.r * 2.4;
        ctx.moveTo(b.x - b.r, b.y);
        ctx.lineTo(b.x + away, b.y + b.r * 1.5);
        ctx.lineTo(b.x + b.r, b.y);
    }
    ctx.fill();
    const blob = (b, dx, dy, r) => {
        ctx.moveTo(b.x + dx + r, b.y + dy);
        ctx.ellipse(b.x + dx, b.y + dy, r, r * 0.72, 0, 0, TAU);
    };
    ctx.fillStyle = '#5a3350';
    ctx.beginPath();
    for (const b of brush) {
        blob(b, -b.r * 0.42, -b.r * 0.42, b.r * 0.7);
        blob(b, b.r * 0.42, -b.r * 0.45, b.r * 0.64 * b.k);
    }
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 142, 88, 0.72)';
    ctx.beginPath();
    for (const b of brush) {
        blob(b, b.r * 0.12, -b.r * 0.86, b.r * 0.36);
        if (b.lit) blob(b, b.r * 0.5, -b.r * 0.58, b.r * 0.28);
    }
    ctx.fill();
}

/* ---------- the pickup ---------- */

function roundBox(ctx, x0, y0, x1, y1, r) {
    ctx.moveTo(x0 + r, y0);
    ctx.lineTo(x1 - r, y0);
    ctx.quadraticCurveTo(x1, y0, x1, y0 + r);
    ctx.lineTo(x1, y1 - r);
    ctx.quadraticCurveTo(x1, y1, x1 - r, y1);
    ctx.lineTo(x0 + r, y1);
    ctx.quadraticCurveTo(x0, y1, x0, y1 - r);
    ctx.lineTo(x0, y0 + r);
    ctx.quadraticCurveTo(x0, y0, x0 + r, y0);
    ctx.closePath();
}

/**
 * An old farm pickup from behind, about one unit wide, standing on (0, 0). (vx, vy) is the road's vanishing
 * point in the same units: everything farther forward on the truck is pulled toward it.
 */
function drawPickup(ctx, vx, vy, frame) {
    const at = (x, y, k) => [x + (vx - x) * k, y + (vy - y) * k];
    const box = (x0, y0, x1, y1, r, k, fill) => {
        const [ax, ay] = at(x0, y0, k);
        const [bx, by] = at(x1, y1, k);
        ctx.fillStyle = fill;
        ctx.beginPath();
        roundBox(ctx, ax, ay, bx, by, r * (1 - k));
        ctx.fill();
    };
    // shadow, thrown back toward us by the low sun
    ctx.fillStyle = 'rgba(28, 10, 40, 0.5)';
    ctx.beginPath();
    poly(ctx, [at(-0.5, 0, 0.26), at(0.5, 0, 0.26), [0.52, 0.02], [0.66, 0.42], [-0.32, 0.42], [-0.5, 0.02]]);
    ctx.fill();
    // Solid parts are built like a loaf of bread: the same outline from front to back, so sides and roof join up.
    const loft = (k0, k1, steps, outline, fill) => {
        ctx.fillStyle = fill;
        ctx.beginPath();
        for (let i = 0; i <= steps; i += 1) {
            const k = lerp(k0, k1, i / steps);
            outline((x, y) => at(x, y, k));
            ctx.closePath();
        }
        ctx.fill();
    };
    const hump = (w, y0, y1, r) => (p) => {
        ctx.moveTo(...p(-w, y1));
        ctx.lineTo(...p(-w, y0 + r));
        ctx.quadraticCurveTo(...p(-w, y0), ...p(-w + r, y0));
        ctx.lineTo(...p(w - r, y0));
        ctx.quadraticCurveTo(...p(w, y0), ...p(w, y0 + r));
        ctx.lineTo(...p(w, y1));
    };
    const cabin = (p) => {
        ctx.moveTo(...p(-0.41, -0.3));
        ctx.lineTo(...p(-0.4, -0.66));
        ctx.lineTo(...p(-0.355, -0.88));
        ctx.quadraticCurveTo(...p(-0.33, -0.985), ...p(-0.2, -1));
        ctx.quadraticCurveTo(...p(0, -1.02), ...p(0.2, -1));
        ctx.quadraticCurveTo(...p(0.33, -0.985), ...p(0.355, -0.88));
        ctx.lineTo(...p(0.4, -0.66));
        ctx.lineTo(...p(0.41, -0.3));
    };
    const tint = (y0, y1, stops) => linear(ctx, 0, y0, 0, y1, stops);
    // headlights on the road ahead, then wheels, fenders and hood, the cab, and the low side of the bed
    const [lx, ly] = at(0, 0, 0.36);
    softEllipse(ctx, lx, ly, 0.6, 0.16, '255, 226, 160', 0.5);
    box(-0.47, -0.2, -0.33, 0, 0.03, 0.17, '#150d18');
    box(0.33, -0.2, 0.47, 0, 0.03, 0.17, '#150d18');
    loft(0.21, 0.145, 12, hump(0.49, -0.42, -0.13, 0.12), tint(-0.75, -0.2, [[0, '#d0453c'], [0.5, '#8a1f2e'], [1, '#4c1022']]));
    loft(0.21, 0.13, 7, hump(0.33, -0.63, -0.2, 0.12), tint(-0.95, -0.4, [[0, '#f0694a'], [1, '#8a1f2e']]));
    const back = 0.075;
    loft(0.135, back, 8, cabin, tint(-1.16, -0.55, [[0, '#ff8a5c'], [0.28, '#cf4038'], [0.42, '#7a1a2c'], [1, '#4c1022']]));
    ctx.fillStyle = tint(-1.1, -0.5, [[0, '#c6373a'], [1, '#8a1e2e']]);
    ctx.beginPath();
    cabin((x, y) => at(x, y, back));
    ctx.fill();
    ctx.strokeStyle = '#ffc487';
    ctx.lineWidth = 0.013;
    ctx.beginPath();
    ctx.moveTo(...at(-0.375, -0.79, back));
    ctx.lineTo(...at(-0.355, -0.88, back));
    ctx.quadraticCurveTo(...at(-0.33, -0.985, back), ...at(-0.2, -1, back));
    ctx.quadraticCurveTo(...at(0, -1.02, back), ...at(0.2, -1, back));
    ctx.quadraticCurveTo(...at(0.33, -0.985, back), ...at(0.355, -0.88, back));
    ctx.lineTo(...at(0.375, -0.79, back));
    ctx.stroke();
    fillPoly(ctx, [[-0.41, -0.18], [-0.41, -0.6], at(-0.41, -0.6, back), at(-0.41, -0.18, back)], '#641628');
    // back window: the sunset shines through, past a driver in a hat and a dog
    box(-0.275, -0.92, 0.275, -0.72, 0.07, back, '#2a1626');
    box(-0.258, -0.905, 0.258, -0.735, 0.058, back, tint(-1.05, -0.85, [[0, '#ffc07a'], [1, '#e8846a']]));
    ctx.fillStyle = '#2a1626';
    ctx.beginPath();
    const [hx, hy] = at(-0.12, -0.8, back);
    ctx.ellipse(hx, hy, 0.042, 0.052, 0, 0, TAU);
    ctx.ellipse(hx, hy - 0.026, 0.082, 0.013, 0, 0, TAU);
    roundBox(ctx, hx - 0.042, hy - 0.072, hx + 0.042, hy - 0.02, 0.018);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(hx, hy + 0.064, 0.078, 0.026, 0, 0, TAU);
    const [dx, dy] = at(0.13, -0.785 + Math.sin(frame * 0.07) * 0.004, back);
    ctx.ellipse(dx, dy, 0.034, 0.038, 0, 0, TAU);
    ctx.ellipse(dx - 0.034, dy + 0.012, 0.024, 0.015, 0.15, 0, TAU);
    ctx.ellipse(dx + 0.012, dy + 0.045, 0.05, 0.03, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(dx + 0.032, dy + 0.004, 0.015, 0.034, -0.25, 0, TAU);
    ctx.fill();
    // the bed and its far wall, then hay bales
    fillPoly(ctx, [[-0.42, -0.58], [0.42, -0.58], at(0.41, -0.58, 0.07), at(-0.41, -0.58, 0.07)], '#3a0f20');
    for (const [x0, x1, y0, k] of [[-0.36, -0.02, -0.72, 0.045], [0.0, 0.35, -0.69, 0.045], [-0.2, 0.17, -0.685, 0.012]]) {
        box(x0, y0, x1, -0.5, 0.03, k, '#b87a34');
        box(x0 + 0.01, y0, x1 - 0.01, y0 + 0.05, 0.025, k, '#ffd489');
        ctx.strokeStyle = '#7c4a24';
        ctx.lineWidth = 0.009;
        ctx.beginPath();
        for (const t of [0.28, 0.72]) {
            ctx.moveTo(...at(lerp(x0, x1, t), y0, k));
            ctx.lineTo(...at(lerp(x0, x1, t), -0.5, k));
        }
        ctx.stroke();
    }
    // rear wheels, then the round fenders
    box(-0.46, -0.24, -0.29, 0, 0.035, 0, '#17101c');
    box(0.29, -0.24, 0.46, 0, 0.035, 0, '#17101c');
    for (const side of [-1, 1]) {
        loft(0.055, 0.004, 10, (p) => {
            ctx.moveTo(...p(side * 0.38, -0.5));
            ctx.bezierCurveTo(...p(side * 0.5, -0.51), ...p(side * 0.545, -0.4), ...p(side * 0.545, -0.16));
            ctx.lineTo(...p(side * 0.38, -0.16));
        }, tint(-0.6, -0.2, [[0, '#ee6448'], [0.4, '#9c2430'], [1, '#541226']]));
        ctx.fillStyle = side < 0 ? '#b52c34' : '#9a2230';
        ctx.beginPath();
        ctx.moveTo(side * 0.38, -0.5);
        ctx.bezierCurveTo(side * 0.5, -0.51, side * 0.545, -0.4, side * 0.545, -0.16);
        ctx.lineTo(side * 0.38, -0.16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 186, 130, 0.8)';
        ctx.lineWidth = 0.011;
        ctx.beginPath();
        ctx.moveTo(side * 0.4, -0.5);
        ctx.bezierCurveTo(side * 0.5, -0.505, side * 0.54, -0.4, side * 0.543, -0.24);
        ctx.stroke();
    }
    // tailgate with a pressed panel, a bright top rail
    box(-0.41, -0.61, 0.41, -0.2, 0.035, 0, linear(ctx, 0, -0.61, 0, -0.2, [[0, '#d8413c'], [0.4, '#b02a34'], [1, '#75182a']]));
    box(-0.33, -0.525, 0.33, -0.29, 0.03, 0, '#8c1f2e');
    box(-0.32, -0.51, 0.32, -0.29, 0.03, 0, '#b93038');
    box(-0.415, -0.62, 0.415, -0.585, 0.017, 0, '#ffb27c');
    // bumper and plate
    box(-0.5, -0.225, 0.5, -0.14, 0.035, 0, linear(ctx, 0, -0.225, 0, -0.14, [[0, '#fff0da'], [0.35, '#c4a6b4'], [0.55, '#5c4562'], [1, '#c98f8a']]));
    box(-0.09, -0.215, 0.09, -0.135, 0.012, 0, '#f4e6cf');
    box(-0.06, -0.19, 0.06, -0.165, 0.005, 0, '#53709f');
    for (const side of [-1, 1]) {
        glow(ctx, side * 0.465, -0.33, 0.17, '255, 60, 50', 0.6);
        ctx.fillStyle = '#f4d8c4';
        ctx.beginPath();
        ctx.arc(side * 0.465, -0.33, 0.04, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ff3b36';
        ctx.beginPath();
        ctx.arc(side * 0.465, -0.33, 0.031, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#ffd0b0';
        ctx.beginPath();
        ctx.arc(side * 0.465 - 0.008, -0.338, 0.011, 0, TAU);
        ctx.fill();
    }
}

/* ---------- the flag ---------- */

/** Where a point (u along, v down) of the cloth is now, and how the folds catch the light. */
function makeCloth(flag, frame) {
    const { x, y, w, h } = flag;
    const t = frame * 0.045;
    const wave = (q) => 0.62 * Math.sin(q * 11 - t) + 0.28 * Math.sin(q * 18.5 - t * 1.55 + 1) + 0.14 * Math.sin(q * 5 - t * 0.6 + 2);
    const loose = (u) => Math.pow(clamp(u * 1.9, 0, 1), 0.8);
    const point = (u, v) => {
        const q = u + v * 0.2;
        const e = loose(u);
        const px = x + w * (u * 0.98 + 0.016 * e * Math.cos(q * 11 - t) + 0.02 * u * u * Math.sin(v * 3.1 - t * 0.7));
        return [px, y + h * (v + 0.075 * e * wave(q) + 0.1 * u * u - 0.03 * u * Math.sin(v * Math.PI))];
    };
    const light = (q) => clamp(((wave(q + 0.012) - wave(q - 0.012)) / 0.024 / 11) * loose(q), -1, 1);
    return { point, light };
}

function drawFlag(ctx, flag, frame) {
    const { x, y, w, h } = flag;
    const { point, light } = makeCloth(flag, frame);
    const N = 24;
    const band = (v0, v1, u1) => {
        const n = Math.ceil(N * u1);
        ctx.moveTo(...point(0, v0));
        for (let i = 1; i <= n; i += 1) ctx.lineTo(...point((i / n) * u1, v0));
        // down the free edge in small steps, so the stripes and the cloth end on the same curve
        const m = Math.round((v1 - v0) * 26);
        for (let i = 1; i < m; i += 1) ctx.lineTo(...point(u1, lerp(v0, v1, i / m)));
        for (let i = n; i >= 0; i -= 1) ctx.lineTo(...point((i / n) * u1, v1));
        ctx.closePath();
    };
    // The evening light is in the colors: cooler at the pole, warm at the free end toward the sun.
    const dye = (cool, warm) => linear(ctx, x, y, x + w, y + h, [[0, cool], [0.5, warm], [1, warm]]);
    // the whole cloth in white, then the seven red stripes, the blue field and its fifty stars
    ctx.fillStyle = dye('#d5cbe0', '#fff0dc');
    ctx.beginPath();
    band(0, 1, 1);
    ctx.fill();
    ctx.fillStyle = dye('#a81f42', '#d82f3a');
    ctx.beginPath();
    for (let s = 0; s < 13; s += 2) band(s / 13, (s + 1) / 13, 1);
    ctx.fill();
    ctx.fillStyle = '#1f2f74';
    ctx.beginPath();
    band(0, 7 / 13, 0.4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const r = 0.0308;
    for (let row = 0; row < 9; row += 1) {
        const n = row % 2 ? 5 : 6;
        for (let c = 0; c < n; c += 1) {
            const cu = ((c * 2 + (row % 2 ? 2 : 1)) / 12) * 0.4;
            const cv = ((row + 1) / 10) * (7 / 13);
            const [sx, sy] = point(cu, cv);
            for (let i = 0; i < 10; i += 1) {
                const a = -Math.PI / 2 + (i * Math.PI) / 5;
                const k = (i % 2 ? r * 0.4 : r) * h;
                const px = sx + Math.cos(a) * k;
                const py = sy + Math.sin(a) * k;
                if (i) ctx.lineTo(px, py);
                else ctx.moveTo(px, py);
            }
            ctx.closePath();
        }
    }
    ctx.fill();
    // Folds: the waves run along one slanted direction, so one gradient across them shades the whole cloth.
    const nx = 1 / w;
    const ny = 0.2 / h;
    const reach = 1.2 / (nx * nx + ny * ny);
    const shade = ctx.createLinearGradient(x, y, x + nx * reach, y + ny * reach);
    for (let i = 0; i <= 30; i += 1) {
        const k = light((i / 30) * 1.2);
        shade.addColorStop(i / 30, k > 0 ? `rgba(38, 10, 52, ${Math.pow(k, 0.85) * 0.62})` : `rgba(255, 226, 176, ${Math.pow(-k, 1.3) * 0.5})`);
    }
    ctx.beginPath();
    band(0, 1, 1);
    ctx.fillStyle = shade;
    ctx.fill();
}

function drawPole(ctx, flag, H) {
    const r = clamp(flag.w * 0.011, 1.6, 4);
    const x = flag.x - r;
    ctx.fillStyle = linear(ctx, x - r, 0, x + r, 0, [[0, '#4d4468'], [0.45, '#b9a4b4'], [0.8, '#ffe0b4'], [1, '#c98a78']]);
    ctx.fillRect(x - r, flag.y - r * 5, r * 2, H - flag.y + r * 5);
    ctx.fillStyle = '#e9ae4e';
    ctx.beginPath();
    ctx.arc(x, flag.y - r * 7, r * 2.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff0c4';
    ctx.beginPath();
    ctx.arc(x + r * 0.8, flag.y - r * 7.6, r * 0.9, 0, TAU);
    ctx.fill();
}

/* ---------- the eagle ---------- */

/** One feather from its root along `angle`: slim at the root, full past the middle, rounded at the tip. */
function feather(ctx, x, y, angle, length, width) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const p = (l, o) => [x + c * l * length - s * o * width, y + s * l * length + c * o * width];
    ctx.moveTo(...p(0, -0.3));
    ctx.bezierCurveTo(...p(0.4, -0.55), ...p(0.8, -0.5), ...p(1, -0.06));
    ctx.quadraticCurveTo(...p(1.015, 0.1), ...p(0.97, 0.2));
    ctx.bezierCurveTo(...p(0.8, 0.58), ...p(0.4, 0.52), ...p(0, 0.3));
    ctx.closePath();
}

/** The feathers of one wing (the right one, reaching along +x), in units of half the wingspan. */
function makeWing() {
    const primaries = [];
    for (let i = 0; i < 10; i += 1) {
        const t = i / 9;
        // from the innermost, pointing back, to the outermost, pointing along the wing: the open fingers
        primaries.push({
            x: lerp(0.5, 0.685, t), y: lerp(-0.12, -0.185, t), a: lerp(1.42, -0.1, Math.pow(t, 0.9)),
            l: 0.27 + 0.1 * Math.sin(Math.pow(t, 0.75) * Math.PI * 0.86), w: lerp(0.082, 0.05, t), t,
        });
    }
    const secondaries = [];
    for (let i = 0; i < 13; i += 1) {
        const t = i / 12;
        secondaries.push({ x: lerp(0.06, 0.52, t), y: lerp(-0.03, -0.1, t), a: lerp(1.72, 1.45, t), l: lerp(0.2, 0.26, Math.sin(t * Math.PI * 0.7)), w: 0.072, t });
    }
    const coverts = [];
    for (let row = 0; row < 3; row += 1) {
        const n = 15 - row;
        for (let i = 0; i < n; i += 1) {
            const t = (i + 0.5) / n;
            const lead = t < 0.65 ? lerp(-0.13, -0.235, t / 0.65) : lerp(-0.235, -0.19, (t - 0.65) / 0.35);
            coverts.push({ x: lerp(0.05, 0.69, t), y: lead + 0.09 - row * 0.034, a: lerp(1.7, 0.95, t * t), l: 0.095 - row * 0.012, w: 0.058, row });
        }
    }
    return { primaries, secondaries, coverts };
}

const FLIGHT = ['#38262d', '#493133'];
const COVERT = ['#5c3d38', '#4b302f', '#392428'];

function drawWing(ctx, wing) {
    const spread = (list, tones) => {
        tones.forEach((tone, k) => {
            ctx.fillStyle = tone;
            ctx.beginPath();
            list.forEach((f, i) => {
                if (i % tones.length === k) feather(ctx, f.x, f.y, f.a, f.l, f.w);
            });
            ctx.fill();
        });
        // pale shafts, and the sun through the thin trailing edges
        ctx.strokeStyle = 'rgba(214, 164, 132, 0.42)';
        ctx.lineWidth = 0.0045;
        ctx.beginPath();
        for (const f of list) {
            ctx.moveTo(f.x, f.y);
            ctx.lineTo(f.x + Math.cos(f.a) * f.l * 0.95, f.y + Math.sin(f.a) * f.l * 0.95);
        }
        ctx.stroke();
    };
    spread(wing.primaries, FLIGHT);
    spread(wing.secondaries, FLIGHT);
    // the arm of the wing under the small feathers
    ctx.fillStyle = COVERT[1];
    ctx.beginPath();
    ctx.moveTo(0, -0.15);
    ctx.bezierCurveTo(0.14, -0.15, 0.3, -0.235, 0.46, -0.24);
    ctx.bezierCurveTo(0.58, -0.24, 0.66, -0.215, 0.73, -0.19);
    ctx.bezierCurveTo(0.68, -0.13, 0.56, -0.08, 0.46, -0.08);
    ctx.lineTo(0, 0.03);
    ctx.fill();
    for (const row of [0, 1, 2]) {
        ctx.fillStyle = COVERT[row];
        ctx.strokeStyle = 'rgba(30, 14, 26, 0.5)';
        ctx.lineWidth = 0.004;
        ctx.beginPath();
        for (const f of wing.coverts) {
            if (f.row === row) feather(ctx, f.x, f.y, f.a, f.l, f.w);
        }
        ctx.fill();
        if (row === 2) ctx.stroke();
    }
    // gold along the leading edge
    ctx.strokeStyle = '#ffbe84';
    ctx.lineWidth = 0.011;
    ctx.beginPath();
    ctx.moveTo(0.07, -0.153);
    ctx.bezierCurveTo(0.16, -0.16, 0.3, -0.235, 0.46, -0.24);
    ctx.bezierCurveTo(0.58, -0.24, 0.66, -0.215, 0.73, -0.19);
    ctx.stroke();
}

/** A bald eagle soaring, seen from a little below: size is half its wingspan. */
function drawEagle(ctx, wing, x, y, size, frame) {
    const bank = -0.3 + Math.sin(frame * 0.011) * 0.09;
    // mostly gliding, with three slow wingbeats now and then
    const beat = Math.sin(frame * 0.085) * Math.pow(Math.max(0, Math.sin(frame * 0.0075 + 1.6)), 6);
    const lift = 0.1 + Math.sin(frame * 0.021) * 0.025 + beat * 0.34;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(bank);
    ctx.scale(size, size * 0.86);
    ctx.lineJoin = 'round';
    // white tail fan behind everything
    for (const layer of [0, 1]) {
        ctx.fillStyle = layer ? '#fff6ea' : '#d9c3cc';
        for (let i = 0; i < 6; i += 1) {
            const a = Math.PI / 2 + (i - 2.5) * (layer ? 0.17 : 0.2);
            ctx.beginPath();
            feather(ctx, (2.5 - i) * -0.004, 0.14, a, 0.27 - Math.abs(i - 2.5) * 0.008, 0.075);
            ctx.fill();
            ctx.strokeStyle = 'rgba(140, 100, 130, 0.4)';
            ctx.lineWidth = 0.004;
            ctx.stroke();
        }
    }
    for (const side of [-1, 1]) {
        ctx.save();
        const far = side > 0 ? 0.96 : 1;
        ctx.transform(side * (1 - Math.abs(lift) * 0.22) * far, -lift, 0, 1, side * 0.012, 0);
        drawWing(ctx, wing);
        ctx.restore();
    }
    // body: a full chest that narrows to the tail
    ctx.fillStyle = linear(ctx, -0.1, 0, 0.1, 0, [[0, '#6e4a3f'], [0.45, '#4a2f2f'], [1, '#2e1c25']]);
    ctx.beginPath();
    ctx.moveTo(0, -0.24);
    ctx.bezierCurveTo(0.075, -0.23, 0.105, -0.13, 0.1, -0.03);
    ctx.bezierCurveTo(0.095, 0.07, 0.06, 0.15, 0.035, 0.22);
    ctx.lineTo(-0.035, 0.22);
    ctx.bezierCurveTo(-0.06, 0.15, -0.095, 0.07, -0.1, -0.03);
    ctx.bezierCurveTo(-0.105, -0.13, -0.075, -0.23, 0, -0.24);
    ctx.fill();
    ctx.strokeStyle = 'rgba(190, 136, 108, 0.45)';
    ctx.lineWidth = 0.005;
    ctx.beginPath();
    for (let row = 0; row < 7; row += 1) {
        for (let i = -2; i <= 2; i += 1) {
            const fx = (i + (row % 2 ? 0.5 : 0)) * 0.032 * (1 - row * 0.07);
            const fy = -0.12 + row * 0.042;
            ctx.moveTo(fx - 0.012, fy);
            ctx.quadraticCurveTo(fx, fy + 0.022, fx + 0.012, fy);
        }
    }
    ctx.stroke();
    // feet tucked under the tail
    ctx.strokeStyle = '#f0ae38';
    ctx.lineCap = 'round';
    ctx.lineWidth = 0.02;
    ctx.beginPath();
    for (const side of [-1, 1]) {
        ctx.moveTo(side * 0.034, 0.13);
        ctx.lineTo(side * 0.03, 0.185);
    }
    ctx.stroke();
    ctx.lineWidth = 0.009;
    ctx.beginPath();
    for (const side of [-1, 1]) {
        for (const toe of [-1, 0, 1]) {
            ctx.moveTo(side * 0.03, 0.18);
            ctx.quadraticCurveTo(side * 0.03 + toe * 0.016, 0.2, side * 0.03 + toe * 0.012, 0.222);
        }
    }
    ctx.stroke();
    // white head, turned to show its profile; the neck ends in ragged feathers over the chest
    ctx.save();
    ctx.translate(0, -0.19);
    ctx.rotate(-0.3);
    ctx.fillStyle = linear(ctx, -0.07, 0, 0.07, 0, [[0, '#ffffff'], [0.6, '#fdeee2'], [1, '#cdb4c4']]);
    ctx.beginPath();
    ctx.moveTo(-0.078, 0.05);
    ctx.bezierCurveTo(-0.07, -0.02, -0.066, -0.07, -0.052, -0.1);
    ctx.bezierCurveTo(-0.035, -0.142, 0.03, -0.146, 0.05, -0.1);
    ctx.bezierCurveTo(0.066, -0.06, 0.07, -0.01, 0.078, 0.04);
    for (const [fx, fy] of [[0.052, 0.026], [0.04, 0.074], [0.02, 0.044], [0, 0.088], [-0.02, 0.046], [-0.042, 0.08], [-0.052, 0.036]]) ctx.lineTo(fx, fy);
    ctx.closePath();
    ctx.fill();
    // hooked yellow beak
    ctx.fillStyle = '#f7b733';
    ctx.beginPath();
    ctx.moveTo(-0.044, -0.112);
    ctx.bezierCurveTo(-0.05, -0.16, -0.075, -0.186, -0.108, -0.17);
    ctx.bezierCurveTo(-0.124, -0.16, -0.126, -0.142, -0.12, -0.126);
    ctx.bezierCurveTo(-0.11, -0.142, -0.098, -0.142, -0.09, -0.134);
    ctx.bezierCurveTo(-0.076, -0.118, -0.064, -0.1, -0.054, -0.088);
    ctx.fill();
    ctx.strokeStyle = '#a8681c';
    ctx.lineWidth = 0.005;
    ctx.beginPath();
    ctx.moveTo(-0.092, -0.138);
    ctx.quadraticCurveTo(-0.07, -0.122, -0.046, -0.098);
    ctx.stroke();
    // eye under a stern brow
    ctx.fillStyle = '#f2b32e';
    ctx.beginPath();
    ctx.arc(-0.026, -0.096, 0.0125, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1d1018';
    ctx.beginPath();
    ctx.arc(-0.028, -0.097, 0.0072, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#6d5160';
    ctx.lineWidth = 0.008;
    ctx.beginPath();
    ctx.moveTo(-0.046, -0.116);
    ctx.quadraticCurveTo(-0.022, -0.118, -0.004, -0.098);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
}

/* ---------- foreground meadow ---------- */

/** Wheat, grass and flowers: tall in the two corners, low in the middle where the dock sits. */
function makeMeadow(random, W, H, small) {
    const unit = clamp(H * 0.15, 90, 150) * (small ? 0.85 : 1);
    const rise = (x) => {
        const u = x / W;
        return clamp(0.26 + 0.98 * Math.pow(clamp(1 - u / 0.4, 0, 1), 1.1) + 0.55 * Math.pow(clamp((u - 0.8) / 0.2, 0, 1), 1.2), 0.26, 1.25);
    };
    const plant = (gap, lo, hi, extra = () => ({})) => {
        const list = [];
        for (let x = -8; x < W + 8; x += gap * (0.5 + random())) {
            list.push({ x, h: unit * rise(x) * lerp(lo, hi, random()), lean: (random() - 0.5) * 0.24, phase: x * 0.011 + random() * 0.7, ...extra(x) });
        }
        return list;
    };
    const flowers = plant(small ? 14 : 23, 0.36, 0.9, () => ({ kind: Math.floor(random() * 3), size: unit * (0.045 + random() * 0.045), turn: random() * TAU }));
    // flowers grow in loose patches with grass between them
    const patch = (f) => Math.sin(f.x * 0.027 + 1.3) + Math.sin(f.x * 0.061) * 0.7 > -0.55;
    // the ground itself ends in a ragged edge of short blades
    const turf = [];
    for (let x = 0; x < W; x += 5 + random() * 9) {
        const h = unit * rise(x);
        turf.push([x, H - h * (0.3 + random() * 0.08)], [x + 3 + (random() - 0.5) * 6, H - h * (0.42 + random() * random() * 0.34)]);
    }
    return { unit, turf, grass: plant(small ? 9 : 16, 0.35, 0.92), wheat: plant(small ? 15 : 23, 0.66, 1.14), flowers: flowers.filter(patch) };
}

const stemTip = (p, H, frame) => {
    const sway = p.lean + Math.sin(frame * 0.022 - p.phase) * 0.075 + Math.sin(frame * 0.051 - p.phase * 2.3) * 0.025;
    return [p.x + sway * p.h, H + 4 - p.h, sway];
};

function drawMeadow(ctx, meadow, W, H, frame, soil, shade) {
    ctx.fillStyle = soil;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (const [x, y] of meadow.turf) ctx.lineTo(x, y);
    ctx.lineTo(W, H);
    ctx.fill();
    // grass blades in three tones, dark behind and gold in front
    ['#3a1f45', '#6a3a48', '#b8743f'].forEach((tone, layer) => {
        const wide = 1.9 - layer * 0.35;
        ctx.fillStyle = tone;
        ctx.beginPath();
        meadow.grass.forEach((g, i) => {
            if (i % 3 !== layer) return;
            const [tx, ty] = stemTip(g, H, frame);
            ctx.moveTo(g.x - wide, H + 4);
            ctx.quadraticCurveTo(g.x - wide * 0.4, H - g.h * 0.55, tx, ty);
            ctx.quadraticCurveTo(g.x + wide * 0.6, H - g.h * 0.5, g.x + wide, H + 4);
        });
        ctx.fill();
    });
    // wheat: a thin stalk, then paired grains and whiskers along the bent tip
    ctx.strokeStyle = '#d99a4c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const heads = meadow.wheat.map((w) => {
        const [tx, ty, sway] = stemTip(w, H, frame);
        ctx.moveTo(w.x, H + 4);
        ctx.quadraticCurveTo(w.x, H - w.h * 0.5, tx, ty);
        return { x: tx, y: ty, a: -Math.PI / 2 + sway * 1.9, l: meadow.unit * 0.25 };
    });
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 220, 150, 0.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (const h of heads) {
        for (const off of [-0.26, 0.02, 0.26]) {
            ctx.moveTo(h.x + Math.cos(h.a) * h.l * 0.5, h.y + Math.sin(h.a) * h.l * 0.5);
            ctx.lineTo(h.x + Math.cos(h.a + off) * h.l * 1.55, h.y + Math.sin(h.a + off) * h.l * 1.55);
        }
    }
    ctx.stroke();
    for (const side of [-1, 1]) {
        ctx.fillStyle = side < 0 ? '#c67f36' : '#ffd27c';
        for (const h of heads) {
            ctx.beginPath();
            for (let i = 0; i < 4; i += 1) {
                const d = (i / 4) * h.l;
                const gx = h.x + Math.cos(h.a) * d;
                const gy = h.y + Math.sin(h.a) * d;
                const a = h.a + side * 0.5;
                const l = h.l * 0.37;
                const ox = Math.cos(a + side * 1.3) * l * 0.3;
                const oy = Math.sin(a + side * 1.3) * l * 0.3;
                ctx.moveTo(gx, gy);
                ctx.lineTo(gx + Math.cos(a) * l * 0.3 + ox, gy + Math.sin(a) * l * 0.3 + oy);
                ctx.lineTo(gx + Math.cos(a) * l * 0.65 + ox * 0.8, gy + Math.sin(a) * l * 0.65 + oy * 0.8);
                ctx.lineTo(gx + Math.cos(a) * l, gy + Math.sin(a) * l);
            }
            ctx.fill();
        }
    }
    // the stems sink into shade near the ground
    ctx.fillStyle = shade;
    ctx.fillRect(0, H - meadow.unit * 0.5, W, meadow.unit * 0.5);
    drawFlowers(ctx, meadow.flowers, H, frame);
}

function drawFlowers(ctx, flowers, H, frame) {
    ctx.strokeStyle = '#4d4a3c';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    const blooms = flowers.map((f) => {
        const [x, y, sway] = stemTip(f, H, frame);
        ctx.moveTo(f.x, H + 4);
        ctx.quadraticCurveTo(f.x, H - f.h * 0.5, x, y);
        return { ...f, x, y, sway };
    });
    ctx.stroke();
    // Every part of one color is painted together: a petal is [flower, dx, dy, rx, ry, turn] in flower sizes.
    const spots = (tone, list) => {
        ctx.fillStyle = tone;
        ctx.beginPath();
        for (const [f, dx, dy, rx, ry, turn] of list) {
            const r = f.size;
            const x = f.x + dx * r;
            const y = f.y + dy * r;
            ctx.moveTo(x + Math.cos(turn) * rx * r, y + Math.sin(turn) * rx * r);
            ctx.ellipse(x, y, rx * r, ry * r, turn, 0, TAU);
        }
        ctx.fill();
    };
    // the small ones are four-cornered: at this size nobody can tell, and there are hundreds of them
    const petals = (tone, list) => {
        ctx.fillStyle = tone;
        ctx.beginPath();
        for (const [f, dx, dy, rx, ry, turn] of list) {
            const x = f.x + dx * f.size;
            const y = f.y + dy * f.size;
            const ax = Math.cos(turn) * rx * f.size;
            const ay = Math.sin(turn) * rx * f.size;
            const bx = -Math.sin(turn) * ry * f.size;
            const by = Math.cos(turn) * ry * f.size;
            ctx.moveTo(x - ax, y - ay);
            ctx.lineTo(x + ax * 0.5 + bx, y + ay * 0.5 + by);
            ctx.lineTo(x + ax, y + ay);
            ctx.lineTo(x + ax * 0.5 - bx, y + ay * 0.5 - by);
        }
        ctx.fill();
    };
    const [poppies, daisies, lupines] = [0, 1, 2].map((kind) => blooms.filter((f) => f.kind === kind));
    // lupine: a spire of small bells, pale at the tip
    for (const [from, to, tone] of [[0, 3, '#3f5fc4'], [3, 6, '#6f93ee'], [6, 7, '#dfe8ff']]) {
        petals(tone, lupines.flatMap((f) => Array.from({ length: (to - from) * 3 }, (_, k) => {
            const i = from + Math.floor(k / 3);
            const side = (k % 3) - 1;
            const w = 0.64 - i * 0.066;
            return [f, f.sway * (i - 3) * 0.5 + side * w * 0.8, 1.5 - i * 0.56 + Math.abs(side) * 0.12, w * 0.6, 0.34, side < 0 ? Math.PI - 0.5 : side * 0.5];
        })));
    }
    // poppy: two petals at the sides, one behind, one in front, a dark heart
    spots('#b81f34', poppies.flatMap((f) => [[f, -0.5, -0.25, 0.85, 0.75, -0.4 + f.sway], [f, 0.5, -0.25, 0.85, 0.75, 0.4 + f.sway]]));
    spots('#f04a48', poppies.map((f) => [f, 0, -0.62, 0.8, 0.55, f.sway]));
    spots('#dd3340', poppies.map((f) => [f, 0, 0.22, 0.92, 0.58, f.sway]));
    spots('#2b1230', poppies.map((f) => [f, 0, -0.16, 0.26, 0.26, 0]));
    // daisy
    petals('#fff3e2', daisies.flatMap((f) => Array.from({ length: 10 }, (_, i) => {
        const a = f.turn + (i / 10) * TAU;
        return [f, Math.cos(a) * 0.66, Math.sin(a) * 0.56, 0.46, 0.21, a];
    })));
    spots('#f2a52e', daisies.map((f) => [f, 0, 0, 0.3, 0.26, 0]));
}

export default {
    create({ width: W, height: H }) {
        const random = rng(1776);
        const small = W < 700;
        const hz = Math.round(H * (small ? 0.62 : 0.6));
        const land = { W, H, hz, G: H - hz, vpx: W * 0.53, small };
        const sun = { x: W * 0.53, y: hz - H * 0.066, r: clamp(H * 0.036, 22, 40) };

        const stars = makeStars(random, W, H, { count: small ? 50 : 85, share: 0.36, maxSize: 1.1 });
        const clouds = makeClouds(random, W, hz, sun);
        const shells = makeShells(random, W, H, small);
        const range = makeRange(random, W, hz, H * 0.135, clamp(W * 0.092, 44, 132), sun.x);
        const u = small ? W * 1.55 : W;
        const butte = (x, w, h, far, spire) => makeButte(random, { x: W * x, base: hz + 2 + (1 - far) * H * 0.02, w: u * w, h: H * h, far, sunX: sun.x, spire });
        const buttes = small ? [
            butte(0.36, 0.05, 0.045, 0.62), butte(0.7, 0.06, 0.055, 0.6), butte(0.05, 0.13, 0.1, 0.34), butte(0.24, 0.035, 0.085, 0.4, true),
            butte(0.78, 0.045, 0.12, 0.3, true), butte(0.98, 0.17, 0.17, 0.14),
        ] : [
            butte(0.405, 0.055, 0.05, 0.66), butte(0.465, 0.018, 0.045, 0.66, true), butte(0.635, 0.07, 0.058, 0.62), butte(0.3, 0.075, 0.095, 0.44),
            butte(0.235, 0.022, 0.105, 0.42, true), butte(0.725, 0.032, 0.14, 0.34, true), butte(0.09, 0.13, 0.15, 0.26),
            butte(0.8, 0.055, 0.17, 0.24), butte(0.935, 0.13, 0.225, 0.1),
        ];
        const canyon = makeCanyon(random, land);
        const road = makeRoad(land);
        const brush = makeBrush(random, land, road, canyon);
        const swells = makeSwells(random, land);
        const wing = makeWing();
        const meadow = makeMeadow(random, W, H, small);
        const flagW = small ? W * 0.55 : clamp(W * 0.26, 220, 470);
        const flag = { x: small ? 20 : clamp(W * 0.034, 24, 70), y: small ? H * 0.17 : H * 0.15, w: flagW, h: flagW / 1.9 };
        const eagle = { x: W * (small ? 0.7 : 0.815), y: H * (small ? 0.42 : 0.31), size: small ? W * 0.25 : clamp(Math.min(W * 0.125, H * 0.2), 90, 230) };

        // Gradients that never change are made once, on the first frame.
        let paint = null;
        const mixPaint = (ctx) => ({
            plain: linear(ctx, 0, hz, 0, H, [[0, '#f7ae72'], [0.1, '#e58558'], [0.38, '#b8544e'], [0.72, '#7c3550'], [1, '#482347']]),
            water: linear(ctx, 0, hz, 0, H, [[0, '#ffe3a6'], [0.25, '#ffb98a'], [0.6, '#d8809a'], [1, '#6a6bb4']]),
            depth: linear(ctx, 0, hz, 0, H, [[0, 'rgba(250, 170, 120, 0.55)'], [0.22, 'rgba(240, 140, 110, 0.12)'], [0.6, 'rgba(60, 20, 70, 0.1)'], [1, 'rgba(40, 14, 60, 0.45)']]),
            tar: linear(ctx, 0, hz, 0, H, [[0, '#ffcf96'], [0.07, '#d9937c'], [0.3, '#8a5a70'], [1, '#3f2f52']]),
            haze: linear(ctx, 0, hz - H * 0.075, 0, hz + H * 0.05, [[0, 'rgba(255, 184, 120, 0)'], [0.55, 'rgba(255, 196, 132, 0.5)'], [1, 'rgba(255, 170, 110, 0)']]),
            shade: linear(ctx, 0, H - meadow.unit * 0.5, 0, H, [[0, 'rgba(38, 18, 50, 0)'], [1, 'rgba(38, 18, 50, 0.85)']]),
        });

        const drawTruck = (ctx, frame) => {
            // It drives from the bottom edge to the horizon, then the next one comes by.
            const t = ((((frame - 90) % 1560) + 1560) % 1560) / 1560;
            const s = 1.8 * Math.exp(-t * 4.1);
            const x = road.mid(s) + road.half * s * 0.47;
            const y = hz + land.G * s;
            const size = road.half * s * 0.74;
            const bounce = Math.sin(frame * 0.31) * 0.004;
            ctx.save();
            ctx.globalAlpha = clamp((1 - t) * 16, 0, 1);
            ctx.translate(x, y + bounce * size);
            ctx.scale(size, size);
            drawPickup(ctx, ((land.vpx - x) / size) * 0.8, (hz - y) / size, frame);
            ctx.restore();
        };

        return {
            draw(ctx, frame) {
                paint ??= mixPaint(ctx);
                skyGradient(ctx, W, hz + 4, [
                    [0, '#0b1036'], [0.24, '#1e2158'], [0.44, '#4a357c'], [0.62, '#93507f'], [0.77, '#dd7472'], [0.89, '#fba566'], [1, '#ffd58c'],
                ]);
                drawTwinkles(ctx, stars, frame);
                drawClouds(ctx, clouds, W, frame);
                drawFireworks(ctx, shells, frame, hz - H * 0.05);

                softEllipse(ctx, sun.x, sun.y, sun.r * 8.4, sun.r * 5.4, '255, 222, 146', 0.85);
                ctx.fillStyle = '#fff6d2';
                ctx.beginPath();
                ctx.arc(sun.x, sun.y, sun.r, 0, TAU);
                ctx.fill();

                drawRange(ctx, range);

                ctx.fillStyle = paint.plain;
                ctx.fillRect(0, hz, W, H - hz);
                for (const [list, tone] of swells) {
                    ctx.fillStyle = tone;
                    ctx.beginPath();
                    for (const pts of list) poly(ctx, pts);
                    ctx.fill();
                }
                for (const b of buttes) drawButte(ctx, b);
                ctx.fillStyle = paint.haze;
                ctx.globalAlpha = 0.85;
                ctx.fillRect(0, hz - H * 0.075, W, H * 0.125);
                ctx.globalAlpha = 1;

                drawCanyon(ctx, canyon, land, frame, paint.water, paint.depth);
                drawBrush(ctx, brush, sun.x);
                fillPoly(ctx, road.bed, 'rgba(226, 140, 92, 0.6)');
                fillPoly(ctx, road.tar, paint.tar);
                ctx.fillStyle = 'rgba(30, 16, 44, 0.12)';
                ctx.beginPath();
                for (const track of road.tracks) poly(ctx, track);
                ctx.fill();
                ctx.fillStyle = 'rgba(255, 232, 206, 0.75)';
                ctx.beginPath();
                for (const line of road.lines) poly(ctx, line);
                ctx.fill();
                ctx.fillStyle = '#ffc24e';
                ctx.beginPath();
                for (const dash of road.dashes) poly(ctx, dash);
                ctx.fill();
                drawTruck(ctx, frame);

                drawPole(ctx, flag, H);
                drawFlag(ctx, flag, frame);
                const ex = eagle.x + Math.sin(frame * 0.0061 + 2.2) * W * 0.022;
                const ey = eagle.y + Math.sin(frame * 0.0122 + 0.6) * H * 0.014;
                drawEagle(ctx, wing, ex, ey, eagle.size, frame);
                drawMeadow(ctx, meadow, W, H, frame, '#41233f', paint.shade);
            },
        };
    },
};
