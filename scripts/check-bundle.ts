/**
 * Bundle-size budget for the web build (run after `npm run build:web`; CI fails on a miss).
 * Measures every script index.html loads on the first visit, gzipped at level 9.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { BUDGET_PRECACHE_KB, chunkLanguage, translationBases } from './pwa-precache';

const dist = join(__dirname, '..', process.env.HT_DIST ?? 'dist');
export const BUDGET_ENTRY_KB = 185; // owner goal (round 6): entry bundle at most 185 KB gzip
const BUDGET_CHUNK_KB = 60; // any single lazy chunk (screens, locales)

const gz = (file: string) => gzipSync(readFileSync(file), { level: 9 }).length / 1024;
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entry = [...html.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
if (!entry.length) throw new Error('No entry scripts found in dist/index.html');

let failed = false;
let entryTotal = 0;
for (const src of entry) {
  const kb = gz(join(dist, src));
  entryTotal += kb;
  console.log(`entry  ${kb.toFixed(1).padStart(7)} KB gzip  ${src}`);
}
console.log(`entry total ${entryTotal.toFixed(1)} KB gzip (budget ${BUDGET_ENTRY_KB} KB)`);
if (entryTotal > BUDGET_ENTRY_KB) {
  console.error(`FAIL: entry bundle is ${entryTotal.toFixed(1)} KB gzip, over the ${BUDGET_ENTRY_KB} KB budget.`);
  failed = true;
}
const jsDir = join(dist, '_expo', 'static', 'js', 'web');
const chunks = readdirSync(jsDir).filter((f) => f.endsWith('.js') && !entry.some((e) => e.endsWith(f)));
let biggest = { f: '', kb: 0 };
for (const f of chunks) {
  const kb = gz(join(jsDir, f));
  if (kb > biggest.kb) biggest = { f, kb };
  if (kb > BUDGET_CHUNK_KB) {
    console.error(`FAIL: lazy chunk ${f} is ${kb.toFixed(1)} KB gzip, over ${BUDGET_CHUNK_KB} KB.`);
    failed = true;
  }
}
console.log(`${chunks.length} lazy chunks; largest ${biggest.f} ${biggest.kb.toFixed(1)} KB gzip (budget ${BUDGET_CHUNK_KB} KB each)`);
const total = readdirSync(jsDir).reduce((n, f) => n + statSync(join(jsDir, f)).size, 0) / 1024;
console.log(`all JS ${total.toFixed(0)} KB raw`);

// Round 13 (D-125): what the service worker downloads on the first visit, and no translation chunk in it.
const sw = readFileSync(join(dist, 'sw.js'), 'utf8');
const precache: string[] = JSON.parse(sw.match(/const PRECACHE = (\[[^\n]*\]);/)?.[1] ?? 'null') ?? [];
if (!precache.length) throw new Error('No PRECACHE list found in sw.js');
const bases = translationBases(join(__dirname, '..'));
let precacheKb = 0;
for (const p of precache) {
  if (chunkLanguage(p, bases)) {
    console.error(`FAIL: ${p} is a translation chunk in the precache list.`);
    failed = true;
  }
  precacheKb += gz(join(dist, p === '/' ? 'index.html' : p.slice(1)));
}
const langs: Record<string, string[]> = JSON.parse(sw.match(/const LANGS = (\{[^\n]*\});/)?.[1] ?? '{}');
const langKb = Object.entries(langs).map(([l, fs]) => `${l} ${fs.length} chunks ${fs.reduce((n, f) => n + gz(join(dist, f.slice(1))), 0).toFixed(0)} KB`);
console.log(`precache ${precache.length} files ${precacheKb.toFixed(1)} KB gzip (budget ${BUDGET_PRECACHE_KB} KB); on first use: ${langKb.join(', ')}`);
if (precacheKb > BUDGET_PRECACHE_KB) {
  console.error(`FAIL: the first visit precaches ${precacheKb.toFixed(1)} KB gzip, over the ${BUDGET_PRECACHE_KB} KB budget.`);
  failed = true;
}
process.exit(failed ? 1 : 0);
