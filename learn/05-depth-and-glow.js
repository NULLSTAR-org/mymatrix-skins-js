/**
 * Lesson 5: depth and glow. Three rows of mountains slide by at different speeds (far ones slowly, near ones
 * fast), under a glowing sun and twinkling stars. That difference in speed is what makes it feel deep.
 *
 * New here: layers with their own speed (parallax), a shape you draw point by point, glow(), and stars.
 */

import { TAU, skyGradient, rng, glow, makeStars, drawStars } from '../skins/scene-kit.js';

// A mountain ridge you can slide forever. Its waves fit the screen width a whole number of times (1, 3 and 7
// bumps), so the right edge meets the left edge exactly and a ridge moved by `shift` never shows a seam.
function drawRidge(ctx, width, height, ridge, shift) {
    ctx.fillStyle = ridge.color;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += 8) {
        const u = ((x + shift) / width) * TAU;
        const y = ridge.base - ridge.amp * (Math.sin(u + ridge.phase) * 0.6 + Math.sin(u * 3 + ridge.phase * 2) * 0.3 + Math.sin(u * 7) * 0.1);
        ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();
}

export const skin = {
    order: 9005,
    label: 'lesson 5: depth',
    wallpaper: 'mountains at dusk',
    font: 'serif',
    palette: { bg: '#1A1030', bg2: '#3A1E4A', surface: '#1E1430', text: '#F6EAF2', accent: '#FF9E64', accent2: '#BB9AF7' },
};

export default {
    create({ width, height }) {
        const random = rng(5);
        const stars = makeStars(random, width, height, { count: Math.round(width * 0.08), share: 0.5 });
        // Each layer: where it sits, how tall its peaks are, its color and its speed. Far = slow and pale.
        const layers = [
            { base: height * 0.62, amp: height * 0.12, color: '#4A2C5E', speed: 0.1, phase: random() * TAU },
            { base: height * 0.74, amp: height * 0.1, color: '#2E1B40', speed: 0.3, phase: random() * TAU },
            { base: height * 0.88, amp: height * 0.08, color: '#160C22', speed: 0.7, phase: random() * TAU },
        ];

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#120A24'], [0.55, '#6B2E5A'], [0.75, '#FF9E64'], [1, '#FF9E64']]);
                drawStars(ctx, stars, frame);
                // glow(ctx, x, y, radius, 'red, green, blue', how strong): a soft round light.
                glow(ctx, width * 0.5, height * 0.62, Math.min(width, height) * 0.5, '255, 180, 110', 0.5);

                // Far layers first. Each slides by its own speed: that difference is what looks deep.
                for (const layer of layers) drawRidge(ctx, width, height, layer, frame * layer.speed);
            },
        };
    },
};
