#!/usr/bin/env node
/**
 * Checks every skin in skins/ and every lesson in learn/ (or only the ids given), in three steps:
 *   1. safety: reads the file as text, BEFORE running any of it, for anything but drawing (tools/safety.mjs);
 *   2. settings: label, wallpaper name, font and palette;
 *   3. scene: draws 600 frames at desktop and phone size on a fake canvas, without errors and quickly enough.
 * Then the gallery (tools/gallery.mjs): every skin on exactly one shelf, favorites lists that link real skins.
 *
 * Usage: node tools/check.mjs [id …]   (npm run check). CI runs it on every push and pull request.
 * mymatrix.fun runs the same safety scan and settings checks again on its side before a skin goes live.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { scanSource } from './safety.mjs';
import { checkGallery } from './gallery.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKINS_DIR = join(root, 'skins');
const LEARN_DIR = join(root, 'learn');

/**
 * Skins a maintainer has read and allowed one thing the scan refuses, each with the reason. Keep this short:
 * nothing new goes here. san-francisco paints its fog once on a spare canvas it makes from the page, to stay
 * fast; it should move to a canvas mymatrix hands over instead, and then leave this list.
 */
export const REVIEWED = Object.freeze({
    'san-francisco': { allow: ['createElement', 'getContext', 'ownerDocument', 'drawImage', 'longer than'], why: 'a spare canvas for its fog, made from the page (to be replaced)' },
});

/** The fonts mymatrix.fun offers (kept in step with the site by its maintainers). */
export const FONTS = Object.freeze(['nunito', 'mono', 'pixel', 'serif', 'modern', 'hand']);
/** Built-in palette and wallpaper ids on mymatrix.fun: a skin may not take one as its id. */
export const TAKEN = Object.freeze([
    'nullstar', 'blossom', 'meadow', 'moon', 'ember', 'sorbet', 'paper', 'sky', 'lagoon', 'pluto', 'lemon', 'midnight',
    'lilac', 'aurora', 'dusk', 'custom', 'stars', 'dots', 'grid', 'waves', 'sunset', 'stripes', 'checks', 'ripples',
    'sunburst', 'zigzag', 'argyle', 'polka', 'confetti', 'bubbles', 'rain', 'fireflies', 'mesh', 'plain', 'saturn',
    'spaceship', 'newyear', 'mountains', 'beach', 'road', 'matrix',
]);
const COLORS = ['bg', 'bg2', 'surface', 'text', 'accent', 'accent2'];
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX = /^#[0-9A-Fa-f]{6}$/;
const SIZES = [[1440, 900], [390, 844]];
const FRAMES = 600;
const MAX_MS_PER_FRAME = 4; // on the fake canvas: real drawing costs more, so keep plenty of room

/** A 2d context that accepts every call and counts them. */
function fakeContext() {
    const gradient = { addColorStop() {} };
    let calls = 0;
    const target = { canvas: { width: 0, height: 0 }, measureText: (text) => ({ width: String(text).length * 7 }) };
    return new Proxy(target, {
        get(obj, key) {
            if (key === 'calls') return calls;
            if (key in obj) return obj[key];
            if (typeof key === 'string' && key.startsWith('create')) return () => gradient;
            if (key === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
            if (key === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, w * h * 4)) });
            return () => {
                calls += 1;
            };
        },
        set(obj, key, value) {
            obj[key] = value;
            return true;
        },
    });
}

export function checkSettings(id, mod) {
    const problems = [];
    if (!ID.test(id)) problems.push('file name: lowercase letters, digits and dashes only (my-skin.js)');
    if (TAKEN.includes(id)) problems.push('file name: already a built-in palette or wallpaper id in mymatrix');
    const skin = mod.skin;
    if (!skin || typeof skin !== 'object') return [...problems, 'no `export const skin = { … }`'];
    if (typeof mod.default?.create !== 'function') problems.push('the default export needs create({ width, height })');
    if (skin.order !== undefined && !Number.isFinite(skin.order)) problems.push('skin.order must be a number');
    if (typeof skin.label !== 'string' || !skin.label.trim() || skin.label.length > 24) problems.push('skin.label: 1 to 24 characters');
    if (typeof skin.wallpaper !== 'string' || !skin.wallpaper.trim() || skin.wallpaper.length > 40) problems.push('skin.wallpaper: 1 to 40 characters');
    if (!FONTS.includes(skin.font)) problems.push(`skin.font: one of ${FONTS.join(', ')}`);
    for (const key of COLORS) if (!HEX.test(skin.palette?.[key] ?? '')) problems.push(`skin.palette.${key}: a color like #1A2B3C`);
    return problems;
}

export function checkScene(mod) {
    const problems = [];
    for (const [width, height] of SIZES) {
        const ctx = fakeContext();
        const started = performance.now();
        try {
            const drawing = mod.default.create({ width, height });
            if (typeof drawing?.draw !== 'function') return ['create() must return { draw(ctx, frame) }'];
            for (let frame = 1; frame <= FRAMES; frame += 1) drawing.draw(ctx, frame);
        } catch (error) {
            problems.push(`at ${width}×${height}: ${error.message}`);
            continue;
        }
        const perFrame = (performance.now() - started) / FRAMES;
        if (perFrame > MAX_MS_PER_FRAME) problems.push(`at ${width}×${height}: ${perFrame.toFixed(1)} ms a frame, keep it under ${MAX_MS_PER_FRAME}`);
        if (ctx.calls === 0) problems.push(`at ${width}×${height}: nothing was drawn`);
    }
    return problems;
}

/** The safety scan for one file, minus what a maintainer has reviewed; and the reviewed things it skipped. */
export function checkSafety(id, source, { lesson = false } = {}) {
    const allowedImports = lesson ? ['../skins/scene-kit.js'] : ['./scene-kit.js'];
    const allow = REVIEWED[id]?.allow ?? [];
    const found = scanSource(source, { allowedImports });
    const reviewed = found.filter((problem) => allow.some((word) => problem.includes(word)));
    return { problems: found.filter((problem) => !reviewed.includes(problem)), reviewed };
}

const filesIn = (dir) => readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'scene-kit.js').map((f) => f.slice(0, -3));

async function main(only) {
    const all = [...filesIn(SKINS_DIR).map((id) => ({ id, dir: SKINS_DIR })), ...filesIn(LEARN_DIR).map((id) => ({ id, dir: LEARN_DIR, lesson: true }))];
    const picked = all.filter(({ id }) => only.length === 0 || only.includes(id));
    let failed = 0;
    for (const { id, dir, lesson } of picked) {
        const file = join(dir, `${id}.js`);
        // 1. safety, on the text: a file that fails it is never run
        const { problems: unsafe, reviewed } = checkSafety(id, readFileSync(file, 'utf8'), { lesson });
        let problems = unsafe;
        if (problems.length === 0) {
            try {
                const mod = await import(pathToFileURL(file).href);
                problems = checkSettings(id, mod); // 2. settings
                if (problems.length === 0) problems = checkScene(mod); // 3. the scene
            } catch (error) {
                problems = [`could not load: ${error.message}`];
            }
        }
        if (problems.length) failed += 1;
        const name = lesson ? `learn/${id}` : id;
        const note = reviewed.length ? ` (reviewed exception: ${REVIEWED[id].why})` : '';
        console.log(problems.length ? `✗ ${name}\n${problems.map((p) => `    ${p}`).join('\n')}` : `✓ ${name}${note}`);
    }
    // the gallery: every skin on one shelf, favorites that link real skins (with ids given, only their problems)
    const shelfProblems = checkGallery(root, filesIn(SKINS_DIR)).filter((p) => only.length === 0 || only.some((id) => p.startsWith(`${id}:`)));
    console.log(shelfProblems.length ? `✗ gallery\n${shelfProblems.map((p) => `    ${p}`).join('\n')}` : '✓ gallery');
    console.log(`\n${picked.length - failed} of ${picked.length} ok${shelfProblems.length ? ', and the gallery needs a fix' : ''}`);
    if (failed || shelfProblems.length) console.log('\nsee README.md ("rules for a skin") and gallery/README.md for what each problem means, or open a draft pull request and ask.');
    if (failed || shelfProblems.length || picked.length === 0) process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
