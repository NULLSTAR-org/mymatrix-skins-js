/**
 * Zombies skin: a graveyard at night under a sickly green moon, drawn from scratch.
 * Rags of cloud slide over the moon, crows flap across the sky, and a crypt and dead trees stand on the far hill.
 * On the near hill crooked tombstones and crosses lean behind an iron fence, and now and then a hand claws up out
 * of a grave, wiggles its fingers and sinks back. A slow horde shambles across the bottom, arms out, heads lolling,
 * green eyes glowing. Fog drifts along the ground, and every so often lightning splits the sky.
 * Everything is a function of the frame number, so a still frame (or a resize) always shows the same picture.
 */

import { rng, TAU, skyGradient, makeStars, drawStars, makeHills, fillHills, hillY, glow, wrap, clamp } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 160,
    label: 'zombies',
    wallpaper: 'zombie night',
    font: 'pixel',
    palette: { bg: '#070B06', bg2: '#1A2A12', surface: '#0D140B', text: '#E4F0D8', accent: '#8BE04E', accent2: '#D93A3A' },
};

const SLIME = '139, 224, 78';
const MOON = '206, 236, 150';
const BLOOD = '217, 58, 58';
const FOG = '150, 190, 130';
const INK = '#040703';
const STONE = '#26301f';
const DIRT = '#140f0a';
// A lightning strike every STRIKE_EVERY frames, the first at STRIKE_AT (well after the reduced-motion still frame).
const STRIKE_EVERY = 1100;
const STRIKE_AT = 700;
const BOLT_POINTS = 14;

function makeTree(random, x, y, size) {
    const branches = [];
    const grow = (bx, by, angle, length, depth) => {
        const ex = bx + Math.cos(angle) * length;
        const ey = by + Math.sin(angle) * length;
        branches.push({ bx, by, ex, ey, width: Math.max(1, depth * 1.4) });
        if (depth <= 0) return;
        const forks = depth > 3 ? 2 : 1 + Math.floor(random() * 3);
        for (let i = 0; i < forks; i += 1) {
            grow(ex, ey, angle + (random() - 0.5) * 1.5, length * (0.58 + random() * 0.18), depth - 1);
        }
    };
    grow(x, y, -Math.PI / 2 + (random() - 0.5) * 0.3, size, 5);
    return branches;
}

function drawTree(ctx, branches) {
    ctx.strokeStyle = INK;
    ctx.lineCap = 'round';
    for (const b of branches) {
        ctx.lineWidth = b.width;
        ctx.beginPath();
        ctx.moveTo(b.bx, b.by);
        ctx.lineTo(b.ex, b.ey);
        ctx.stroke();
    }
}

// A crow seen from below: a body with two bent wings that beat.
function drawCrow(ctx, x, y, size, flap, dir) {
    const lift = Math.sin(flap) * size * 0.55;
    ctx.beginPath();
    ctx.moveTo(x - size * 1.2, y - lift);
    ctx.quadraticCurveTo(x - size * 0.5, y - size * 0.35 - lift * 0.4, x, y);
    ctx.quadraticCurveTo(x + size * 0.5, y - size * 0.35 - lift * 0.4, x + size * 1.2, y - lift);
    ctx.quadraticCurveTo(x + size * 0.5, y - size * 0.05 - lift * 0.2, x, y + size * 0.18);
    ctx.quadraticCurveTo(x - size * 0.5, y - size * 0.05 - lift * 0.2, x - size * 1.2, y - lift);
    ctx.fill();
    // Head and beak on the leading side, a wedge of tail on the other.
    ctx.beginPath();
    ctx.ellipse(x + dir * size * 0.32, y + size * 0.05, size * 0.3, size * 0.12, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + dir * size * 0.6, y);
    ctx.lineTo(x + dir * size * 0.82, y + size * 0.06);
    ctx.lineTo(x + dir * size * 0.6, y + size * 0.12);
    ctx.moveTo(x - dir * size * 0.2, y);
    ctx.lineTo(x - dir * size * 0.6, y - size * 0.08);
    ctx.lineTo(x - dir * size * 0.6, y + size * 0.2);
    ctx.fill();
}

// A small crypt: steps, two columns, a pediment and a door left ajar with a green light inside.
function drawCrypt(ctx, x, ground, w, frame) {
    const h = w * 0.7;
    const top = ground - h;
    ctx.fillStyle = INK;
    ctx.fillRect(x - w * 0.08, ground - w * 0.06, w * 1.16, w * 0.12);
    ctx.fillRect(x, top, w, h);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.1, top + 1);
    ctx.lineTo(x + w * 0.5, top - w * 0.32);
    ctx.lineTo(x + w * 1.1, top + 1);
    ctx.fill();
    // A small cross on the roof
    ctx.fillRect(x + w * 0.48, top - w * 0.52, w * 0.04, w * 0.22);
    ctx.fillRect(x + w * 0.42, top - w * 0.46, w * 0.16, w * 0.04);
    const pulse = 0.55 + 0.25 * Math.sin(frame * 0.03) + 0.1 * Math.sin(frame * 0.17);
    const dx = x + w * 0.36;
    const dw = w * 0.28;
    const dy = top + h * 0.35;
    ctx.fillStyle = `rgba(${SLIME}, ${0.5 * pulse})`;
    ctx.fillRect(dx, dy, dw * 0.35, ground - dy);
    glow(ctx, dx + dw * 0.2, ground - h * 0.2, w * 0.45, SLIME, 0.18 * pulse);
    ctx.fillStyle = 'rgba(9, 14, 8, 0.95)';
    ctx.fillRect(dx + dw * 0.35, dy, dw * 0.65, ground - dy);
    // Columns
    ctx.fillStyle = '#0b1209';
    ctx.fillRect(x + w * 0.1, top + h * 0.1, w * 0.08, h * 0.9);
    ctx.fillRect(x + w * 0.82, top + h * 0.1, w * 0.08, h * 0.9);
}

function drawGrave(ctx, g) {
    ctx.save();
    ctx.translate(g.x, g.ground);
    ctx.rotate(g.tilt);
    ctx.fillStyle = STONE;
    if (g.kind === 'cross') {
        ctx.fillRect(-g.w * 0.11, -g.h * 1.15, g.w * 0.22, g.h * 1.15);
        ctx.fillRect(-g.w * 0.42, -g.h * 0.88, g.w * 0.84, g.w * 0.2);
    } else if (g.kind === 'slab') {
        ctx.fillRect(-g.w / 2, -g.h * 0.8, g.w, g.h * 0.8);
        ctx.beginPath();
        ctx.moveTo(-g.w / 2, -g.h * 0.8);
        ctx.lineTo(0, -g.h);
        ctx.lineTo(g.w / 2, -g.h * 0.8);
        ctx.fill();
    } else {
        ctx.beginPath();
        ctx.moveTo(-g.w / 2, 0);
        ctx.lineTo(-g.w / 2, -g.h + g.w / 2);
        ctx.arc(0, -g.h + g.w / 2, g.w / 2, Math.PI, 0);
        ctx.lineTo(g.w / 2, 0);
        ctx.fill();
        // A crack down from the top
        if (g.chip) {
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(g.w * 0.1, -g.h);
            ctx.lineTo(g.w * 0.22, -g.h * 0.82);
            ctx.lineTo(g.w * 0.08, -g.h * 0.7);
            ctx.lineTo(g.w * 0.18, -g.h * 0.58);
            ctx.stroke();
        }
    }
    // Moonlight catching the left edge, then the worn lettering.
    ctx.fillStyle = `rgba(${MOON}, 0.12)`;
    ctx.fillRect(-g.w / 2, -g.h * 0.75, 2, g.h * 0.75);
    if (g.kind !== 'cross') {
        ctx.fillStyle = 'rgba(190, 220, 160, 0.3)';
        if (g.rip) {
            ctx.font = `bold ${Math.round(g.w * 0.3)}px monospace`;
            ctx.textAlign = 'center';
            ctx.fillText('rip', 0, -g.h * 0.5);
        } else {
            ctx.fillRect(-g.w * 0.25, -g.h * 0.55, g.w * 0.5, 2);
            ctx.fillRect(-g.w * 0.18, -g.h * 0.42, g.w * 0.36, 2);
        }
    }
    ctx.restore();
    // The mound in front of it
    ctx.fillStyle = DIRT;
    ctx.beginPath();
    ctx.ellipse(g.x + g.w * 0.1, g.ground + 3, g.w * 0.9, g.w * 0.22, 0, Math.PI, TAU);
    ctx.fill();
}

// A hand clawing up out of the dirt: `rise` 0..1 is how far out it is, `curl` bends the fingers.
function drawHand(ctx, x, ground, size, rise, curl, lean) {
    if (rise <= 0) return;
    const out = rise * size * 1.6;
    ctx.save();
    ctx.translate(x, ground);
    ctx.rotate(lean);
    ctx.fillStyle = '#5d7046';
    ctx.strokeStyle = '#5d7046';
    ctx.lineCap = 'round';
    // Forearm in a torn sleeve, then the palm.
    ctx.fillRect(-size * 0.16, -out, size * 0.32, out);
    ctx.fillStyle = '#1f2618';
    ctx.fillRect(-size * 0.2, -out * 0.45, size * 0.4, out * 0.45);
    ctx.fillStyle = '#5d7046';
    ctx.beginPath();
    ctx.ellipse(0, -out - size * 0.12, size * 0.22, size * 0.26, 0, 0, TAU);
    ctx.fill();
    // Four fingers and a thumb, each in two joints, curling and stretching.
    ctx.lineWidth = Math.max(1.4, size * 0.09);
    for (let i = 0; i < 5; i += 1) {
        const thumb = i === 4;
        const base = thumb ? -0.9 : -0.35 + i * 0.23;
        const bx = Math.sin(base) * size * 0.2;
        const by = -out - size * 0.2 - Math.cos(base) * size * 0.12;
        const len = size * (thumb ? 0.26 : 0.34 + (i === 1 || i === 2 ? 0.06 : 0));
        const a1 = base - Math.PI / 2 + (thumb ? -0.4 : 0);
        const a2 = a1 + curl * (thumb ? 0.6 : 1.3);
        const mx = bx + Math.cos(a1) * len * 0.55;
        const my = by + Math.sin(a1) * len * 0.55;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(mx, my);
        ctx.lineTo(mx + Math.cos(a2) * len * 0.5, my + Math.sin(a2) * len * 0.5);
        ctx.stroke();
    }
    ctx.restore();
    // Clods of dirt thrown up around it
    ctx.fillStyle = DIRT;
    ctx.beginPath();
    ctx.ellipse(x, ground + 2, size * 0.75, size * 0.22, 0, Math.PI, TAU);
    ctx.fill();
}

// One shambler, feet at (x, y), `h` pixels tall, facing `dir`, `t` along its walk cycle.
function drawZombie(ctx, z, x, y, t, frame) {
    const h = z.h;
    const swing = Math.sin(t);
    const bob = Math.abs(Math.cos(t)) * h * 0.025;
    const hipX = 0;
    const hipY = -h * 0.46 + bob;
    const shX = h * 0.1 + z.lean * h;
    const shY = -h * 0.8 + bob;
    const headX = shX + h * 0.05;
    const headY = shY - h * 0.1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(z.dir, 1);
    ctx.fillStyle = z.color;
    ctx.strokeStyle = z.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Legs: the good one swings, the bad one drags stiffly behind.
    ctx.lineWidth = h * 0.07;
    const legs = [[swing * 0.38, 0.35 + Math.max(0, swing) * 0.5], [-swing * 0.16 - 0.12, 0.08]];
    for (const [angle, bend] of legs) {
        const kneeX = hipX + Math.sin(angle) * h * 0.24;
        const kneeY = hipY + Math.cos(angle) * h * 0.24;
        const footX = kneeX + Math.sin(angle - bend) * h * 0.23;
        const footY = Math.min(0, kneeY + Math.cos(angle - bend) * h * 0.23);
        ctx.beginPath();
        ctx.moveTo(hipX, hipY);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        ctx.lineTo(footX + h * 0.06, footY);
        ctx.stroke();
    }

    // Torso in a ragged shirt
    ctx.beginPath();
    ctx.moveTo(hipX - h * 0.09, hipY + h * 0.02);
    ctx.lineTo(shX - h * 0.1, shY);
    ctx.lineTo(shX + h * 0.09, shY + h * 0.01);
    ctx.lineTo(hipX + h * 0.1, hipY);
    ctx.lineTo(hipX + h * 0.05, hipY + h * 0.06);
    ctx.lineTo(hipX + h * 0.01, hipY + h * 0.02);
    ctx.lineTo(hipX - h * 0.04, hipY + h * 0.08);
    ctx.closePath();
    ctx.fill();

    // Arms out in front, bobbing out of step, one hanging lower.
    ctx.lineWidth = h * 0.055;
    for (let i = 0; i < 2; i += 1) {
        const sag = (i ? 0.18 : 0.02) + Math.sin(t * 0.5 + i * 1.7 + z.phase) * 0.08;
        const elbowX = shX + h * 0.17;
        const elbowY = shY + h * (0.02 + sag * 0.4);
        const handX = elbowX + h * 0.17;
        const handY = elbowY + h * sag * 0.6;
        ctx.beginPath();
        ctx.moveTo(shX - h * 0.02 * i, shY + h * 0.03);
        ctx.lineTo(elbowX, elbowY);
        ctx.lineTo(handX, handY);
        ctx.stroke();
        // Limp fingers
        ctx.lineWidth = h * 0.02;
        ctx.beginPath();
        for (let f = -1; f <= 1; f += 1) {
            ctx.moveTo(handX, handY);
            ctx.lineTo(handX + h * 0.05, handY + h * (0.03 + f * 0.015));
        }
        ctx.stroke();
        ctx.lineWidth = h * 0.055;
    }

    // Head lolling to one side, with a tuft of hair
    const loll = z.loll + Math.sin(t * 0.5 + z.phase) * 0.15;
    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(loll);
    ctx.beginPath();
    ctx.ellipse(headX - shX, headY - shY, h * 0.075, h * 0.09, 0, 0, TAU);
    ctx.fill();
    ctx.lineWidth = h * 0.012;
    ctx.beginPath();
    for (let k = 0; k < 3; k += 1) {
        const hx = headX - shX - h * (0.05 - k * 0.025);
        ctx.moveTo(hx, headY - shY - h * 0.075);
        ctx.lineTo(hx - h * 0.025, headY - shY - h * (0.1 + (k % 2) * 0.012));
    }
    ctx.stroke();
    // Eyes: two green points that flicker now and then.
    const blink = Math.sin(frame * 0.05 + z.phase * 3) > 0.97 ? 0.25 : 1;
    const ex = headX - shX + h * 0.035;
    const ey = headY - shY - h * 0.01;
    glow(ctx, ex, ey, h * 0.06, SLIME, 0.4 * blink * z.eyes);
    ctx.fillStyle = `rgba(200, 255, 150, ${blink * z.eyes})`;
    ctx.fillRect(ex - h * 0.03, ey - h * 0.008, h * 0.022, h * 0.016);
    ctx.fillRect(ex + h * 0.01, ey - h * 0.006, h * 0.022, h * 0.016);
    ctx.restore();
    ctx.restore();
}

// A flat, wide puff of fog drifting right, wrapping around the edges.
function fogPuff(ctx, f, frame, width, alpha) {
    const x = wrap(f.x + f.speed * frame, width, f.rx);
    ctx.save();
    ctx.translate(x, f.y);
    ctx.scale(1, (f.ry / f.rx) * 2);
    glow(ctx, 0, 0, f.rx, FOG, alpha);
    ctx.restore();
}

export default {
    create({ width, height }) {
        const random = rng(66);
        const small = Math.min(width, height);
        const stars = makeStars(random, width, height, { count: Math.round(60 + width / 14), share: 0.5, maxSize: 1.3 });
        const far = makeHills(random, width, height * 0.7, height * 0.05, 60);
        const near = makeHills(random, width, height * 0.79, height * 0.025, 50);
        const moon = { x: width * (width > height ? 0.7 : 0.66), y: height * (width > height ? 0.22 : 0.17), r: clamp(small * 0.11, 40, 110) };
        // Ragged clouds, each a few overlapping lobes, drifting past the moon at slightly different heights.
        const clouds = Array.from({ length: 5 }, () => {
            const rx = moon.r * (1.4 + random() * 1.6);
            return {
                x: random() * width,
                y: moon.y + (random() - 0.6) * moon.r * 2.6,
                rx,
                speed: 0.06 + random() * 0.1,
                lobes: Array.from({ length: 5 }, (_, k) => ({
                    dx: (k / 4 - 0.5) * rx,
                    dy: (random() - 0.7) * moon.r * 0.22,
                    rx: rx * (0.25 + random() * 0.25),
                    ry: moon.r * (0.1 + random() * 0.12),
                })),
            };
        });
        const cryptW = clamp(width * 0.08, 60, 130);
        const cryptX = width * (width > height ? 0.14 : 0.08);
        const cryptGround = hillY(far, cryptX + cryptW / 2) + 6;
        const trees = [
            makeTree(random, width * 0.93, hillY(far, width * 0.93) + 6, clamp(height * 0.1, 50, 100)),
            makeTree(random, width * 0.36, hillY(far, width * 0.36) + 6, clamp(height * 0.06, 32, 60)),
            makeTree(random, width * 0.03, hillY(near, width * 0.03) + 6, clamp(height * 0.13, 60, 130)),
        ];
        const graveCount = Math.max(6, Math.round(width / 120));
        const graves = Array.from({ length: graveCount }, (_, i) => {
            const x = width * (0.12 + 0.8 * (i / (graveCount - 1))) + (random() - 0.5) * 40;
            const w = clamp(small * 0.035, 14, 30) * (0.8 + random() * 0.5);
            const roll = random();
            return {
                x,
                ground: hillY(near, x) + 8,
                w,
                h: w * (1.3 + random() * 0.6),
                kind: roll < 0.3 ? 'cross' : roll < 0.5 ? 'slab' : 'round',
                tilt: (random() - 0.5) * 0.35,
                chip: random() < 0.4,
                rip: random() < 0.35 && w > 18,
            };
        });
        // Hands come up in front of a few of the graves, each on its own slow cycle.
        const hands = graves.filter((_, i) => i % 2 === 1).map((g, i) => ({
            x: g.x + g.w * (random() < 0.5 ? -0.9 : 1.1),
            ground: g.ground + 6,
            size: g.w * 1.1,
            cycle: 520 + Math.floor(random() * 380),
            offset: i * 230 + Math.floor(random() * 120),
            lean: (random() - 0.5) * 0.5,
        }));
        const fence = { from: width * 0.42, to: width * 0.74, gap: clamp(small * 0.018, 7, 13), h: clamp(small * 0.05, 18, 40) };
        const crows = Array.from({ length: Math.max(4, Math.round(width / 260)) }, () => ({
            x: random() * width,
            y: height * (0.06 + random() * 0.32),
            speed: 0.5 + random() * 0.9,
            size: 5 + random() * 7,
            phase: random() * TAU,
            dir: random() < 0.3 ? -1 : 1,
        }));
        // The horde: back rows small and dim, front rows big and dark, all shambling the same way.
        const zombieCount = Math.max(5, Math.round(width / 150));
        const groundTop = height * 0.8;
        const zombies = Array.from({ length: zombieCount }, () => {
            const depth = random();
            const h = clamp(Math.max(width * 0.1, height * 0.13), 60, 130) * (0.6 + depth * 0.55);
            const shade = Math.round(5 + (1 - depth) * 14);
            return {
                depth,
                x: random() * width,
                y: groundTop + 10 + depth * (height - groundTop - 24),
                h,
                speed: 0.18 + random() * 0.22,
                stride: 0.04 + random() * 0.03,
                phase: random() * TAU,
                lean: 0.02 + random() * 0.08,
                loll: (random() - 0.5) * 0.5,
                dir: 1,
                eyes: 0.5 + depth * 0.5,
                color: `rgb(${shade}, ${shade + 8 + Math.round(depth * 2)}, ${shade})`,
            };
        }).sort((a, b) => a.depth - b.depth);
        const fog = Array.from({ length: 10 }, (_, i) => ({
            x: random() * width,
            y: i >= 6 ? height * (0.9 + random() * 0.1) : height * (0.7 + random() * 0.14),
            rx: clamp(width * 0.18, 120, 280) * (0.7 + random() * 0.8),
            ry: 14 + random() * 22,
            speed: 0.1 + random() * 0.3,
            front: i >= 6,
        }));
        // Made once per context: the gradient doesn't change from frame to frame.
        let mist = null;
        let mistFor = null;
        const bolt = new Float32Array(BOLT_POINTS * 2);
        let boltFor = -1;


        return {
            draw(ctx, frame) {
                if (mistFor !== ctx) {
                    mistFor = ctx;
                    mist = ctx.createLinearGradient(0, groundTop - height * 0.04, 0, height);
                    mist.addColorStop(0, `rgba(${FOG}, 0)`);
                    mist.addColorStop(0.25, `rgba(${FOG}, 0.16)`);
                    mist.addColorStop(0.7, `rgba(${FOG}, 0.1)`);
                    mist.addColorStop(1, `rgba(${FOG}, 0.03)`);
                }
                skyGradient(ctx, width, height, [[0, '#030602'], [0.45, '#0c170a'], [0.72, '#1a2a12'], [1, '#070b06']]);
                drawStars(ctx, stars, frame, '210, 235, 190', 0.7);

                // Lightning: a bright double flicker, then a fade, with a jagged bolt down to the far hill.
                const since = frame - STRIKE_AT;
                const strike = since >= 0 ? Math.floor(since / STRIKE_EVERY) : -1;
                const local = since >= 0 ? since % STRIKE_EVERY : STRIKE_EVERY;
                const flash = local < 3 ? 1 : local < 6 ? 0.25 : local < 10 ? 0.8 : local < 30 ? 0.8 * (1 - (local - 10) / 20) : 0;
                if (flash > 0) {
                    if (boltFor !== strike) {
                        boltFor = strike;
                        const r = rng(1000 + strike * 7);
                        let bx = width * (0.1 + r() * 0.8);
                        // never through the moon
                        if (Math.abs(bx - moon.x) < moon.r * 1.6) bx = wrap(bx + width * 0.4, width, 0);
                        const end = hillY(far, bx);
                        for (let i = 0; i < BOLT_POINTS; i += 1) {
                            bolt[i * 2] = bx;
                            bolt[i * 2 + 1] = (end * i) / (BOLT_POINTS - 1);
                            bx += (r() - 0.5) * small * 0.07;
                        }
                    }
                    ctx.fillStyle = `rgba(200, 235, 190, ${0.28 * flash})`;
                    ctx.fillRect(0, 0, width, height);
                    if (local < 12) {
                        ctx.lineJoin = 'round';
                        for (const [lw, a] of [[7, 0.18], [2.2, 1]]) {
                            ctx.strokeStyle = `rgba(235, 255, 225, ${flash * a})`;
                            ctx.lineWidth = lw;
                            ctx.beginPath();
                            ctx.moveTo(bolt[0], bolt[1]);
                            for (let i = 1; i < BOLT_POINTS; i += 1) ctx.lineTo(bolt[i * 2], bolt[i * 2 + 1]);
                            ctx.stroke();
                        }
                    }
                }

                // The sickly moon, its blotches, and clouds sliding over it
                glow(ctx, moon.x, moon.y, moon.r * 3.4, SLIME, 0.2);
                ctx.fillStyle = `rgb(${MOON})`;
                ctx.beginPath();
                ctx.arc(moon.x, moon.y, moon.r, 0, TAU);
                ctx.fill();
                ctx.fillStyle = 'rgba(110, 150, 70, 0.35)';
                for (const [dx, dy, rr] of [[-0.32, -0.18, 0.2], [0.22, 0.2, 0.24], [-0.1, 0.45, 0.12], [0.38, -0.32, 0.11], [0.05, -0.05, 0.08]]) {
                    ctx.beginPath();
                    ctx.arc(moon.x + dx * moon.r, moon.y + dy * moon.r, rr * moon.r, 0, TAU);
                    ctx.fill();
                }
                ctx.fillStyle = 'rgba(9, 16, 8, 0.3)';
                for (const c of clouds) {
                    const x = wrap(c.x + c.speed * frame, width, c.rx);
                    for (const l of c.lobes) {
                        ctx.beginPath();
                        ctx.ellipse(x + l.dx, c.y + l.dy, l.rx, l.ry, 0, 0, TAU);
                        ctx.fill();
                    }
                }

                // Crows
                ctx.fillStyle = INK;
                for (const crow of crows) {
                    const x = wrap(crow.x + crow.dir * crow.speed * frame, width);
                    const y = crow.y + Math.sin(frame * 0.015 + crow.phase) * 14;
                    drawCrow(ctx, x, y, crow.size, frame * 0.22 + crow.phase, crow.dir);
                }

                // The far hill with the crypt and dead trees
                fillHills(ctx, far, height, '#0f180c');
                for (const f of fog) if (!f.front) fogPuff(ctx, f, frame, width, 0.1);
                drawCrypt(ctx, cryptX, cryptGround, cryptW, frame);
                drawTree(ctx, trees[0]);
                drawTree(ctx, trees[1]);

                // The near hill, the fence, the graves and the hands
                fillHills(ctx, near, height, '#080d07');
                ctx.fillStyle = INK;
                for (let x = fence.from; x <= fence.to; x += fence.gap) {
                    const g = hillY(near, x) + 6;
                    const lean = Math.sin(x * 0.05) * 2;
                    ctx.fillRect(x + lean, g - fence.h, 2, fence.h);
                    ctx.beginPath();
                    ctx.moveTo(x + lean - 2, g - fence.h);
                    ctx.lineTo(x + lean + 1, g - fence.h - 6);
                    ctx.lineTo(x + lean + 4, g - fence.h);
                    ctx.fill();
                }
                ctx.fillRect(fence.from, hillY(near, fence.from) + 6 - fence.h * 0.85, fence.to - fence.from, 2);
                ctx.fillRect(fence.from, hillY(near, fence.from) + 6 - fence.h * 0.25, fence.to - fence.from, 2);
                drawTree(ctx, trees[2]);
                for (const g of graves) drawGrave(ctx, g);
                for (const hand of hands) {
                    const t = ((frame + hand.offset) % hand.cycle) / hand.cycle;
                    // Up over the first fifth, clawing for a while, back down, then gone for the rest.
                    const rise = t < 0.18 ? t / 0.18 : t < 0.5 ? 1 : t < 0.62 ? 1 - (t - 0.5) / 0.12 : 0;
                    const curl = 0.5 + 0.5 * Math.sin(frame * 0.12 + hand.offset);
                    drawHand(ctx, hand.x, hand.ground, hand.size, rise, curl, hand.lean + Math.sin(frame * 0.05 + hand.offset) * 0.1);
                }

                // The horde, far to near, dark against a band of moonlit mist
                ctx.fillStyle = mist;
                ctx.fillRect(0, groundTop - height * 0.04, width, height - groundTop + height * 0.04);
                for (const z of zombies) {
                    const x = wrap(z.x + z.dir * z.speed * frame, width, z.h);
                    drawZombie(ctx, z, x, z.y, frame * z.stride + z.phase, frame);
                }

                // Fog in front, a red haze low down, and the last of the flash on top
                for (const f of fog) if (f.front) fogPuff(ctx, f, frame, width, 0.07);
                glow(ctx, width * 0.5, height * 1.1, Math.max(width, height) * 0.5, BLOOD, 0.06);
                if (flash > 0) {
                    ctx.fillStyle = `rgba(200, 235, 190, ${0.08 * flash})`;
                    ctx.fillRect(0, 0, width, height);
                }
            },
        };
    },
};
