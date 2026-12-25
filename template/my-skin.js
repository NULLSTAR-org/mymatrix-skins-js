/**
 * My skin: say in a sentence or two what the picture shows and what moves in it.
 *
 * Start a skin with `npm run new -- <your-id> "your label"`: it copies this file to skins/<your-id>.js. Change
 * the settings below, draw your scene, `npm run preview` to look at it and `npm run check` before a pull
 * request. New to canvas drawing? The lessons in learn/ go step by step (LEARN.md).
 *
 * A skin may only draw on `ctx` (no window, document, fetch, timers, storage or other imports): SECURITY.md.
 */

import { rng, TAU, skyGradient, makeStars, drawStars, glow, wrap } from './scene-kit.js';

/** What mymatrix shows for this skin in the studio, and the look it sets in one click. */
export const skin = {
    order: 1000, // where it sits in the studio's list (lower comes first); new skins go at the end
    label: 'my skin', // the button's name, up to 24 characters
    wallpaper: 'my animated scene', // the wallpaper's name, up to 40 characters
    font: 'modern', // nunito, mono, pixel, serif, modern, geometric or hand
    // The desktop's colors: page background, its second tone, windows, text, and two accents.
    palette: { bg: '#0B1020', bg2: '#16213E', surface: '#141B33', text: '#DDE6FF', accent: '#5EA9FF', accent2: '#F687B3' },
};

export default {
    /**
     * Called when the wallpaper starts and on every resize, with the screen's size in css pixels.
     * Do the heavy work here (place things, pick random values), not in draw.
     */
    create({ width, height }) {
        const random = rng(42); // seeded: the same picture after every resize
        const stars = makeStars(random, width, height, { count: Math.round(width * 0.1), share: 0.7 });
        const moon = { x: width * 0.75, y: height * 0.25, r: Math.min(width, height) * 0.08 };
        const birds = Array.from({ length: 5 }, () => ({ x: random() * width, y: height * (0.3 + random() * 0.3), speed: 0.4 + random() * 0.6 }));

        return {
            /** Paints the whole picture for this frame (60 a second; reduced motion paints only frame 420). */
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#050814'], [0.7, '#1B2550'], [1, '#3A2A55']]);
                drawStars(ctx, stars, frame);
                glow(ctx, moon.x, moon.y, moon.r * 4, '255, 240, 200', 0.25);
                ctx.fillStyle = '#FFF4D6';
                ctx.beginPath();
                ctx.arc(moon.x, moon.y, moon.r, 0, TAU);
                ctx.fill();

                ctx.strokeStyle = 'rgba(221, 230, 255, 0.8)';
                ctx.lineWidth = 1.5;
                for (const bird of birds) {
                    const x = wrap(bird.x + frame * bird.speed, width);
                    const flap = Math.sin(frame * 0.15 + bird.x) * 4;
                    ctx.beginPath();
                    ctx.moveTo(x - 8, bird.y - flap);
                    ctx.quadraticCurveTo(x - 4, bird.y - 4, x, bird.y);
                    ctx.quadraticCurveTo(x + 4, bird.y - 4, x + 8, bird.y - flap);
                    ctx.stroke();
                }
            },
        };
    },
};
