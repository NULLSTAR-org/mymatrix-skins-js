/**
 * Lesson 6: make it yours. A finished little scene that puts the lessons together: a lighthouse on a cliff
 * sweeping its beam over a moving sea, with a few stars. Read it top to bottom, then make your own:
 *
 *     npm run new -- my-skin "my skin"
 *
 * That makes skins/my-skin.js from the template. Draw, preview, `npm run check`, open a pull request.
 *
 * Three things every good skin does (and this one too):
 *   1. frame 420 looks finished. People who ask for less motion see only that frame.
 *   2. the middle stays calm. Windows sit there all day, so keep the busy parts at the edges.
 *   3. `text` reads on `surface` in the palette. The preview's sample window shows it.
 */

import { TAU, skyGradient, makeStars, drawStars, rng, glow } from '../skins/scene-kit.js';

export const skin = {
    order: 9006,
    label: 'lesson 6: lighthouse',
    wallpaper: 'lighthouse by the sea',
    font: 'serif',
    palette: { bg: '#07121E', bg2: '#12304A', surface: '#0C1A28', text: '#EAF4FF', accent: '#FFD66E', accent2: '#6FD3C1' },
};

export default {
    create({ width, height }) {
        const random = rng(1848);
        const stars = makeStars(random, width, height, { count: Math.round(width * 0.06), share: 0.55 });
        const sea = height * 0.72;
        const cliff = { x: width * 0.82, top: height * 0.56 };
        const lampY = cliff.top - height * 0.17;
        const waves = Array.from({ length: 6 }, (_, i) => ({ y: sea + (height - sea) * (i / 6), phase: random() * TAU }));

        return {
            draw(ctx, frame) {
                skyGradient(ctx, width, height, [[0, '#040A14'], [0.7, '#12304A'], [1, '#0A1C2C']]);
                drawStars(ctx, stars, frame);

                // The beam: a wide see-through triangle that turns, drawn before the tower so it sits behind.
                const angle = Math.PI + Math.sin(frame * 0.01) * 0.9;
                const reach = width * 0.9;
                ctx.fillStyle = 'rgba(255, 230, 150, 0.12)';
                ctx.beginPath();
                ctx.moveTo(cliff.x, lampY);
                ctx.lineTo(cliff.x + Math.cos(angle - 0.08) * reach, lampY + Math.sin(angle - 0.08) * reach);
                ctx.lineTo(cliff.x + Math.cos(angle + 0.08) * reach, lampY + Math.sin(angle + 0.08) * reach);
                ctx.closePath();
                ctx.fill();

                // The sea: rows of waves, each a sin line moving at its own pace.
                ctx.fillStyle = '#0B2236';
                ctx.fillRect(0, sea, width, height - sea);
                ctx.strokeStyle = 'rgba(111, 211, 193, 0.25)';
                ctx.lineWidth = 1.5;
                for (const wave of waves) {
                    ctx.beginPath();
                    for (let x = 0; x <= width; x += 20) {
                        const y = wave.y + Math.sin(x * 0.02 + frame * 0.03 + wave.phase) * 3;
                        if (x === 0) ctx.moveTo(x, y);
                        else ctx.lineTo(x, y);
                    }
                    ctx.stroke();
                }

                // The cliff and the tower, then the lamp's glow on top.
                ctx.fillStyle = '#05101A';
                ctx.beginPath();
                ctx.moveTo(width * 0.66, height);
                ctx.lineTo(width * 0.72, cliff.top);
                ctx.lineTo(width, cliff.top - height * 0.02);
                ctx.lineTo(width, height);
                ctx.fill();
                const towerW = Math.max(14, width * 0.018);
                ctx.fillStyle = '#E8E2D6';
                ctx.fillRect(cliff.x - towerW / 2, lampY, towerW, cliff.top - lampY);
                ctx.fillStyle = '#C8423B';
                for (let i = 1; i < 4; i += 2) ctx.fillRect(cliff.x - towerW / 2, lampY + ((cliff.top - lampY) * i) / 4, towerW, (cliff.top - lampY) / 4);
                glow(ctx, cliff.x, lampY, towerW * 3, '255, 230, 150', 0.8);
            },
        };
    },
};
