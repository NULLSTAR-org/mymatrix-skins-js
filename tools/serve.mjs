#!/usr/bin/env node
/**
 * A tiny preview server, no dependencies: serves this folder and /skins.json (the skins in skins/ and the
 * lessons in learn/, with their settings and each skin's shelf from gallery/), so preview.html can show any of
 * them as on a mymatrix desktop.
 * It listens on this computer only (127.0.0.1).
 *
 * Usage: node tools/serve.mjs   (npm run preview), then open http://localhost:8077  (PORT=… to change)
 */
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readShelves } from './gallery.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number(process.env.PORT) || 8077;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.md': 'text/plain' };

async function listFolder(folder) {
    const ids = (await readdir(join(root, folder))).filter((f) => f.endsWith('.js') && f !== 'scene-kit.js').map((f) => f.slice(0, -3));
    const list = [];
    for (const id of ids) {
        try {
            // a fresh copy on every request, so edits show up on reload
            const mod = await import(`${pathToFileURL(join(root, folder, `${id}.js`)).href}?t=${Date.now()}`);
            list.push({ id, folder, ...mod.skin });
        } catch (error) {
            list.push({ id, folder, label: `${id} (broken: ${error.message})`, broken: true });
        }
    }
    return list.sort((a, b) => (a.order ?? 1000) - (b.order ?? 1000) || a.id.localeCompare(b.id));
}

async function skinsJson() {
    // each skin's shelf, read fresh so a new line in a shelf's README shows on reload
    const shelfOf = new Map(readShelves(root).flatMap((shelf) => shelf.skins.map((id) => [id, shelf.title])));
    const skins = (await listFolder('skins')).map((entry) => ({ ...entry, shelf: shelfOf.get(entry.id) ?? 'not on a shelf yet' }));
    return [...skins, ...(await listFolder('learn'))];
}

createServer(async (req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    try {
        if (path === '/skins.json') {
            res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
            res.end(JSON.stringify(await skinsJson()));
            return;
        }
        const file = normalize(join(root, path === '/' ? 'preview.html' : path));
        if (!file.startsWith(root)) throw new Error('outside');
        const body = await readFile(file);
        res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
        res.end(body);
    } catch {
        res.writeHead(404).end('not found');
    }
}).listen(PORT, '127.0.0.1', () => console.log(`skins preview on http://localhost:${PORT}`));
