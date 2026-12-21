/**
 * The safety scan: reads a skin's source as text (it never runs it) and lists anything a skin may not do.
 *
 * A skin runs as real code on mymatrix.fun, next to people's signed-in sessions, so it may only draw on the
 * canvas it is given. This scan catches the usual ways out: the page, the network, storage, timers, eval,
 * imports and hidden code. It is a first gate, not a proof. A determined trick can slip past a text scan, which
 * is why a maintainer also reads every skin line by line before it is merged.
 *
 * It runs before any skin is loaded: here in `npm run check` (so on every pull request), and again on the
 * mymatrix.fun side before a skin goes live (mymatrix keeps its own copy of this scan).
 *
 * Usage: import { scanSource } from './safety.mjs'; scanSource(text) → [problem, …] (empty when clean).
 */

/** Names a skin may never use, and why (shown to the person who wrote it). */
export const FORBIDDEN = Object.freeze([
    [['window', 'document', 'globalThis', 'opener'], 'reaches the page: draw only with the ctx you are given'],
    [['ownerDocument', 'defaultView', 'getRootNode', 'parentNode', 'parentElement', 'ownerElement'], 'climbs from the canvas to the page'],
    [['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'sendBeacon', 'RTCPeerConnection'], 'talks to the network'],
    [['navigator', 'cookie', 'cookieStore'], 'reads the browser'],
    [['localStorage', 'sessionStorage', 'indexedDB', 'caches'], 'reads or writes storage'],
    [['setTimeout', 'setInterval', 'setImmediate', 'queueMicrotask', 'requestAnimationFrame', 'requestIdleCallback'], 'schedules its own code: use the frame number instead'],
    [['eval', 'Function', 'AsyncFunction', 'GeneratorFunction', 'Reflect', 'Proxy', 'WebAssembly'], 'builds or runs code at run time'],
    [['Worker', 'SharedWorker', 'ServiceWorker', 'importScripts', 'postMessage', 'BroadcastChannel', 'MessageChannel'], 'starts workers or sends messages'],
    [['constructor', 'prototype', '__proto__', '__defineGetter__', '__lookupGetter__'], 'reaches into objects\' insides (a way out of the sandbox)'],
    [['atob', 'btoa', 'fromCharCode', 'fromCodePoint', 'unescape', 'decodeURI', 'decodeURIComponent'], 'decodes hidden text'],
    [['Image', 'Audio', 'Video', 'FontFace', 'OffscreenCanvas', 'createElement', 'getContext', 'drawImage', 'toDataURL', 'toBlob'], 'loads or makes pictures, sounds or elements: draw everything yourself'],
    [['Date', 'performance'], 'reads the clock: move things with the frame number, so it looks the same everywhere'],
]);

/**
 * Globals that are also everyday variable names (`top` of a hill, `self`, `location` of a star). They are
 * flagged only when the file never declares them itself and they are not a property (`hill.top`).
 */
export const AMBIGUOUS = Object.freeze([
    [['self', 'top', 'parent', 'frames', 'location', 'history', 'origin', 'name', 'status', 'screen', 'crypto'], 'reaches the page or the browser: draw only with the ctx you are given'],
]);

/** The only module a skin may import from. */
export const ALLOWED_IMPORTS = Object.freeze(['./scene-kit.js']);
const MAX_LINE = 200;

// Two views of the source, both keeping every line break so line numbers stay right:
// `code` without comments (strings kept), and `bare` without comments or the insides of strings.
function views(source) {
    let code = '';
    let bare = '';
    let i = 0;
    let quote = null;
    while (i < source.length) {
        const c = source[i];
        const next = source[i + 1];
        if (quote) {
            code += c;
            bare += c === '\n' ? '\n' : c === quote ? c : ' ';
            if (c === '\\') {
                code += next ?? '';
                bare += next === '\n' ? '\n' : ' ';
                i += 2;
                continue;
            }
            if (c === quote) quote = null;
            i += 1;
        } else if (c === '/' && next === '/') {
            while (i < source.length && source[i] !== '\n') i += 1;
        } else if (c === '/' && next === '*') {
            i += 2;
            while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) {
                if (source[i] === '\n') {
                    code += '\n';
                    bare += '\n';
                }
                i += 1;
            }
            i += 2;
        } else {
            if (c === '\'' || c === '"' || c === '`') quote = c;
            code += c;
            bare += c;
            i += 1;
        }
    }
    return { code, bare };
}

// The names a file declares itself: variables, functions, classes, parameters and destructured names.
function declaredNames(bare) {
    const names = new Set();
    const add = (list) => {
        for (const piece of list.split(/[\s,{}[\]():=.]+/)) if (/^[A-Za-z_$][\w$]*$/.test(piece)) names.add(piece);
    };
    for (const m of bare.matchAll(/\b(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g)) names.add(m[1]);
    for (const m of bare.matchAll(/\b(?:const|let|var)\s*([{[][^=]*[}\]])\s*=/g)) add(m[1]);
    for (const m of bare.matchAll(/\(([^()]*)\)\s*(?:=>|\{)/g)) add(m[1]);
    for (const m of bare.matchAll(/\b([A-Za-z_$][\w$]*)\s*=>/g)) names.add(m[1]);
    for (const m of bare.matchAll(/\bfor\s*\(\s*(?:const|let|var)\s+([^;]*?)\s+(?:of|in)\b/g)) add(m[1]);
    return names;
}

const wordAt = (line, word) => {
    const hits = [];
    const pattern = new RegExp(`(^|[^\\w$])${word.replace(/\$/g, '\\$')}(?![\\w$])`, 'g');
    for (const m of line.matchAll(pattern)) hits.push(m.index + m[1].length);
    return hits;
};

/** Everything wrong with a skin's source, as short sentences with line numbers; empty when it is clean. */
export function scanSource(source, { allowedImports = ALLOWED_IMPORTS } = {}) {
    const problems = [];
    const { code, bare } = views(String(source));
    const declared = declaredNames(bare);
    const codeLines = code.split('\n');
    bare.split('\n').forEach((line, index) => {
        const at = `line ${index + 1}`;
        const raw = codeLines[index] ?? '';
        if (raw.length > MAX_LINE) problems.push(`${at}: longer than ${MAX_LINE} characters (long lines can hide code)`);
        if (/\\u\{?[0-9A-Fa-f]{2,}|\\x[0-9A-Fa-f]{2}/.test(raw)) problems.push(`${at}: escaped characters (\\u…, \\x…) can hide code: write the characters themselves`);
        // a property name built from pieces or held in a variable, e.g. ctx['con' + 'structor'] or ctx[key]
        if (/\[\s*['"`][^\]]*['"`]\s*\+|\+\s*['"`][^\]]*\]/.test(raw)) problems.push(`${at}: builds a property name from pieces (a way to hide what it reaches)`);
        if (/\bimport\s*\(/.test(line)) problems.push(`${at}: \`import(\` imports code at run time`);
        if (/\brequire\s*\(/.test(line)) problems.push(`${at}: \`require(\` loads code`);
        if (/\bMath\s*\.\s*random\b/.test(line)) problems.push(`${at}: \`Math.random\` is not seeded: use rng(seed) from scene-kit.js, so a resize keeps the same picture`);
        for (const [words, why] of FORBIDDEN) {
            for (const word of words) if (wordAt(line, word).length) problems.push(`${at}: \`${word}\` ${why}`);
        }
        for (const [words, why] of AMBIGUOUS) {
            for (const word of words) {
                if (declared.has(word)) continue;
                // a property (`hill.top`) or an object key (`{ top: 3 }`) is not the global
                const global = wordAt(line, word).some((pos) => !/\.\s*$/.test(line.slice(0, pos)) && !/^\s*:/.test(line.slice(pos + word.length)));
                if (global) problems.push(`${at}: \`${word}\` ${why}`);
            }
        }
    });
    for (const match of code.matchAll(/^\s*(?:import|export)\b[^;'"]*?\bfrom\s*['"]([^'"]+)['"]/gm)) {
        if (!allowedImports.includes(match[1])) problems.push(`imports from '${match[1]}': a skin may only import from ${allowedImports.join(', ')}`);
    }
    if (/^\s*import\s*['"]/m.test(code)) problems.push('a bare import: a skin may only import helpers from ./scene-kit.js');
    return problems;
}
