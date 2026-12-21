/**
 * Lesson 1: your first paint. A night-blue sky and a dark green ground, nothing moving yet.
 *
 * Open it in the preview (`npm run preview`, then pick "lesson 1" in the list) and change a color below.
 * Save, reload the page, and see it change. That's the whole loop: edit, save, reload.
 */

// Every skin starts with its settings: what the studio shows, and the colors and font it gives the desktop.
export const skin = {
    order: 9001,
    label: 'lesson 1: first paint',
    wallpaper: 'a sky and the ground',
    font: 'modern',
    palette: { bg: '#0B1020', bg2: '#16213E', surface: '#141B33', text: '#DDE6FF', accent: '#5EA9FF', accent2: '#8BE04E' },
};

// Then the scene. mymatrix calls create() once with the screen's size, and then draw() about 60 times a second.
export default {
    create({ width, height }) {
        // The screen is `width` pixels wide and `height` tall. (0, 0) is the TOP-LEFT corner:
        // x grows to the right, y grows DOWNWARD. So the bottom edge is at y = height.
        const ground = height * 0.75; // the ground starts three quarters of the way down

        return {
            // `ctx` is the canvas's drawing tool. Set a color with fillStyle, then fill shapes with it.
            draw(ctx) {
                ctx.fillStyle = '#0B1020'; // try '#FF8A1F'!
                ctx.fillRect(0, 0, width, height); // x, y, width, height: the whole screen

                ctx.fillStyle = '#1F3B2A';
                ctx.fillRect(0, ground, width, height - ground); // from the ground line to the bottom

                // Try it: add a third rectangle here, a little house. Start with
                // ctx.fillStyle = '#C9803F'; ctx.fillRect(width * 0.3, ground - 80, 120, 80);
            },
        };
    },
};
