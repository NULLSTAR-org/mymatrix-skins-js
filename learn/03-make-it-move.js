/**
 * Lesson 3: make it move. The moon rises and sinks, and a cloud drifts past and comes round again.
 *
 * New here: the `frame` number. draw() is called with frame = 1, 2, 3, … (about 60 a second). Anything
 * computed from `frame` moves. Never use the clock: with frames, everyone sees the same thing.
 */

import { TAU, skyGradient, makeHills, fillHills, rng, wrap } from '../skins/scene-kit.js';

export const skin = {
    order: 9003,
    label: 'lesson 3: motion',
    wallpaper: 'a moon that rises',
    font: 'modern',
    palette: { bg: '#0B1020', bg2: '#1B2550', surface: '#141B33', text: '#DDE6FF', accent: '#FFD66E', accent2: '#8BE04E' },
};

export default {
    create({ width, height }) {
        const random = rng(7);
        const hills = makeHills(random, width, height * 0.8, height * 0.06);
        const moonR = Math.min(width, height) * 0.07;

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#050814'], [0.6, '#1B2550'], [1, '#3A2A55']]);

                // Math.sin goes smoothly from -1 to 1 and back, forever. Multiplying `frame` by a small
                // number (0.005) makes it slow. Try 0.05: the moon bounces like a ball.
                const bob = Math.sin(frame * 0.005);
                const moonY = height * 0.35 + bob * height * 0.12;
                ctx.fillStyle = '#FFF4D6';
                ctx.beginPath();
                ctx.arc(width * 0.7, moonY, moonR, 0, TAU);
                ctx.fill();

                // Moving across: x grows by 0.6 pixels each frame. wrap() brings it back on the left
                // once it leaves on the right, so it loops forever.
                const cloudX = wrap(frame * 0.6, width, 120);
                ctx.fillStyle = 'rgba(220, 225, 255, 0.25)'; // rgba: red, green, blue, and see-through (0 to 1)
                ctx.beginPath();
                ctx.ellipse(cloudX, height * 0.3, 110, 26, 0, 0, TAU);
                ctx.fill();

                fillHills(ctx, hills, height, '#141A2E');
            },
        };
    },
};
