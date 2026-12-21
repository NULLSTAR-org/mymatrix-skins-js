/**
 * America skin: a joyful Fourth-of-July night in red, white and blue.
 * Fireworks rise from behind a city skyline and burst across a navy sky (peonies, rings, golden willows
 * and two-color shells, with gravity, fading sparkle and drifting smoke). A big stars-and-stripes flag
 * waves on a pole at the left, the Statue of Liberty holds up a glowing torch at the right, a crowd watches
 * from the bottom edge with sparklers and little flags, and a bald eagle soars past now and then.
 */

import { rng, TAU, clamp, skyGradient, makeStars, drawStars, glow } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 60,
    label: 'america',
    wallpaper: 'fourth of july',
    font: 'serif',
    palette: { bg: '#040A1E', bg2: '#142452', surface: '#09122E', text: '#F4F6FB', accent: '#FF5A6A', accent2: '#7CC4FF' },
};

const RED = '255, 77, 94';
const WHITE = '255, 255, 255';
const BLUE = '96, 156, 255';
const GOLD = '255, 204, 96';
const SILVER = '214, 230, 255';
const SKYLINE = '#0a1430';
const CROWD = '#040817';
const STATUE = '#050b1c';

// Firework colors as ready strings, so the particles never build one per frame.
const SPARK = { red: `rgb(${RED})`, white: `rgb(${WHITE})`, blue: `rgb(${BLUE})`, gold: `rgb(${GOLD})`, silver: `rgb(${SILVER})` };
const SPARK_NAMES = Object.keys(SPARK);
const SHELLS = [
    { type: 'peony', colors: ['red'] },
    { type: 'peony', colors: ['blue'] },
    { type: 'peony', colors: ['white', 'red'] },
    { type: 'peony', colors: ['blue', 'white'] },
    { type: 'ring', colors: ['blue'] },
    { type: 'ring', colors: ['red'] },
    { type: 'ring', colors: ['white'] },
    { type: 'willow', colors: ['gold'] },
    { type: 'willow', colors: ['gold'] },
    { type: 'peony', colors: ['red', 'white', 'blue'] },
];
const GLOW = { red: RED, white: WHITE, blue: BLUE, gold: GOLD, silver: SILVER };

/** Five-point star outline around (x, y), radius r. */
function starPath(ctx, x, y, r) {
    for (let i = 0; i < 10; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 ? r * 0.42 : r;
        if (i === 0) ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        else ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
}

/** Skyline: a row of buildings with a few spires and lit windows. */
function makeSkyline(random, width, ground, height) {
    const buildings = [];
    const windows = [];
    let x = -10;
    while (x < width + 10) {
        const w = 22 + random() * 46;
        const h = height * (0.05 + random() * random() * 0.17);
        const spire = random() < 0.12;
        buildings.push({ x, w, h, spire, stepped: !spire && random() < 0.3 });
        for (let wy = ground - h + 8; wy < ground - 6; wy += 9) {
            for (let wx = x + 5; wx < x + w - 6; wx += 8) {
                if (random() < 0.22 && windows.length < 420) {
                    windows.push({ x: wx, y: wy, phase: random() * TAU, speed: random() < 0.15 ? 0.002 + random() * 0.004 : 0 });
                }
            }
        }
        x += w + 1 + random() * 4;
    }
    return { buildings, windows };
}

function drawSkyline(ctx, skyline, ground, frame) {
    ctx.fillStyle = SKYLINE;
    for (const b of skyline.buildings) {
        ctx.fillRect(b.x, ground - b.h, b.w, b.h);
        if (b.spire) {
            ctx.beginPath();
            ctx.moveTo(b.x + b.w * 0.2, ground - b.h);
            ctx.lineTo(b.x + b.w * 0.5, ground - b.h - b.w * 1.6);
            ctx.lineTo(b.x + b.w * 0.8, ground - b.h);
            ctx.fill();
        } else if (b.stepped) {
            ctx.fillRect(b.x + b.w * 0.2, ground - b.h - b.w * 0.25, b.w * 0.6, b.w * 0.25);
            ctx.fillRect(b.x + b.w * 0.4, ground - b.h - b.w * 0.55, b.w * 0.2, b.w * 0.3);
        }
    }
    // Windows: warm and steady, a few switch on and off slowly.
    ctx.fillStyle = 'rgba(255, 214, 140, 0.55)';
    for (const w of skyline.windows) {
        if (w.speed && Math.sin(frame * w.speed + w.phase) < -0.3) continue;
        ctx.fillRect(w.x, w.y, 3, 4);
    }
}

/** The flag: 13 stripes and a canton of 50 stars, cut into vertical slices that ride a traveling wave. */
function drawFlag(ctx, flag, frame) {
    const { x, top, w, h, slices } = flag;
    const t = frame * 0.055;
    const wave = (u) => (Math.sin(u * 5.2 - t) * 0.075 + Math.sin(u * 9.1 - t * 1.6) * 0.022) * h * Math.pow(u, 0.85);
    const sw = w / slices;
    const sh = h / 13;
    const cantonW = w * 0.4;
    const cantonH = sh * 7;
    for (let i = 0; i < slices; i += 1) {
        const u = i / slices;
        const sx = x + u * w;
        const dy = wave(u + 0.5 / slices);
        // Horizontal ripple: the slices bunch slightly where the cloth folds.
        for (let s = 0; s < 13; s += 1) {
            ctx.fillStyle = s % 2 ? '#F4F4F8' : '#D21F3C';
            ctx.fillRect(sx, top + dy + s * sh, sw + 0.7, sh + 0.5);
        }
        if (u * w < cantonW) {
            ctx.fillStyle = '#1C2F6E';
            ctx.fillRect(sx, top + dy, sw + 0.7, cantonH);
        }
        // Shading from the slope of the wave: folds turning away darken, folds facing us catch light.
        const slope = (wave(u + 1 / slices) - wave(u)) / sw;
        const shade = clamp(slope * 1.5, -0.3, 0.4);
        ctx.globalAlpha = Math.abs(shade);
        ctx.fillStyle = shade > 0 ? '#000814' : '#FFFFFF';
        ctx.fillRect(sx, top + dy, sw + 0.7, h + 0.5);
        ctx.globalAlpha = 1;
    }
    // Stars of the canton: 9 rows alternating 6 and 5.
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    const r = Math.max(1.1, sh * 0.32);
    for (let row = 0; row < 9; row += 1) {
        const n = row % 2 ? 5 : 6;
        for (let c = 0; c < n; c += 1) {
            const cu = ((c + (row % 2 ? 1 : 0.5)) / 6) * 0.4 * 0.96 + 0.008;
            const sy = top + wave(cu) + ((row + 0.75) / 10) * cantonH;
            starPath(ctx, x + cu * w, sy, r);
        }
    }
    ctx.fill();
}

/** Statue of Liberty silhouette on its pedestal; (x, ground) is the base center, s the total height. */
function drawLiberty(ctx, x, ground, s, frame) {
    ctx.save();
    ctx.translate(x, ground);
    ctx.scale(s, s);
    ctx.fillStyle = STATUE;
    // Pedestal: a wide footing, the tapered block, a cornice.
    ctx.fillRect(-0.2, -0.07, 0.4, 0.07);
    ctx.beginPath();
    ctx.moveTo(-0.14, -0.07);
    ctx.lineTo(-0.115, -0.38);
    ctx.lineTo(0.115, -0.38);
    ctx.lineTo(0.14, -0.07);
    ctx.fill();
    ctx.fillRect(-0.135, -0.4, 0.27, 0.025);
    ctx.fillRect(-0.105, -0.43, 0.21, 0.03);
    // Robe, falling in a long gown from the shoulders.
    ctx.beginPath();
    ctx.moveTo(-0.085, -0.43);
    ctx.quadraticCurveTo(-0.075, -0.6, -0.055, -0.77);
    ctx.lineTo(-0.035, -0.8);
    ctx.lineTo(0.04, -0.8);
    ctx.quadraticCurveTo(0.06, -0.62, 0.08, -0.43);
    ctx.fill();
    // Raised right arm and the torch.
    ctx.beginPath();
    ctx.moveTo(0.02, -0.79);
    ctx.lineTo(0.045, -0.97);
    ctx.lineTo(0.07, -0.965);
    ctx.lineTo(0.048, -0.775);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0.04, -0.975);
    ctx.lineTo(0.08, -0.975);
    ctx.lineTo(0.068, -0.995);
    ctx.lineTo(0.052, -0.995);
    ctx.fill();
    // Tablet held at the left side.
    ctx.save();
    ctx.translate(-0.06, -0.68);
    ctx.rotate(-0.25);
    ctx.fillRect(-0.025, -0.06, 0.05, 0.1);
    ctx.restore();
    // Head and the seven-ray crown.
    ctx.beginPath();
    ctx.arc(0, -0.83, 0.028, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = STATUE;
    ctx.lineWidth = 0.008;
    ctx.beginPath();
    for (let i = 0; i < 7; i += 1) {
        const a = -Math.PI + 0.25 + (i / 6) * (Math.PI - 0.5);
        ctx.moveTo(Math.cos(a) * 0.026, -0.845 + Math.sin(a) * 0.026);
        ctx.lineTo(Math.cos(a) * 0.065, -0.845 + Math.sin(a) * 0.065);
    }
    ctx.stroke();
    ctx.restore();
    // The flame, flickering gold.
    const fx = x + 0.06 * s;
    const fy = ground - 1.015 * s;
    const flicker = 0.85 + 0.15 * Math.sin(frame * 0.21) * Math.sin(frame * 0.077 + 1);
    glow(ctx, fx, fy, s * 0.16, GOLD, 0.35 * flicker);
    ctx.fillStyle = `rgba(255, 220, 120, ${flicker})`;
    ctx.beginPath();
    ctx.moveTo(fx - s * 0.013, fy + s * 0.02);
    ctx.quadraticCurveTo(fx - s * 0.018, fy - s * 0.005, fx + Math.sin(frame * 0.13) * s * 0.005, fy - s * 0.035 * flicker);
    ctx.quadraticCurveTo(fx + s * 0.018, fy - s * 0.005, fx + s * 0.013, fy + s * 0.02);
    ctx.fill();
}

/** Bald eagle in profile, facing +x (dir flips it): white head and tail, brown wings, a slow glide. */
function drawEagle(ctx, x, y, size, dir, frame) {
    const flap = Math.sin(frame * 0.09) * Math.max(0, Math.sin(frame * 0.013));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * size, size);
    // Far wing, then the body, then the near wing.
    ctx.fillStyle = '#2a1a0e';
    ctx.beginPath();
    ctx.moveTo(-0.1, -0.05);
    ctx.quadraticCurveTo(-0.2, -0.6 - flap * 0.4, -0.55, -0.85 - flap * 0.5);
    ctx.lineTo(-0.35, -0.4 - flap * 0.2);
    ctx.lineTo(0.1, -0.05);
    ctx.fill();
    ctx.fillStyle = '#3b2513';
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.42, 0.12, 0, 0, TAU);
    ctx.fill();
    // Tail fan
    ctx.fillStyle = '#F3F1EA';
    ctx.beginPath();
    ctx.moveTo(-0.38, -0.04);
    ctx.lineTo(-0.66, -0.12);
    ctx.lineTo(-0.68, 0.08);
    ctx.lineTo(-0.38, 0.05);
    ctx.fill();
    // Near wing with fingered primaries.
    ctx.fillStyle = '#4a2f18';
    ctx.beginPath();
    ctx.moveTo(-0.18, -0.02);
    const tipY = -0.5 - flap * 0.6;
    ctx.quadraticCurveTo(-0.2, tipY * 0.6, -0.2, tipY);
    for (let i = 0; i < 5; i += 1) {
        const fx = -0.2 + i * 0.09;
        ctx.lineTo(fx - 0.05, tipY - 0.12 + i * 0.02);
        ctx.lineTo(fx + 0.04, tipY + 0.02 + i * 0.015);
    }
    ctx.quadraticCurveTo(0.3, tipY * 0.4, 0.2, -0.02);
    ctx.fill();
    // White head and the hooked yellow beak.
    ctx.fillStyle = '#F3F1EA';
    ctx.beginPath();
    ctx.ellipse(0.42, -0.03, 0.13, 0.09, -0.15, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#F2B527';
    ctx.beginPath();
    ctx.moveTo(0.52, -0.06);
    ctx.quadraticCurveTo(0.66, -0.06, 0.64, 0.03);
    ctx.lineTo(0.53, 0.01);
    ctx.fill();
    ctx.fillStyle = '#0b0b0b';
    ctx.fillRect(0.45, -0.07, 0.025, 0.025);
    ctx.restore();
}

/** The crowd along the bottom edge: heads and shoulders, a few kids on shoulders, sparklers, little flags. */
function makeCrowd(random, width, height) {
    const ph = clamp(height * 0.055, 30, 54);
    const people = [];
    let x = -10;
    while (x < width + 10) {
        const kid = random() < 0.08;
        const r = random();
        people.push({
            x,
            size: ph * (0.82 + random() * 0.3),
            kid,
            phase: random() * TAU,
            sparkler: r < 0.1,
            flag: r >= 0.1 && r < 0.18,
            hat: random() < 0.1,
        });
        x += ph * (0.42 + random() * 0.25);
    }
    return { people, ph };
}

function drawCrowd(ctx, crowd, height, frame, random) {
    for (const p of crowd.people) {
        const bob = Math.sin(frame * 0.05 + p.phase) * p.size * 0.03;
        const base = height + p.size * 0.15;
        const headY = base - p.size + bob - (p.kid ? p.size * 0.55 : 0);
        const hr = p.size * 0.17;
        // Raised arm with a sparkler or a little flag.
        if (p.sparkler || p.flag) {
            const hx = p.x + p.size * 0.28;
            const hy = headY - p.size * 0.35 + Math.sin(frame * 0.08 + p.phase) * p.size * 0.06;
            ctx.strokeStyle = CROWD;
            ctx.lineWidth = p.size * 0.09;
            ctx.beginPath();
            ctx.moveTo(p.x + p.size * 0.18, headY + p.size * 0.35);
            ctx.lineTo(hx, hy);
            ctx.stroke();
            if (p.sparkler) {
                glow(ctx, hx, hy - p.size * 0.12, p.size * 0.45, GOLD, 0.25);
                ctx.strokeStyle = `rgba(${GOLD}, 0.9)`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                for (let i = 0; i < 6; i += 1) {
                    const a = random() * TAU;
                    const l = p.size * (0.06 + random() * 0.16);
                    ctx.moveTo(hx, hy - p.size * 0.12);
                    ctx.lineTo(hx + Math.cos(a) * l, hy - p.size * 0.12 + Math.sin(a) * l);
                }
                ctx.stroke();
            } else {
                const fw = p.size * 0.34;
                const fh = fw * 0.6;
                const sway = Math.sin(frame * 0.12 + p.phase) * fh * 0.15;
                for (let s = 0; s < 5; s += 1) {
                    ctx.fillStyle = s % 2 ? '#F4F4F8' : '#D21F3C';
                    ctx.fillRect(hx, hy + s * (fh / 5) + sway, fw, fh / 5 + 0.3);
                }
                ctx.fillStyle = '#1C2F6E';
                ctx.fillRect(hx, hy + sway, fw * 0.42, fh * 0.6);
            }
        }
        ctx.fillStyle = CROWD;
        if (p.kid) {
            // A grown-up underneath carrying the kid on their shoulders.
            ctx.beginPath();
            ctx.arc(p.x, base - p.size + bob, hr * 1.05, 0, TAU);
            ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.x, headY, hr * (p.kid ? 0.85 : 1), 0, TAU);
        ctx.fill();
        if (p.hat) ctx.fillRect(p.x - hr * 1.3, headY - hr * 0.55, hr * 2.6, hr * 0.4);
        ctx.beginPath();
        const sh = p.size * 0.36;
        const top = headY + hr * 1.1;
        ctx.moveTo(p.x - sh, base + 4);
        ctx.quadraticCurveTo(p.x - sh, top, p.x, top);
        ctx.quadraticCurveTo(p.x + sh, top, p.x + sh, base + 4);
        ctx.fill();
    }
}

export default {
    create({ width, height }) {
        const random = rng(1776);
        const fxRandom = rng(704);
        const stars = makeStars(random, width, height, { count: 140, share: 0.7, maxSize: 1.3 });
        const ground = height * 0.92;
        const skyline = makeSkyline(random, width, ground, height);
        const crowd = makeCrowd(random, width, height);

        const flagW = clamp(width * 0.15, 92, 230);
        const poleX = clamp(width * 0.05, 26, 80);
        const flag = { x: poleX + 3, top: clamp(height * 0.34, 150, height * 0.6), w: flagW, h: flagW * 0.53, slices: 40 };
        const libertyH = clamp(Math.min(height * 0.44, width * 0.62), 190, 400);
        const libertyX = width - Math.max(clamp(width * 0.09, 48, 150), libertyH * 0.2 + 6);

        // The fireworks: a fixed pool of particles and a few rockets, reused forever.
        const scale = clamp(Math.min(width, height) * 0.0058, 2.6, 5.4);
        const pool = Array.from({ length: 1400 }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, color: 'white', drag: 0.97, g: 0.03, trail: 3, size: 1.6, crackle: false, level: 0 }));
        const rockets = Array.from({ length: 4 }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, burstY: 0, shell: SHELLS[0] }));
        const flashes = Array.from({ length: 4 }, () => ({ life: 0, x: 0, y: 0, color: WHITE }));
        const smoke = Array.from({ length: 8 }, () => ({ life: 0, x: 0, y: 0, r: 0 }));
        let poolAt = 0;
        let nextLaunch = 8;
        let last = 0;

        const spawn = (x, y, vx, vy, life, color, drag, g, trail, size, crackle) => {
            const p = pool[poolAt];
            poolAt = (poolAt + 1) % pool.length;
            p.on = true;
            p.x = x; p.y = y; p.vx = vx; p.vy = vy;
            p.life = life; p.max = life;
            p.color = color; p.drag = drag; p.g = g; p.trail = trail; p.size = size; p.crackle = crackle;
        };

        const launch = () => {
            const rocket = rockets.find((r) => !r.on);
            if (!rocket) return;
            rocket.on = true;
            rocket.x = width * (0.2 + fxRandom() * 0.6);
            rocket.y = ground;
            rocket.burstY = height * (0.08 + fxRandom() * 0.32);
            rocket.vx = (fxRandom() - 0.5) * 0.8;
            rocket.vy = -Math.sqrt(2 * 0.06 * (ground - rocket.burstY)) - 0.3;
            rocket.shell = SHELLS[Math.floor(fxRandom() * SHELLS.length)];
        };

        const burst = (x, y, shell) => {
            const v = scale * (shell.type === 'willow' ? 0.85 : 1);
            const n = shell.type === 'ring' ? 64 : shell.type === 'willow' ? 90 : 110;
            const tilt = fxRandom() * Math.PI;
            const squash = 0.35 + fxRandom() * 0.5;
            for (let i = 0; i < n; i += 1) {
                const color = shell.colors[i % shell.colors.length];
                const a = shell.type === 'ring' ? (i / n) * TAU : fxRandom() * TAU;
                if (shell.type === 'ring') {
                    // An ellipse tilted in the sky, so the ring looks seen at an angle.
                    const ex = Math.cos(a) * v * (0.94 + fxRandom() * 0.12);
                    const ey = Math.sin(a) * v * squash * (0.94 + fxRandom() * 0.12);
                    spawn(x, y, ex * Math.cos(tilt) - ey * Math.sin(tilt), ex * Math.sin(tilt) + ey * Math.cos(tilt), 75 + fxRandom() * 20, color, 0.965, 0.025, 3.5, 2.4, false);
                } else if (shell.type === 'willow') {
                    const sp = v * (0.3 + 0.7 * Math.sqrt(fxRandom()));
                    spawn(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 140 + fxRandom() * 60, color, 0.975, 0.018, 8, 1.8, true);
                } else {
                    const sp = v * (0.35 + 0.65 * Math.sqrt(fxRandom()));
                    spawn(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 80 + fxRandom() * 35, color, 0.968, 0.03, 4, 2.4, fxRandom() < 0.35);
                }
            }
            const flash = flashes.find((f) => f.life <= 0) || flashes[0];
            flash.life = 1; flash.x = x; flash.y = y; flash.color = GLOW[shell.colors[0]];
            const puff = smoke.find((s) => s.life <= 0) || smoke[0];
            puff.life = 1; puff.x = x; puff.y = y; puff.r = scale * 22;
        };

        // One step of the physics; draw() runs it once a frame, or many times to catch up after a resize.
        const step = () => {
            nextLaunch -= 1;
            if (nextLaunch <= 0) {
                launch();
                if (fxRandom() < 0.3) launch();
                nextLaunch = 40 + Math.floor(fxRandom() * 70);
            }
            for (const r of rockets) {
                if (!r.on) continue;
                r.x += r.vx;
                r.y += r.vy;
                r.vy += 0.06;
                spawn(r.x, r.y, (fxRandom() - 0.5) * 0.3, 0.4 + fxRandom() * 0.3, 22 + fxRandom() * 12, 'gold', 0.96, 0.02, 2, 1.4, false);
                if (r.vy >= -0.4 || r.y <= r.burstY) {
                    r.on = false;
                    burst(r.x, r.y, r.shell);
                }
            }
            for (const p of pool) {
                if (!p.on) continue;
                p.vx *= p.drag;
                p.vy = p.vy * p.drag + p.g;
                p.x += p.vx;
                p.y += p.vy;
                p.life -= 1;
                if (p.life <= 0) p.on = false;
            }
            for (const f of flashes) if (f.life > 0) f.life -= 0.04;
            for (const s of smoke) {
                if (s.life <= 0) continue;
                s.life -= 0.004;
                s.r += 0.25;
                s.y -= 0.05;
                s.x += 0.12;
            }
        };

        const eagleSize = clamp(width * 0.034, 28, 54);

        return {
            draw(ctx, frame) {
                if (last === 0 && frame > 1) {
                    for (let i = 0; i < 200; i += 1) step();
                } else {
                    step();
                }
                last = frame;

                skyGradient(ctx, width, height, [[0, '#030716'], [0.45, '#0a1638'], [0.8, '#16295a'], [1, '#0b1430']]);
                drawStars(ctx, stars, frame, '230, 238, 255', 0.75);

                // Smoke left by the shells, lit faintly from below.
                for (const s of smoke) {
                    if (s.life <= 0) continue;
                    glow(ctx, s.x, s.y, s.r, '150, 160, 200', 0.07 * s.life);
                }
                // The sky lights up for a moment at each burst.
                for (const f of flashes) {
                    if (f.life <= 0) continue;
                    glow(ctx, f.x, f.y, scale * 70, f.color, 0.3 * f.life * f.life);
                }

                // A bald eagle glides across every 45 seconds or so, alternating direction.
                const cycle = 2700;
                const et = ((frame + 2100) % cycle) / 800;
                if (et < 1) {
                    const dir = Math.floor((frame + 2100) / cycle) % 2 ? -1 : 1;
                    const ex = dir > 0 ? -100 + (width + 200) * et : width + 100 - (width + 200) * et;
                    const ey = height * 0.2 + Math.sin(et * Math.PI * 2) * height * 0.04;
                    drawEagle(ctx, ex, ey, eagleSize, dir, frame);
                }

                // Fireworks: every live particle as a short streak. Streaks are grouped by color and by one of
                // five brightness levels, so the whole show costs a couple of dozen strokes a frame.
                ctx.lineCap = 'round';
                ctx.globalCompositeOperation = 'lighter';
                for (const p of pool) {
                    if (!p.on) continue;
                    const k = p.life / p.max;
                    let alpha = Math.min(1, k * 1.6);
                    if (p.crackle && k < 0.45 && fxRandom() < 0.5) alpha *= 0.25;
                    p.level = Math.ceil(alpha * 5);
                }
                for (const color of SPARK_NAMES) {
                    ctx.strokeStyle = SPARK[color];
                    for (let level = 1; level <= 5; level += 1) {
                        ctx.globalAlpha = level / 5;
                        ctx.lineWidth = 0.9 + level * 0.32;
                        ctx.beginPath();
                        let any = false;
                        for (const p of pool) {
                            if (!p.on || p.level !== level || p.color !== color) continue;
                            ctx.moveTo(p.x - p.vx * p.trail, p.y - p.vy * p.trail);
                            ctx.lineTo(p.x, p.y);
                            any = true;
                        }
                        if (any) ctx.stroke();
                    }
                }
                ctx.globalAlpha = 1;
                ctx.globalCompositeOperation = 'source-over';
                ctx.fillStyle = SPARK.white;
                for (const r of rockets) {
                    if (!r.on) continue;
                    ctx.beginPath();
                    ctx.arc(r.x, r.y, 2.2, 0, TAU);
                    ctx.fill();
                }

                // The city, Liberty, the flag on its pole, and the crowd in front.
                drawSkyline(ctx, skyline, ground, frame);
                ctx.fillStyle = SKYLINE;
                ctx.fillRect(0, ground - 1, width, height - ground + 1);
                drawLiberty(ctx, libertyX, ground + 2, libertyH, frame);

                ctx.fillStyle = '#8a93a8';
                ctx.fillRect(poleX - 1.5, flag.top - 6, 3, height - flag.top + 6);
                ctx.fillStyle = `rgb(${GOLD})`;
                ctx.beginPath();
                ctx.arc(poleX, flag.top - 9, 4.5, 0, TAU);
                ctx.fill();
                drawFlag(ctx, flag, frame);

                drawCrowd(ctx, crowd, height, frame, fxRandom);
            },
        };
    },
};
