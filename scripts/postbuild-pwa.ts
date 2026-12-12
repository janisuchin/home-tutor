/**
 * Turns the Expo web export (dist/) into an installable, offline-first PWA:
 *  - dist/manifest.webmanifest
 *  - dist/sw.js: precaches the app shell, the content catalogue and the shared lazy screens;
 *    caches content packs and other lazy bundles on first use; serves the app offline; never caches /api.
 *    Round 13 (D-125): Hindi and Gujarati translation chunks are not precached (scripts/pwa-precache.ts).
 *    They are cached on first use, and once the family's language is Hindi or Gujarati the page asks
 *    the worker (`cache-language` message) to fetch the rest of that one language in the background.
 *  - injects manifest, icons, theme colour, print styles and the service worker into index.html.
 */
import { readFileSync, writeFileSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';
import { languageSaveRanks, planPrecache, translationBases } from './pwa-precache';
import { serviceWorkerSource } from './sw-source';

const root = join(__dirname, '..');
// HT_DIST picks the output folder (dist-unlocked for the review edition).
const dist = join(root, process.env.HT_DIST ?? 'dist');
const unlocked = process.env.EXPO_PUBLIC_EDITION === 'unlocked';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const manifest = {
  name: 'Home Tutor',
  short_name: 'Home Tutor',
  description: 'Free, offline-first home learning for children aged 3 to 17.',
  start_url: '/',
  scope: '/',
  display: 'standalone',
  orientation: 'any',
  background_color: '#FFF9F0',
  theme_color: '#C2410C',
  lang: 'en',
  dir: 'auto',
  categories: ['education', 'kids'],
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
  ],
};
writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

const files = walk(dist).map((f) => '/' + relative(dist, f).split('\\').join('/'));
// App shell: html, the entry JS chunks referenced by index.html, icons, manifest, catalogue.
const html = readFileSync(join(dist, 'index.html'), 'utf8');
const entryScripts = [...html.matchAll(/src="([^"]+\.js)"/g)].map((m) => m[1]);
const bases = translationBases(root);
const { shell, languages } = planPrecache(files, entryScripts, bases, languageSaveRanks(root));
// Every translation file must have become a chunk the worker knows (else a language chunk could slip
// into the precache under another name, or never be cached for offline use).
for (const [lang, set] of Object.entries(bases)) {
  if (languages[lang].length < set.size) throw new Error(`postbuild-pwa: ${set.size} ${lang} translation files but only ${languages[lang].length} ${lang} chunks found`);
}
const hash = createHash('sha256').update(JSON.stringify(shell)).update(JSON.stringify(languages)).update(html).digest('hex').slice(0, 10);

const sw = serviceWorkerSource(hash, shell, languages);
writeFileSync(join(dist, 'sw.js'), sw);

const head = `
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="apple-touch-icon" href="/icon-192.png" />
    <meta name="description" content="Free, offline-first home learning for children aged 3 to 17: core subjects, life skills, first aid, nature, money, languages and real projects." />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="color-scheme" content="light" />
    <style>
      body { background: #FFF9F0; }
      @page { size: A4; margin: 10mm; }
      @media print {
        html, body { height: auto !important; overflow: visible !important; background: #fff !important; }
        #root, #root * { overflow: visible !important; }
        [data-noprint] { display: none !important; }
      }
    </style>`;
const reg = `
    <script>
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
      }
    </script>`;
// Review edition (D-051): never indexed by search engines.
const robots = unlocked ? '\n    <meta name="robots" content="noindex, nofollow" />' : '';
if (unlocked) {
  writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  const hp = join(dist, '_headers');
  writeFileSync(hp, readFileSync(hp, 'utf8').replace('/*\n', '/*\n  X-Robots-Tag: noindex, nofollow\n'));
}
let out = html.replace('</head>', head + robots + '\n  </head>').replace('</body>', reg + '\n  </body>');
out = out.replace('<noscript> You need to enable JavaScript to run this app. </noscript>', '<noscript>Home Tutor needs JavaScript. Please enable it in your browser settings.</noscript>');
writeFileSync(join(dist, 'index.html'), out);
// Static hosts without SPA fallback still serve deep links.
copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));

const total = files.reduce((n, f) => n + statSync(join(dist, f)).size, 0);
const langCount = Object.entries(languages).map(([l, f]) => `${l} ${f.length}`).join(', ');
console.log(`PWA ready: ${shell.length} precached files, translation chunks on first use (${langCount}), sw ${hash}, dist ${Math.round(total / 1024)} KB`);
