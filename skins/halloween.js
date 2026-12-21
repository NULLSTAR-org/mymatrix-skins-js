/**
 * Halloween skin: a purple night over a hill with a haunted house, a crooked tree and a graveyard.
 * A harvest moon glows, bats flap across it, a witch flies by now and then, ghosts drift over the graves,
 * jack-o'-lanterns flicker, fog rolls along the ground, a spider bobs on its thread, and lightning flashes rarely.
 */

import { rng, TAU, skyGradient, makeStars, drawStars, makeHills, fillHills, hillY, glow, wrap } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 10,
    label: 'halloween',
    wallpaper: 'halloween night',
    font: 'nunito',
    palette: { bg: '#0B0412', bg2: '#2A0F3D', surface: '#160920', text: '#EFE6F7', accent: '#FF8A1F', accent2: '#B26BFA' },
};

const ORANGE = '255, 138, 31';
const MOON = '255, 214, 140';
const PURPLE = '168, 85, 247';
const SLIME = '185, 243, 90';
const INK = '#07020c';

function makeTree(random, x, y, size) {
    const branches = [];
    const grow = (bx, by, angle, length, depth) => {
        const ex = bx + Math.cos(angle) * length;
        const ey = by + Math.sin(angle) * length;
        branches.push({ bx, by, ex, ey, width: Math.max(1, depth * 1.6) });
        if (depth <= 0) return;
        const forks = depth > 3 ? 2 : 2 + Math.floor(random() * 2);
        for (let i = 0; i < forks; i += 1) {
            grow(ex, ey, angle + (random() - 0.5) * 1.3, length * (0.62 + random() * 0.15), depth - 1);
        }
    };
    grow(x, y, -Math.PI / 2 + (random() - 0.5) * 0.2, size, 5);
    return branches;
}

function makeBats(random, width, height, count) {
    return Array.from({ length: count }, () => ({
        x: random() * width,
        y: height * (0.08 + random() * 0.4),
        speed: 0.6 + random() * 1.4,
        size: 6 + random() * 10,
        phase: random() * TAU,
        wobble: 0.02 + random() * 0.03,
        dir: random() < 0.5 ? -1 : 1,
    }));
}

function drawBat(ctx, x, y, size, flap) {
    const wing = Math.sin(flap) * size * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - size * 0.5, y - wing - size * 0.2, x - size * 1.3, y - wing * 0.6);
    ctx.quadraticCurveTo(x - size * 0.9, y + size * 0.05, x - size * 0.75, y + size * 0.25);
    ctx.quadraticCurveTo(x - size * 0.45, y + size * 0.05, x - size * 0.2, y + size * 0.3);
    ctx.lineTo(x, y + size * 0.15);
    ctx.lineTo(x + size * 0.2, y + size * 0.3);
    ctx.quadraticCurveTo(x + size * 0.45, y + size * 0.05, x + size * 0.75, y + size * 0.25);
    ctx.quadraticCurveTo(x + size * 0.9, y + size * 0.05, x + size * 1.3, y - wing * 0.6);
    ctx.quadraticCurveTo(x + size * 0.5, y - wing - size * 0.2, x, y);
    ctx.fill();
    // Ears
    ctx.beginPath();
    ctx.moveTo(x - size * 0.12, y);
    ctx.lineTo(x - size * 0.16, y - size * 0.22);
    ctx.lineTo(x - size * 0.02, y - size * 0.05);
    ctx.lineTo(x + size * 0.02, y - size * 0.05);
    ctx.lineTo(x + size * 0.16, y - size * 0.22);
    ctx.lineTo(x + size * 0.12, y);
    ctx.fill();
}

function drawHouse(ctx, x, ground, w, frame, lights) {
    const h = w * 0.75;
    const top = ground - h;
    ctx.fillStyle = INK;
    // Main block, a tall tower with a pointed roof, and a crooked gable.
    ctx.fillRect(x, top, w, h);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.08, top);
    ctx.lineTo(x + w * 0.45, top - w * 0.38);
    ctx.lineTo(x + w * 1.05, top + w * 0.02);
    ctx.fill();
    const tx = x + w * 0.62;
    const tw = w * 0.3;
    ctx.fillRect(tx, top - w * 0.55, tw, w * 0.6);
    ctx.beginPath();
    ctx.moveTo(tx - tw * 0.2, top - w * 0.55);
    ctx.lineTo(tx + tw * 0.55, top - w * 1.05);
    ctx.lineTo(tx + tw * 1.2, top - w * 0.55);
    ctx.fill();
    // Chimney
    ctx.fillRect(x + w * 0.15, top - w * 0.3, w * 0.08, w * 0.22);
    // Windows, lit orange or ghostly green, flickering.
    for (const light of lights) {
        const on = Math.sin(frame * light.speed + light.phase) > -0.75;
        if (!on) continue;
        const wx = x + light.u * w;
        const wy = top + light.v * h - (light.tower ? w * 0.45 : 0);
        ctx.fillStyle = `rgba(${light.green ? SLIME : ORANGE}, ${0.75 + 0.25 * Math.sin(frame * 0.2 + light.phase)})`;
        ctx.fillRect(wx, wy, w * 0.09, w * 0.12);
        glow(ctx, wx + w * 0.045, wy + w * 0.06, w * 0.18, light.green ? SLIME : ORANGE, 0.25);
    }
}

function drawPumpkin(ctx, x, y, r, frame, phase) {
    ctx.save();
    const flicker = 0.75 + 0.25 * Math.sin(frame * 0.3 + phase) * Math.sin(frame * 0.13 + phase * 2);
    glow(ctx, x, y, r * 3.2, ORANGE, 0.28 * flicker);
    // Body: three overlapping lobes.
    ctx.fillStyle = '#d9600b';
    for (const dx of [-0.45, 0.45, 0]) {
        ctx.beginPath();
        ctx.ellipse(x + dx * r, y, r * (dx ? 0.62 : 0.7), r * 0.82, 0, 0, TAU);
        ctx.fill();
    }
    ctx.strokeStyle = 'rgba(90, 30, 0, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.3, r * 0.8, 0, 0, TAU);
    ctx.stroke();
    // Stem
    ctx.fillStyle = '#3d5a1a';
    ctx.fillRect(x - r * 0.08, y - r * 1.05, r * 0.16, r * 0.3);
    // Carved face, lit from inside.
    ctx.fillStyle = `rgba(255, 220, 90, ${flicker})`;
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + side * r * 0.42, y - r * 0.05);
        ctx.lineTo(x + side * r * 0.18, y - r * 0.05);
        ctx.lineTo(x + side * r * 0.3, y - r * 0.32);
        ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(x - r * 0.45, y + r * 0.18);
    ctx.quadraticCurveTo(x, y + r * 0.7, x + r * 0.45, y + r * 0.18);
    ctx.lineTo(x + r * 0.25, y + r * 0.3);
    ctx.lineTo(x + r * 0.12, y + r * 0.18);
    ctx.lineTo(x, y + r * 0.32);
    ctx.lineTo(x - r * 0.12, y + r * 0.18);
    ctx.lineTo(x - r * 0.25, y + r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function drawGhost(ctx, x, y, size, frame, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    glow(ctx, x, y, size * 1.8, '220, 230, 255', 0.18);
    ctx.fillStyle = 'rgba(240, 244, 255, 0.85)';
    ctx.beginPath();
    ctx.moveTo(x - size * 0.6, y + size * 0.7);
    ctx.lineTo(x - size * 0.6, y);
    ctx.arc(x, y, size * 0.6, Math.PI, 0);
    ctx.lineTo(x + size * 0.6, y + size * 0.7);
    // Wavy hem
    for (let i = 0; i < 4; i += 1) {
        const hx = x + size * 0.6 - (i + 0.5) * size * 0.3;
        const wave = Math.sin(frame * 0.12 + i) * size * 0.08;
        ctx.quadraticCurveTo(hx, y + size * (i % 2 ? 0.55 : 0.85) + wave, hx - size * 0.15, y + size * 0.7);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a0a24';
    ctx.beginPath();
    ctx.ellipse(x - size * 0.2, y - size * 0.05, size * 0.09, size * 0.13, 0, 0, TAU);
    ctx.ellipse(x + size * 0.2, y - size * 0.05, size * 0.09, size * 0.13, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y + size * 0.22, size * 0.08, size * 0.1, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
}

function drawWitch(ctx, x, y, size, dir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    ctx.lineWidth = size * 0.06;
    // Broom
    ctx.beginPath();
    ctx.moveTo(-size * 1.1, size * 0.15);
    ctx.lineTo(size * 0.9, -size * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size * 1.0, size * 0.14);
    ctx.lineTo(-size * 1.6, size * 0.0);
    ctx.lineTo(-size * 1.6, size * 0.35);
    ctx.closePath();
    ctx.fill();
    // Body, cape and hat
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, size * 0.1);
    ctx.lineTo(size * 0.1, -size * 0.55);
    ctx.lineTo(size * 0.35, size * 0.05);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(size * 0.1, -size * 0.5);
    ctx.quadraticCurveTo(-size * 0.6, -size * 0.45, -size * 0.85, -size * 0.1);
    ctx.lineTo(-size * 0.3, size * 0.05);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(size * 0.12, -size * 0.62, size * 0.14, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-size * 0.15, -size * 0.7);
    ctx.lineTo(size * 0.4, -size * 0.72);
    ctx.lineTo(size * 0.05, -size * 1.25);
    ctx.fill();
    ctx.restore();
}

export default {
    create({ width, height }) {
        const random = rng(31);
        const stars = makeStars(random, width, height, { count: 110, share: 0.55 });
        const far = makeHills(random, width, height * 0.76, height * 0.05, 60);
        const near = makeHills(random, width, height * 0.86, height * 0.03, 50);
        const moon = { x: width * 0.62, y: height * 0.24, r: Math.min(Math.max(height * 0.1, 46), 120) };
        const houseW = Math.min(Math.max(width * 0.09, 70), 150);
        const houseX = width * 0.12;
        const houseGround = hillY(far, houseX + houseW / 2) + 6;
        const lights = Array.from({ length: 6 }, (_, i) => ({
            u: [0.12, 0.42, 0.72, 0.12, 0.42, 0.72][i] + 0.05 * random(),
            v: i < 3 ? 0.18 : 0.55,
            tower: i === 2 && random() < 0.5,
            green: random() < 0.25,
            speed: 0.01 + random() * 0.04,
            phase: random() * TAU,
        }));
        lights.push({ u: 0.7, v: 0.22, tower: true, green: false, speed: 0.02, phase: 1 });
        const treeX = width * 0.88;
        const tree = makeTree(random, treeX, hillY(near, treeX) + 4, Math.min(height * 0.11, 110));
        const graveCount = Math.max(5, Math.round(width / 160));
        const graves = Array.from({ length: graveCount }, (_, i) => {
            const x = width * (0.3 + 0.45 * (i / (graveCount - 1))) + (random() - 0.5) * 30;
            return { x, ground: hillY(near, x) + 6, w: 16 + random() * 14, h: 22 + random() * 20, cross: random() < 0.3, tilt: (random() - 0.5) * 0.2 };
        });
        const pumpkins = [0.06, 0.24, 0.52, 0.7, 0.94].map((u) => {
            const x = width * u + (random() - 0.5) * 30;
            const r = 10 + random() * 10;
            return { x, y: height - 14 - r * 0.6 - random() * height * 0.04, r, phase: random() * TAU };
        });
        const bats = makeBats(random, width, height, Math.max(6, Math.round(width / 160)));
        const ghosts = Array.from({ length: 3 }, (_, i) => ({ u: 0.35 + i * 0.18, size: 18 + random() * 12, phase: random() * TAU }));
        const fog = Array.from({ length: 9 }, () => ({ x: random() * width, y: height * (0.82 + random() * 0.16), rx: 160 + random() * 220, ry: 18 + random() * 22, speed: 0.15 + random() * 0.35 }));
        const spider = { x: width * (0.03 + random() * 0.04), len: height * 0.16 };
        let flash = 0;

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#0b0414'], [0.55, '#2a0f3d'], [0.8, '#4a1a3a'], [1, '#12061a']]);
                drawStars(ctx, stars, frame, '255, 240, 220', 0.8);

                // Harvest moon
                glow(ctx, moon.x, moon.y, moon.r * 3, ORANGE, 0.22);
                ctx.fillStyle = `rgb(${MOON})`;
                ctx.beginPath();
                ctx.arc(moon.x, moon.y, moon.r, 0, TAU);
                ctx.fill();
                ctx.fillStyle = 'rgba(214, 150, 70, 0.35)';
                for (const [dx, dy, rr] of [[-0.3, -0.2, 0.18], [0.25, 0.15, 0.22], [-0.05, 0.4, 0.12], [0.35, -0.35, 0.1]]) {
                    ctx.beginPath();
                    ctx.arc(moon.x + dx * moon.r, moon.y + dy * moon.r, rr * moon.r, 0, TAU);
                    ctx.fill();
                }

                // A witch crosses the sky every 40 seconds or so, passing in front of the moon.
                const witchCycle = 2400;
                const wt = (frame % witchCycle) / 900;
                if (wt < 1) {
                    const wx = -80 + (width + 160) * wt;
                    const wy = moon.y + moon.r * 0.6 - Math.sin(wt * Math.PI) * moon.r * 1.2;
                    drawWitch(ctx, wx, wy, Math.min(26, moon.r * 0.35), 1);
                }

                // Bats
                ctx.fillStyle = INK;
                for (const bat of bats) {
                    bat.x = wrap(bat.x + bat.dir * bat.speed, width);
                    const y = bat.y + Math.sin(frame * bat.wobble + bat.phase) * 18;
                    drawBat(ctx, bat.x, y, bat.size, frame * 0.35 + bat.phase);
                }

                // Lightning, rarely: a pale flash that fades over a few frames.
                if (flash <= 0 && Math.random() < 0.0015) flash = 1;
                if (flash > 0) {
                    ctx.fillStyle = `rgba(220, 210, 255, ${0.22 * flash})`;
                    ctx.fillRect(0, 0, width, height);
                    flash -= 0.12;
                }

                // Far hill with the house, then the near hill with the tree and graves.
                fillHills(ctx, far, height, '#1a0826');
                drawHouse(ctx, houseX, houseGround, houseW, frame, lights);
                fillHills(ctx, near, height, '#0d0414');

                ctx.strokeStyle = INK;
                ctx.lineCap = 'round';
                for (const b of tree) {
                    ctx.lineWidth = b.width;
                    ctx.beginPath();
                    ctx.moveTo(b.bx, b.by);
                    ctx.lineTo(b.ex, b.ey);
                    ctx.stroke();
                }

                // Ghosts rise slowly from the graves, then fade.
                ghosts.forEach((ghost, i) => {
                    const cycle = 900;
                    const t = ((frame + i * 300 + ghost.phase * 100) % cycle) / cycle;
                    const x = width * ghost.u + Math.sin(frame * 0.01 + ghost.phase) * 40;
                    const y = height * 0.78 - t * height * 0.3;
                    const alpha = Math.sin(t * Math.PI) * 0.8;
                    drawGhost(ctx, x, y, ghost.size, frame, alpha);
                });

                for (const g of graves) {
                    ctx.save();
                    ctx.translate(g.x, g.ground);
                    ctx.rotate(g.tilt);
                    ctx.fillStyle = '#2b2236';
                    if (g.cross) {
                        ctx.fillRect(-g.w * 0.12, -g.h * 1.1, g.w * 0.24, g.h * 1.1);
                        ctx.fillRect(-g.w * 0.4, -g.h * 0.85, g.w * 0.8, g.w * 0.22);
                    } else {
                        ctx.beginPath();
                        ctx.moveTo(-g.w / 2, 0);
                        ctx.lineTo(-g.w / 2, -g.h + g.w / 2);
                        ctx.arc(0, -g.h + g.w / 2, g.w / 2, Math.PI, 0);
                        ctx.lineTo(g.w / 2, 0);
                        ctx.fill();
                        ctx.fillStyle = 'rgba(200, 180, 220, 0.25)';
                        ctx.fillRect(-g.w * 0.25, -g.h * 0.6, g.w * 0.5, 2);
                        ctx.fillRect(-g.w * 0.2, -g.h * 0.45, g.w * 0.4, 2);
                    }
                    ctx.restore();
                }

                // Fog drifting along the ground
                for (const f of fog) {
                    f.x = wrap(f.x + f.speed, width, f.rx);
                    const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.rx);
                    g.addColorStop(0, `rgba(${PURPLE}, 0.12)`);
                    g.addColorStop(1, `rgba(${PURPLE}, 0)`);
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.ellipse(f.x, f.y, f.rx, f.ry * 2, 0, 0, TAU);
                    ctx.fill();
                }

                for (const p of pumpkins) drawPumpkin(ctx, p.x, p.y, p.r, frame, p.phase);

                // A spider bobbing on its thread from the top-left.
                const drop = spider.len * (0.75 + 0.25 * Math.sin(frame * 0.02));
                ctx.strokeStyle = 'rgba(230, 220, 240, 0.35)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(spider.x, 0);
                ctx.lineTo(spider.x, drop);
                ctx.stroke();
                ctx.fillStyle = INK;
                ctx.strokeStyle = INK;
                ctx.lineWidth = 1.4;
                ctx.beginPath();
                ctx.arc(spider.x, drop + 6, 6, 0, TAU);
                ctx.arc(spider.x, drop - 1, 3.5, 0, TAU);
                ctx.fill();
                ctx.beginPath();
                for (let i = 0; i < 4; i += 1) {
                    for (const side of [-1, 1]) {
                        const k = Math.sin(frame * 0.1 + i) * 1.5;
                        ctx.moveTo(spider.x, drop + 3 + i * 2);
                        ctx.quadraticCurveTo(spider.x + side * 9, drop - 2 + i * 3 + k, spider.x + side * 12, drop + 6 + i * 3);
                    }
                }
                ctx.stroke();
                ctx.fillStyle = `rgba(${SLIME}, 0.9)`;
                ctx.fillRect(spider.x - 2, drop + 4, 1.5, 1.5);
                ctx.fillRect(spider.x + 0.5, drop + 4, 1.5, 1.5);
            },
        };
    },
};
