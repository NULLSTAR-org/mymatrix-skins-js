/**
 * The dune skin: a desert planet at dusk, drawn from scratch. Layers of dunes roll away under an amber sky with
 * two moons, sand blows across in long streaks and the air glints with spice. Far off, now and then, a giant
 * sandworm breaches, its round toothed mouth rising out of the sand before it sinks back, and a dragonfly-winged
 * aircraft beats its wings across the sky.
 */

import { rng, TAU, glow, skyGradient, makeStars, drawStars, makeHills, fillHills, hillY, wrap, clamp } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 150,
    label: 'dune',
    wallpaper: 'desert planet',
    font: 'serif',
    palette: { bg: '#1E1530', bg2: '#6B3A3A', surface: '#24161A', text: '#F6E7D0', accent: '#F2B46B', accent2: '#78BEFF' },
};

const WORM_EVERY = 1100;
const WORM_FOR = 420;
const FLYER_EVERY = 900;
const FLYER_FOR = 520;

// The sandworm rising at (x, y), `r` wide, `rise` from 0 (under the sand) to 1 (fully up): a ringed body
// that bends over as it climbs, its round toothed mouth facing the viewer at the top.
function drawWorm(ctx, x, y, r, rise, frame) {
    const up = r * 3.4 * rise;
    const lean = r * 1.1 * rise;
    // the body's middle line, from the sand to the mouth
    const at = (t) => [x + lean * t * t + Math.sin(frame * 0.02 + t * 3) * r * 0.06, y - up * t];
    const width = (t) => r * (1.05 - 0.15 * t);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - r * 4, y - up - r * 3, r * 8, up + r * 3);
    ctx.clip();
    const body = ctx.createLinearGradient(x - r, 0, x + r + lean, 0);
    body.addColorStop(0, '#2E1E14');
    body.addColorStop(0.45, '#7A5A40');
    body.addColorStop(1, '#3A2618');
    ctx.fillStyle = body;
    ctx.beginPath();
    for (let i = 0; i <= 12; i += 1) {
        const [px, py] = at(i / 12);
        if (i === 0) ctx.moveTo(px - width(0), py + 2);
        else ctx.lineTo(px - width(i / 12), py);
    }
    for (let i = 12; i >= 0; i -= 1) {
        const [px, py] = at(i / 12);
        ctx.lineTo(px + width(i / 12), py + (i ? 0 : 2));
    }
    ctx.closePath();
    ctx.fill();
    // its rings
    ctx.strokeStyle = 'rgba(25, 14, 8, 0.55)';
    ctx.lineWidth = Math.max(1, r * 0.06);
    for (let i = 1; i < 10; i += 1) {
        const t = i / 10;
        const [px, py] = at(t);
        ctx.beginPath();
        ctx.moveTo(px - width(t), py);
        ctx.quadraticCurveTo(px, py + r * 0.18, px + width(t), py);
        ctx.stroke();
    }
    // the mouth: a flared rim, a dark throat, and rings of teeth, opening as it rises
    const [mx, my] = at(1);
    const open = clamp(rise * 1.3 - 0.3, 0, 1);
    const rim = r * 1.25;
    ctx.fillStyle = '#8A6A4C';
    ctx.beginPath();
    ctx.ellipse(mx, my, rim, rim * 0.5, 0.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#140804';
    ctx.beginPath();
    ctx.ellipse(mx, my, rim * 0.82 * open, rim * 0.4 * open, 0.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#EADCC0';
    for (const [ring, count] of [[0.8, 22], [0.55, 16]]) {
        for (let i = 0; i < count; i += 1) {
            const a = (i / count) * TAU + frame * 0.002 * (ring > 0.6 ? 1 : -1);
            const tx = mx + Math.cos(a) * rim * ring * open;
            const ty = my + Math.sin(a) * rim * 0.48 * ring * open;
            ctx.beginPath();
            ctx.moveTo(tx - r * 0.04, ty);
            ctx.lineTo(tx + r * 0.04, ty);
            ctx.lineTo(mx + Math.cos(a) * rim * (ring - 0.2) * open, my + Math.sin(a) * rim * 0.48 * (ring - 0.2) * open);
            ctx.closePath();
            ctx.fill();
        }
    }
    ctx.restore();
    // sand pouring off and a spray around its base
    ctx.fillStyle = 'rgba(214, 160, 96, 0.55)';
    for (let i = 0; i < 30; i += 1) {
        const a = (i / 30) * Math.PI;
        const h = Math.abs(Math.sin(frame * 0.05 + i)) * r * 0.9 * rise;
        ctx.fillRect(x + Math.cos(a) * r * 1.6 - 1.5, y - h, 3, 3);
    }
}

// The aircraft: a long body with two pairs of beating wings, flying right to left, `s` long.
function drawFlyer(ctx, x, y, s, frame) {
    const beat = Math.sin(frame * 0.9);
    ctx.fillStyle = '#2B2018';
    ctx.beginPath();
    ctx.ellipse(x, y, s / 2, s * 0.09, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + s * 0.3, y - s * 0.02, s * 0.35, s * 0.04);
    ctx.fillStyle = 'rgba(60, 45, 35, 0.55)';
    for (const off of [-0.15, 0.12]) {
        for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.ellipse(x + off * s, y + side * s * 0.22 * beat, s * 0.32, s * 0.06, side * beat * 0.15, 0, TAU);
            ctx.fill();
        }
    }
}

export default {
    create({ width, height }) {
        const random = rng(10191);
        const portrait = height > width;
        const stars = makeStars(random, width, height, { count: 70, share: 0.35 });
        const layers = [
            { base: height * 0.62, amp: height * 0.05, step: 60, color: '#C9803F' },
            { base: height * 0.7, amp: height * 0.06, step: 50, color: '#9C5626' },
            { base: height * 0.8, amp: height * 0.06, step: 40, color: '#6E3A17' },
            { base: height * 0.92, amp: height * 0.05, step: 36, color: '#3F2210' },
        ].map((layer) => ({ ...layer, points: makeHills(random, width, layer.base, layer.amp, layer.step) }));
        const streaks = Array.from({ length: 50 }, () => ({
            x: random() * width,
            y: height * (0.55 + random() * 0.45),
            len: 20 + random() * 90,
            speed: 1.5 + random() * 3,
            alpha: 0.08 + random() * 0.15,
        }));
        const spice = Array.from({ length: 80 }, () => ({ x: random() * width, y: height * (0.3 + random() * 0.6), speed: 0.2 + random() * 0.5, phase: random() * TAU }));
        const moonR = Math.min(width, height) * 0.05;
        const wormR = Math.min(width, height) * (portrait ? 0.1 : 0.075);

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#1E1530'], [0.3, '#6B3A3A'], [0.5, '#D9894A'], [0.62, '#F2B46B'], [1, '#F2B46B']]);
                drawStars(ctx, stars, frame, '255, 235, 210', 0.5);
                // the sun just set: a glow on the horizon; and the two moons
                glow(ctx, width * 0.5, height * 0.6, Math.max(width, height) * 0.5, '255, 200, 120', 0.4);
                const m1x = width * (portrait ? 0.72 : 0.78);
                const m1y = height * 0.16;
                glow(ctx, m1x, m1y, moonR * 3, '255, 240, 220', 0.25);
                ctx.fillStyle = '#F4E7D2';
                ctx.beginPath();
                ctx.arc(m1x, m1y, moonR, 0, TAU);
                ctx.fill();
                ctx.fillStyle = 'rgba(180, 160, 140, 0.4)';
                ctx.beginPath();
                ctx.arc(m1x - moonR * 0.3, m1y - moonR * 0.2, moonR * 0.25, 0, TAU);
                ctx.arc(m1x + moonR * 0.35, m1y + moonR * 0.3, moonR * 0.18, 0, TAU);
                ctx.fill();
                const m2x = m1x - moonR * 3.2;
                const m2y = m1y + moonR * 1.6;
                ctx.fillStyle = '#E6CDB0';
                ctx.beginPath();
                ctx.arc(m2x, m2y, moonR * 0.55, 0, TAU);
                ctx.fill();

                // the aircraft, crossing high now and then
                const flyAt = frame % FLYER_EVERY;
                if (flyAt < FLYER_FOR) {
                    const t = flyAt / FLYER_FOR;
                    const s = Math.min(width, height) * 0.09;
                    drawFlyer(ctx, width * (1.1 - t * 1.2), height * (0.28 + Math.sin(t * TAU) * 0.03), s, frame);
                }

                // the dunes, far to near; the worm breaches behind the second row
                fillHills(ctx, layers[0].points, height, layers[0].color);
                // offset so the reduced-motion still (frame 420) catches it half out of the sand
                const wormAt = (frame + 890) % WORM_EVERY;
                if (wormAt < WORM_FOR) {
                    const rise = Math.sin((wormAt / WORM_FOR) * Math.PI);
                    const wx = width * (portrait ? 0.35 : 0.28);
                    drawWorm(ctx, wx, hillY(layers[1].points, wx) + wormR * 0.2, wormR, rise, frame);
                }
                for (let i = 1; i < layers.length; i += 1) {
                    fillHills(ctx, layers[i].points, height, layers[i].color);
                    // a lit crest on each dune
                    ctx.strokeStyle = 'rgba(255, 210, 150, 0.25)';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    layers[i].points.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
                    ctx.stroke();
                }

                // blowing sand and the glint of spice
                for (const s of streaks) {
                    const x = wrap(s.x + frame * s.speed, width, 100);
                    ctx.fillStyle = `rgba(255, 220, 170, ${s.alpha})`;
                    ctx.fillRect(x, s.y + Math.sin(frame * 0.02 + s.x) * 4, s.len, 1);
                }
                for (const p of spice) {
                    const a = 0.2 + 0.6 * Math.max(0, Math.sin(frame * 0.05 + p.phase));
                    ctx.fillStyle = `rgba(120, 190, 255, ${a * 0.6})`;
                    ctx.fillRect(wrap(p.x + frame * p.speed, width, 10), p.y + Math.sin(frame * 0.01 + p.phase) * 10, 2, 2);
                }
                // heat haze over the near dunes
                const haze = ctx.createLinearGradient(0, height * 0.55, 0, height);
                haze.addColorStop(0, 'rgba(255, 190, 120, 0.12)');
                haze.addColorStop(1, 'rgba(40, 20, 10, 0.35)');
                ctx.fillStyle = haze;
                ctx.fillRect(0, height * 0.55, width, height * 0.45);
            },
        };
    },
};
