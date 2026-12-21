/**
 * Lesson 4: lots of things. Snow falling on a quiet night: hundreds of flakes, each with its own speed.
 *
 * New here: make many things ONCE in create() (an array), then move them all in draw() with a loop.
 * Making them in draw() would redo the work 60 times a second, and they would jump around.
 */

import { TAU, skyGradient, makeHills, fillHills, rng, wrap } from '../skins/scene-kit.js';

export const skin = {
    order: 9004,
    label: 'lesson 4: many things',
    wallpaper: 'snowfall',
    font: 'nunito',
    palette: { bg: '#0B1020', bg2: '#1B2550', surface: '#141B33', text: '#E8F0FF', accent: '#9FD8FF', accent2: '#FFB3D1' },
};

export default {
    create({ width, height }) {
        const random = rng(12);
        const hills = makeHills(random, width, height * 0.82, height * 0.05);

        // How many flakes: scaled to the screen, so a phone gets fewer than a big monitor.
        const count = Math.round((width * height) / 4000);
        const flakes = Array.from({ length: count }, () => ({
            x: random() * width, // random() gives a number from 0 to 1
            y: random() * height,
            r: 0.8 + random() * 2.2, // radius: some small, some big
            speed: 0.3 + random() * 0.9, // big flakes could fall faster: try speed: r * 0.4
            sway: random() * TAU, // where in its side-to-side swing it starts
        }));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#060A18'], [1, '#26304F']]);
                fillHills(ctx, hills, height, '#DCE6F5'); // snowy hills

                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                for (const flake of flakes) {
                    // Falling: y grows with frame. wrap() sends it back to the top once it falls off.
                    const y = wrap(flake.y + frame * flake.speed, height, 10);
                    // Swaying: a small sin wave side to side, each flake at its own point in the swing.
                    const x = flake.x + Math.sin(frame * 0.02 + flake.sway) * 12;
                    ctx.beginPath();
                    ctx.arc(x, y, flake.r, 0, TAU);
                    ctx.fill();
                }
            },
        };
    },
};
