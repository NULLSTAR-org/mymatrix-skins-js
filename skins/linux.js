/**
 * The linux skin: a penguin of our own on an ice floe under a polar night, an homage drawn from scratch.
 * Green and teal aurora ribbons ripple over twinkling stars, a dark sea rolls below with ice drifting past, and the
 * penguin bobs on its floe, blinks and now and then waves a flipper. In the sky's corner a see-through console
 * prints boot lines one by one, each with its green "ok".
 */

import { rng, TAU, glow, skyGradient, makeStars, drawStars, wrap } from './scene-kit.js';

/** What the studio on mymatrix.fun shows for this skin, and the look it sets in one click. */
export const skin = {
    order: 90,
    label: 'linux',
    wallpaper: 'penguin on the ice',
    font: 'mono',
    palette: { bg: '#05080F', bg2: '#0E2233', surface: '#0A111C', text: '#E8EEF5', accent: '#FFC21A', accent2: '#5BE3A5' },
};

const BOOT = [
    'loaded kernel modules', 'mounted /boot', 'mounted /home', 'started journal service', 'reached target local file systems',
    'started network manager', 'reached target network', 'started bluetooth service', 'started login service',
    'started power profiles', 'reached target sound card', 'started audio server', 'reached target graphical interface',
    'started session of user penguin', 'started window manager', 'mounted /mnt/ice', 'started snow daemon',
];
const LINE_EVERY = 46;

// One aurora ribbon: a wavy band whose top edge glows and fades downward.
function drawRibbon(ctx, ribbon, width, frame) {
    const { base, amp, thick, speed, k, color, phase } = ribbon;
    const top = [];
    for (let x = -20; x <= width + 20; x += 16) {
        const u = x / width;
        top.push([x, base + amp * Math.sin(u * TAU * k + frame * speed + phase) + amp * 0.4 * Math.sin(u * TAU * k * 2.7 - frame * speed * 1.6)]);
    }
    const gradient = ctx.createLinearGradient(0, base - amp, 0, base + amp + thick);
    gradient.addColorStop(0, `rgba(${color}, 0)`);
    gradient.addColorStop(0.25, `rgba(${color}, ${0.26 + 0.08 * Math.sin(frame * 0.013 + phase)})`);
    gradient.addColorStop(1, `rgba(${color}, 0)`);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(top[0][0], top[0][1]);
    for (const [x, y] of top) ctx.lineTo(x, y);
    for (let i = top.length - 1; i >= 0; i -= 1) ctx.lineTo(top[i][0], top[i][1] + thick * (0.7 + 0.3 * Math.sin(i * 0.4 + frame * 0.01)));
    ctx.closePath();
    ctx.fill();
}

function drawFloe(ctx, x, y, w, shade = '#DDEBF5') {
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.lineTo(x - w * 0.42, y - w * 0.06);
    ctx.lineTo(x - w * 0.1, y - w * 0.08);
    ctx.lineTo(x + w * 0.3, y - w * 0.07);
    ctx.lineTo(x + w / 2, y - w * 0.02);
    ctx.lineTo(x + w * 0.46, y + w * 0.05);
    ctx.lineTo(x - w * 0.44, y + w * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(80, 140, 190, 0.45)';
    ctx.fillRect(x - w * 0.44, y + w * 0.01, w * 0.9, w * 0.04);
}

// The penguin, standing with its feet at (x, y), `s` tall.
function drawPenguin(ctx, x, y, s, frame) {
    const blink = frame % 260 < 8;
    const wave = frame % 600 < 90 ? Math.sin(((frame % 600) / 90) * TAU * 2) : 0;
    // shadow
    ctx.fillStyle = 'rgba(40, 70, 100, 0.35)';
    ctx.beginPath();
    ctx.ellipse(x, y, s * 0.34, s * 0.05, 0, 0, TAU);
    ctx.fill();
    // flippers (behind the body)
    ctx.fillStyle = '#14161C';
    for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(x + side * s * 0.25, y - s * 0.52);
        ctx.rotate(side * (0.35 + (side === 1 ? -wave * 0.9 - (wave ? 0.9 : 0) : 0)));
        ctx.beginPath();
        ctx.ellipse(0, s * 0.14, s * 0.07, s * 0.2, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
    }
    // body and head
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.38, s * 0.3, s * 0.38, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.8, s * 0.21, s * 0.2, 0, 0, TAU);
    ctx.fill();
    // belly and face
    ctx.fillStyle = '#F4F1EA';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.33, s * 0.21, s * 0.3, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.76, s * 0.14, s * 0.12, 0, 0, TAU);
    ctx.fill();
    // eyes
    for (const side of [-1, 1]) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(x + side * s * 0.07, y - s * 0.86, s * 0.05, blink ? s * 0.008 : s * 0.06, 0, 0, TAU);
        ctx.fill();
        if (!blink) {
            ctx.fillStyle = '#14161C';
            ctx.beginPath();
            ctx.arc(x + side * s * 0.06, y - s * 0.85, s * 0.025, 0, TAU);
            ctx.fill();
        }
    }
    // beak and feet
    ctx.fillStyle = '#F5B700';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.75, s * 0.09, s * 0.04, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#E0A100';
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.735, s * 0.07, s * 0.022, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#F5B700';
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(x + side * s * 0.12, y - s * 0.01, s * 0.11, s * 0.04, side * 0.15, 0, TAU);
        ctx.fill();
    }
}

export default {
    create({ width, height }) {
        const random = rng(1991);
        const portrait = height > width;
        const sea = height * (portrait ? 0.68 : 0.64);
        const stars = makeStars(random, width, height, { count: 160, share: 0.62 });
        // the aurora keeps to the top of the sky, whatever the screen's shape
        const sky = Math.min(height, width * 0.9);
        const ribbons = [
            { base: sky * 0.16, amp: sky * 0.05, thick: sky * 0.22, speed: 0.006, k: 1.2, color: '91, 227, 165', phase: 0 },
            { base: sky * 0.24, amp: sky * 0.04, thick: sky * 0.16, speed: 0.008, k: 1.8, color: '80, 200, 255', phase: 2 },
            { base: sky * 0.1, amp: sky * 0.03, thick: sky * 0.12, speed: 0.005, k: 0.9, color: '170, 120, 255', phase: 4 },
        ];
        const floes = Array.from({ length: 7 }, (_, i) => ({
            x: random() * width,
            y: sea + (height - sea) * (0.15 + 0.75 * (i / 7)),
            w: width * (0.04 + random() * 0.06) * (1 + i * 0.12),
            speed: 0.08 + random() * 0.15 + i * 0.02,
        }));
        const size = Math.max(8, Math.min(12, width / 120, (width * 0.88) / 36));
        const consoleW = Math.min(width * (portrait ? 0.88 : 0.36), size * 34);
        const consoleX = portrait ? width * 0.06 : width - consoleW - width * 0.05;
        const consoleY = height * (portrait ? 0.06 : 0.12);
        const consoleRows = 9;
        const penguin = Math.min(height * 0.2, width * (portrait ? 0.32 : 0.14));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#03050C'], [0.45, '#0A1A2C'], [sea / height, '#123247'], [1, '#04101C']]);
                drawStars(ctx, stars, frame, '230, 240, 255', 0.8);
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const ribbon of ribbons) drawRibbon(ctx, ribbon, width, frame);
                ctx.restore();

                // the sea: dark water, the aurora's shimmer and a few slow swells
                const water = ctx.createLinearGradient(0, sea, 0, height);
                water.addColorStop(0, '#0E2A3D');
                water.addColorStop(1, '#030A12');
                ctx.fillStyle = water;
                ctx.fillRect(0, sea, width, height - sea);
                for (let i = 0; i < 14; i += 1) {
                    const y = sea + ((i + 0.5) / 14) * (height - sea);
                    ctx.fillStyle = `rgba(91, 227, 165, ${0.05 + 0.04 * Math.sin(frame * 0.02 + i)})`;
                    ctx.fillRect(wrap(i * 97 + frame * 0.2 * (1 + i * 0.1), width, 200) - 100, y, width * 0.25, 1.5);
                }
                for (const floe of floes) drawFloe(ctx, wrap(floe.x + frame * floe.speed, width, floe.w), floe.y, floe.w, '#B9CFE0');

                // the penguin's floe, bobbing in the middle
                const bob = Math.sin(frame * 0.025) * height * 0.006;
                const px = width * (portrait ? 0.5 : 0.42);
                const py = sea + (height - sea) * 0.38 + bob;
                glow(ctx, px, py - penguin * 0.5, penguin * 1.4, '91, 227, 165', 0.08);
                drawFloe(ctx, px, py + penguin * 0.04, penguin * 2.2);
                drawPenguin(ctx, px, py, penguin, frame);

                // the console: boot lines, one every LINE_EVERY frames, the newest typing in
                const count = Math.floor(frame / LINE_EVERY);
                const consoleH = size * 1.6 * consoleRows + size * 1.6;
                ctx.fillStyle = 'rgba(5, 10, 18, 0.55)';
                ctx.fillRect(consoleX, consoleY, consoleW, consoleH);
                ctx.strokeStyle = 'rgba(91, 227, 165, 0.25)';
                ctx.strokeRect(consoleX + 0.5, consoleY + 0.5, consoleW - 1, consoleH - 1);
                ctx.save();
                ctx.beginPath();
                ctx.rect(consoleX, consoleY, consoleW, consoleH);
                ctx.clip();
                ctx.font = `${size}px 'JetBrains Mono', ui-monospace, monospace`;
                ctx.textBaseline = 'top';
                for (let r = 0; r < consoleRows; r += 1) {
                    const n = count - consoleRows + 1 + r;
                    if (n < 0) continue;
                    const y = consoleY + size * 0.8 + r * size * 1.6;
                    const text = BOOT[n % BOOT.length];
                    const typed = r === consoleRows - 1 ? text.slice(0, Math.floor(((frame % LINE_EVERY) / LINE_EVERY) * text.length * 1.6)) : text;
                    ctx.fillStyle = 'rgba(232, 238, 245, 0.55)';
                    ctx.fillText('[', consoleX + size * 0.8, y);
                    ctx.fillStyle = '#5BE3A5';
                    ctx.fillText('  ok  ', consoleX + size * 1.4, y);
                    ctx.fillStyle = 'rgba(232, 238, 245, 0.55)';
                    ctx.fillText(']', consoleX + size * 5.1, y);
                    ctx.fillStyle = 'rgba(232, 238, 245, 0.8)';
                    ctx.fillText(typed, consoleX + size * 6.4, y);
                }
                ctx.restore();
            },
        };
    },
};
