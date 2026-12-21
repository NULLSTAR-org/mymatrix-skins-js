/**
 * The omarchy skin: a tiling desktop on a deep night-blue screen, an homage drawn from scratch (no logo).
 * Windows open one by one, each splitting the newest in two (left and right, then top and bottom, like a
 * dwindle layout), up to five, then close again one by one, sliding into their new places. The newest window has
 * the bright border. Inside: a terminal typing commands, a page of code with a blinking cursor, a system monitor
 * with moving graphs and a little fetch screen with a drawn mark and color swatches.
 */

import { rng, TAU, glow, clamp } from './scene-kit.js';

/** What the studio shows for this skin (core/skins.js is generated from it: `make skins`). */
export const skin = {
    order: 80,
    label: 'omarchy',
    wallpaper: 'tiling windows',
    font: 'mono',
    palette: { bg: '#1A1B26', bg2: '#24283B', surface: '#16161E', text: '#C0CAF5', accent: '#7AA2F7', accent2: '#BB9AF7' },
};

const BG = '#1A1B26';
const TILE = 'rgba(22, 22, 30, 0.94)';
const DIM = '#414868';
const TEXT = '#C0CAF5';
const COLORS = ['#7AA2F7', '#BB9AF7', '#9ECE6A', '#FF9E64', '#F7768E', '#7DCFFF', '#E0AF68'];
// How many windows are open, step by step: they open one by one, then close one by one.
const STEPS = [1, 2, 3, 4, 5, 4, 3, 2];
const STEP_FOR = 260;
const MOVE_FOR = 34;
const COMMANDS = ['sudo pacman -Syu', 'nvim hyprland.conf', 'git commit -m "rice"', 'ls ~/src', 'btop', 'cargo build --release', 'fastfetch'];
const KINDS = ['terminal', 'code', 'monitor', 'fetch', 'terminal'];

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// The window rectangles for `n` windows: each new one splits what is left, alternating sides.
function layout(n, area, gap, portrait) {
    const rects = [];
    let [x, y, w, h] = area;
    for (let i = 0; i < n; i += 1) {
        if (i === n - 1) {
            rects.push([x, y, w, h]);
            break;
        }
        const across = (i % 2 === 0) !== portrait;
        if (across) {
            const half = (w - gap) / 2;
            rects.push([x, y, half, h]);
            x += half + gap;
            w = half;
        } else {
            const half = (h - gap) / 2;
            rects.push([x, y, w, half]);
            y += half + gap;
            h = half;
        }
    }
    // the ones not open yet wait folded into the last one's far corner
    const last = rects[rects.length - 1];
    while (rects.length < 5) rects.push([last[0] + last[2], last[1] + last[3], 0, 0]);
    return rects;
}

function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
}

function drawTerminal(ctx, x, y, w, h, size, frame, seed) {
    const line = size * 1.5;
    const rows = Math.max(1, Math.floor((h - size) / line));
    // every command takes a while to type, then prints a few lines of output
    const per = 150;
    const at = Math.floor(frame / per) + seed;
    const typed = Math.floor(((frame % per) / per) * 1.8 * 22);
    const lines = [];
    for (let k = 9; k >= 0; k -= 1) {
        const command = COMMANDS[(at - k + COMMANDS.length * 10) % COMMANDS.length];
        lines.push({ prompt: true, text: k === 0 ? command.slice(0, typed) : command });
        if (k > 0) for (let j = 0; j < 1 + ((at - k + seed) % 3); j += 1) lines.push({ out: 0.3 + ((at * 7 + j * 13 + k) % 6) / 10 });
    }
    const shown = lines.slice(-rows);
    ctx.font = `${size}px 'JetBrains Mono', ui-monospace, monospace`;
    ctx.textBaseline = 'top';
    shown.forEach((entry, i) => {
        const ly = y + size * 0.6 + i * line;
        if (entry.prompt) {
            ctx.fillStyle = COLORS[2];
            ctx.fillText('❯', x + size, ly);
            ctx.fillStyle = TEXT;
            ctx.fillText(entry.text, x + size * 2.6, ly);
            if (i === shown.length - 1 && Math.floor(frame / 30) % 2 === 0) {
                ctx.fillStyle = COLORS[0];
                ctx.fillRect(x + size * 2.6 + ctx.measureText(entry.text).width + 2, ly, size * 0.6, size);
            }
        } else {
            ctx.fillStyle = 'rgba(169, 177, 214, 0.35)';
            ctx.fillRect(x + size, ly + size * 0.25, (w - size * 2) * entry.out, size * 0.5);
        }
    });
}

function drawCode(ctx, x, y, w, h, size, frame) {
    const line = size * 1.45;
    const rows = Math.max(1, Math.floor((h - size) / line));
    const scroll = Math.floor(frame / 90);
    for (let i = 0; i < rows; i += 1) {
        const n = i + scroll;
        const ly = y + size * 0.6 + i * line;
        ctx.fillStyle = 'rgba(86, 95, 137, 0.7)';
        ctx.fillRect(x + size * 0.8, ly + size * 0.3, size * 1.2, size * 0.4);
        const indent = [0, 1, 2, 2, 1, 2, 3, 1][(n * 5 + 3) % 8];
        let cx = x + size * 3 + indent * size * 1.6;
        const words = 1 + ((n * 7 + 1) % 4);
        for (let k = 0; k < words && cx < x + w - size; k += 1) {
            const len = size * (1.5 + ((n * 13 + k * 29) % 7));
            ctx.fillStyle = COLORS[(n * 3 + k * 5) % COLORS.length];
            ctx.globalAlpha = 0.85;
            ctx.fillRect(cx, ly + size * 0.2, Math.min(len, x + w - size - cx), size * 0.6);
            cx += len + size * 0.7;
        }
        ctx.globalAlpha = 1;
    }
    if (Math.floor(frame / 28) % 2 === 0) {
        const row = Math.min(rows - 1, 3);
        ctx.fillStyle = TEXT;
        ctx.fillRect(x + size * 3 + size * 4, y + size * 0.6 + row * line, size * 0.12 + 1, size);
    }
}

function drawMonitor(ctx, x, y, w, h, size, frame) {
    const pad = size;
    const graphH = Math.max(size, (h - pad * 3) * 0.55);
    // two graphs: cpu and memory, a wave each
    for (const [k, color] of [[0, COLORS[0]], [1, COLORS[1]]]) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i <= 40; i += 1) {
            const px = x + pad + ((w - pad * 2) * i) / 40;
            const t = (frame * 0.6 + i * 9) * 0.05 + k * 2;
            const v = 0.5 + 0.28 * Math.sin(t) * Math.sin(t * 0.37 + k) + 0.12 * Math.sin(t * 2.3);
            const py = y + pad + graphH * (1 - clamp(v - k * 0.15, 0.05, 0.95));
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();
    }
    ctx.strokeStyle = DIM;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + pad, y + pad, w - pad * 2, graphH);
    // core bars
    const bars = 8;
    const top = y + pad * 2 + graphH;
    const barH = Math.max(2, (h - (top - y) - pad) / bars - 3);
    for (let i = 0; i < bars; i += 1) {
        const v = 0.2 + 0.7 * (0.5 + 0.5 * Math.sin(frame * 0.03 + i * 1.7) * Math.cos(frame * 0.011 + i));
        const by = top + i * (barH + 3);
        ctx.fillStyle = 'rgba(65, 72, 104, 0.6)';
        ctx.fillRect(x + pad, by, w - pad * 2, barH);
        ctx.fillStyle = v > 0.75 ? COLORS[4] : v > 0.5 ? COLORS[6] : COLORS[2];
        ctx.fillRect(x + pad, by, (w - pad * 2) * v, barH);
    }
}

function drawFetch(ctx, x, y, w, h, size, frame) {
    // a mark of our own: nested rounded squares around a prompt chevron, slowly turning hues
    const s = Math.min(w * 0.4, h * 0.6);
    const mx = x + size + s / 2;
    const my = y + h / 2;
    for (let i = 0; i < 4; i += 1) {
        const k = s * (1 - i * 0.2);
        ctx.strokeStyle = COLORS[(i + Math.floor(frame / 60)) % COLORS.length];
        ctx.lineWidth = Math.max(1.5, s * 0.035);
        roundRect(ctx, mx - k / 2, my - k / 2, k, k, k * 0.22);
        ctx.stroke();
    }
    ctx.strokeStyle = TEXT;
    ctx.lineWidth = Math.max(2, s * 0.06);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx - s * 0.16, my - s * 0.12);
    ctx.lineTo(mx - s * 0.02, my);
    ctx.lineTo(mx - s * 0.16, my + s * 0.12);
    ctx.moveTo(mx + s * 0.02, my + s * 0.13);
    ctx.lineTo(mx + s * 0.16, my + s * 0.13);
    ctx.stroke();
    ctx.lineCap = 'butt';
    // info lines and the color swatches beside it
    const left = mx + s / 2 + size * 1.2;
    const room = x + w - size - left;
    if (room < size * 3) return;
    const rows = Math.min(6, Math.floor((h - size * 4) / (size * 1.5)));
    for (let i = 0; i < rows; i += 1) {
        const ly = my - (rows * size * 1.5) / 2 + i * size * 1.5;
        ctx.fillStyle = COLORS[0];
        ctx.fillRect(left, ly, Math.min(room * 0.3, size * 3), size * 0.6);
        ctx.fillStyle = 'rgba(192, 202, 245, 0.55)';
        ctx.fillRect(left + Math.min(room * 0.3, size * 3) + size * 0.6, ly, room * (0.25 + ((i * 7) % 5) / 12), size * 0.6);
    }
    const sw = Math.min(size * 1.4, room / COLORS.length);
    COLORS.forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(left + i * sw, my + (rows * size * 1.5) / 2 + size * 0.4, sw - 2, size);
    });
}

export default {
    create({ width, height }) {
        const random = rng(2025);
        const portrait = height > width;
        const gap = Math.max(8, Math.round(Math.min(width, height) * 0.014));
        const area = [gap * 2, gap * 2 + height * 0.04, width - gap * 4, height - gap * 4 - height * 0.1];
        const size = Math.max(9, Math.min(13, width / 110));
        const layouts = STEPS.map((n) => layout(n, area, gap, portrait));
        const dust = Array.from({ length: 40 }, () => ({ x: random() * width, y: random() * height, r: 0.5 + random() * 1.4, p: random() * TAU }));

        return {
            draw(ctx, frame) {
                ctx.fillStyle = BG;
                ctx.fillRect(0, 0, width, height);
                glow(ctx, width * 0.2, height * 0.15, Math.max(width, height) * 0.6, '122, 162, 247', 0.12);
                glow(ctx, width * 0.85, height * 0.9, Math.max(width, height) * 0.55, '187, 154, 247', 0.12);
                for (const d of dust) {
                    ctx.fillStyle = `rgba(192, 202, 245, ${0.12 + 0.1 * Math.sin(frame * 0.02 + d.p)})`;
                    ctx.fillRect(d.x, d.y, d.r, d.r);
                }

                const step = Math.floor(frame / STEP_FOR) % STEPS.length;
                const into = frame % STEP_FOR;
                const from = layouts[(step + STEPS.length - 1) % STEPS.length];
                const to = layouts[step];
                const t = ease(clamp(into / MOVE_FOR, 0, 1));
                const open = Math.max(STEPS[step], STEPS[(step + STEPS.length - 1) % STEPS.length]);
                const focused = STEPS[step] - 1;

                for (let i = 0; i < open; i += 1) {
                    const r = from[i].map((v, k) => v + (to[i][k] - v) * t);
                    const [x, y, w, h] = r;
                    if (w < 4 || h < 4) continue;
                    roundRect(ctx, x, y, w, h, gap * 0.6);
                    ctx.fillStyle = TILE;
                    ctx.fill();
                    ctx.save();
                    ctx.clip();
                    const kind = KINDS[i];
                    if (w > size * 6 && h > size * 3) {
                        if (kind === 'terminal') drawTerminal(ctx, x, y, w, h, size, frame + i * 400, i * 3);
                        else if (kind === 'code') drawCode(ctx, x, y, w, h, size, frame);
                        else if (kind === 'monitor') drawMonitor(ctx, x, y, w, h, size, frame);
                        else drawFetch(ctx, x, y, w, h, size, frame);
                    }
                    ctx.restore();
                    roundRect(ctx, x, y, w, h, gap * 0.6);
                    if (i === focused) {
                        const border = ctx.createLinearGradient(x, y, x + w, y + h);
                        border.addColorStop(0, COLORS[0]);
                        border.addColorStop(1, COLORS[1]);
                        ctx.strokeStyle = border;
                        ctx.lineWidth = 2;
                    } else {
                        ctx.strokeStyle = DIM;
                        ctx.lineWidth = 1;
                    }
                    ctx.stroke();
                }
            },
        };
    },
};
