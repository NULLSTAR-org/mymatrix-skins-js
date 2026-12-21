#!/usr/bin/env node
/**
 * Starts a new skin: copies template/my-skin.js to skins/<id>.js with your label and the next free place in
 * the studio's list, then tells you what to do next.
 *
 * Usage: npm run new -- <id> ["label"]    e.g. npm run new -- rainy-paris "rainy paris"
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { TAKEN } from './check.mjs';
import { readShelves } from './gallery.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const [id, label = id?.replace(/-/g, ' ')] = process.argv.slice(2);

const stop = (message) => {
    console.error(`✗ ${message}`);
    process.exit(1);
};
if (!id) stop('give your skin an id: npm run new -- my-skin "my skin"');
if (!ID.test(id)) stop(`"${id}" won't work as an id: use lowercase letters, digits and dashes, like rainy-paris`);
if (TAKEN.includes(id)) stop(`"${id}" is already a palette or wallpaper in mymatrix: pick another id`);
const file = join(root, 'skins', `${id}.js`);
if (existsSync(file)) stop(`skins/${id}.js already exists`);
if (label.length > 24) stop('the label can be at most 24 characters');

// the next place in the list: after every skin there is
let order = 1000;
for (const name of readdirSync(join(root, 'skins')).filter((f) => f.endsWith('.js') && f !== 'scene-kit.js')) {
    try {
        const { skin } = await import(pathToFileURL(join(root, 'skins', name)).href);
        if (Number.isFinite(skin?.order) && skin.order >= order) order = skin.order + 10;
    } catch {
        // a broken skin does not stop a new one
    }
}

const template = readFileSync(join(root, 'template', 'my-skin.js'), 'utf8')
    .replace("order: 1000,", `order: ${order},`)
    .replace("label: 'my skin',", `label: ${JSON.stringify(label).replace(/^"|"$/g, "'")},`);
writeFileSync(file, template);
console.log(`✓ made skins/${id}.js

next:
  1. npm run preview        and open http://localhost:8077/?skin=${id}
  2. change the drawing in skins/${id}.js, save, reload the page
  3. put it on a shelf: add its line to one of
       ${readShelves(root).map((shelf) => `gallery/${shelf.id}/README.md`).join('\n       ')}
  4. npm run check -- ${id}  then share it: open a pull request (see gallery/README.md)
new to canvas drawing? the lessons in learn/ (see LEARN.md) go step by step.`);
