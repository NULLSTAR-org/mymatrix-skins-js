/**
 * The gallery: gallery/<shelf>/README.md sorts every skin onto one shelf (a kind of skin: places, music,
 * spooky…), and gallery/favorites/<name>.md holds people's lists of their favorite skins. Both are plain markdown
 * that link to skins as ../../skins/<id>.js, and those links are what this file reads.
 *
 * Used by tools/check.mjs (every skin on exactly one shelf, every link to a real skin, favorites well formed) and
 * by tools/serve.mjs (the preview groups its list by shelf).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const LINK = /\]\(\.\.\/\.\.\/skins\/([a-z0-9]+(?:-[a-z0-9]+)*)\.js\)/g;
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/;
/** Files in gallery/favorites/ that are not someone's list. */
const NOT_A_LIST = ['README.md', 'TEMPLATE.md'];
export const MAX_FAVORITES = 5;

const linkedSkins = (text) => [...text.matchAll(LINK)].map((match) => match[1]);
const titleOf = (text, fallback) => text.match(/^# (.+)$/m)?.[1].trim() ?? fallback;

/** The shelves, in folder order: [{ id, title, skins: [id…] }]. */
export function readShelves(root) {
    const dir = join(root, 'gallery');
    if (!existsSync(dir)) return [];
    return readdirSync(dir)
        .filter((name) => name !== 'favorites' && statSync(join(dir, name)).isDirectory())
        .sort()
        .map((id) => {
            const file = join(dir, id, 'README.md');
            const text = existsSync(file) ? readFileSync(file, 'utf8') : '';
            return { id, title: titleOf(text, id), skins: linkedSkins(text), missing: !text };
        });
}

/** People's favorites lists: [{ file, skins: [id…] }]. */
export function readFavorites(root) {
    const dir = join(root, 'gallery', 'favorites');
    if (!existsSync(dir)) return [];
    return readdirSync(dir)
        .filter((name) => name.endsWith('.md') && !NOT_A_LIST.includes(name))
        .sort()
        .map((file) => ({ file, skins: linkedSkins(readFileSync(join(dir, file), 'utf8')) }));
}

/** Problems with the gallery, given the ids of the skins in skins/. */
export function checkGallery(root, skinIds) {
    const problems = [];
    const known = new Set(skinIds);
    const shelvesOf = new Map(skinIds.map((id) => [id, []]));
    for (const shelf of readShelves(root)) {
        if (shelf.missing) problems.push(`gallery/${shelf.id}/: a shelf needs a README.md`);
        for (const id of new Set(shelf.skins)) {
            if (known.has(id)) shelvesOf.get(id).push(shelf.id);
            else problems.push(`gallery/${shelf.id}/README.md: there is no skins/${id}.js`);
        }
    }
    for (const [id, shelves] of shelvesOf) {
        if (shelves.length === 0) problems.push(`${id}: not on a shelf yet, add a line for it to one gallery/<shelf>/README.md`);
        if (shelves.length > 1) problems.push(`${id}: on ${shelves.length} shelves (${shelves.join(', ')}), pick one`);
    }
    for (const { file, skins } of readFavorites(root)) {
        const where = `gallery/favorites/${file}`;
        if (!NAME.test(file)) problems.push(`${where}: name it after your GitHub name in lowercase, like ada-lovelace.md`);
        const picks = new Set(skins);
        if (picks.size === 0) problems.push(`${where}: link at least one skin, like [tokyo](../../skins/tokyo.js)`);
        if (picks.size > MAX_FAVORITES) problems.push(`${where}: ${picks.size} skins, pick your top ${MAX_FAVORITES}`);
        for (const id of picks) if (!known.has(id)) problems.push(`${where}: there is no skins/${id}.js`);
    }
    return problems;
}
