/**
 * Lesson 2: shapes and color. A gradient sky, a round moon and rolling hills. Still not moving.
 *
 * New here: gradients, circles with arc(), and the first helpers from scene-kit.js.
 */

// scene-kit.js holds small helpers every skin may use. (In a real skin, in skins/, this line reads
// `from './scene-kit.js'`. Lessons live one folder over, so they reach it through '../skins/'.)
import { TAU, skyGradient, makeHills, fillHills, rng } from '../skins/scene-kit.js';

export const skin = {
    order: 9002,
    label: 'lesson 2: shapes',
    wallpaper: 'moon over the hills',
    font: 'modern',
    palette: { bg: '#0B1020', bg2: '#1B2550', surface: '#141B33', text: '#DDE6FF', accent: '#FFD66E', accent2: '#8BE04E' },
};

export default {
    create({ width, height }) {
        // makeHills needs random numbers to shape the hills. rng(7) gives the SAME numbers every time,
        // so the hills don't jump around when the window is resized. Change 7 to get other hills.
        const random = rng(7);
        const farHills = makeHills(random, width, height * 0.72, height * 0.06);
        const nearHills = makeHills(random, width, height * 0.85, height * 0.05);
        // Sizes in fractions of the screen look right on a big monitor AND a phone.
        const moon = { x: width * 0.72, y: height * 0.25, r: Math.min(width, height) * 0.07 };

        return {
            draw(ctx) {
                // A gradient from top to bottom: [where (0 = top, 1 = bottom), which color].
                skyGradient(ctx, width, height, [[0, '#050814'], [0.6, '#1B2550'], [1, '#3A2A55']]);

                // A circle: start a path, add an arc (a full turn is TAU, about 6.28), fill it.
                ctx.fillStyle = '#FFF4D6';
                ctx.beginPath();
                ctx.arc(moon.x, moon.y, moon.r, 0, TAU);
                ctx.fill();

                // Things drawn later cover things drawn earlier: far hills first, then near ones.
                fillHills(ctx, farHills, height, '#26304F');
                fillHills(ctx, nearHills, height, '#141A2E');
            },
        };
    },
};
