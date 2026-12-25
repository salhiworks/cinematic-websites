// Checks the website before you show it to anyone: node tools/check.mjs
//   --url http://localhost:4801   also ask a running preview (or the live website) for the important files
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), site = join(root, 'site');
const starter = JSON.parse(readFileSync(join(root, 'starter.json'), 'utf8'));
const wrong = [], look = [], good = [];
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const all = walk(site), rel = f => relative(site, f).split('\\').join('/');
const read = f => readFileSync(f, 'utf8');

/* every file a page asks for must exist */
let refs = 0; const used = new Set();
const want = (from, ref) => {
  ref = ref.trim(); if (!ref || /^(https?:|mailto:|tel:|data:|blob:|#|javascript:)/i.test(ref)) return;
  refs++; const clean = decodeURIComponent(ref.split(/[?#]/)[0]); if (!clean) return;
  const f = clean.startsWith('/') ? join(site, clean) : resolve(dirname(from), clean); used.add(f);
  if (!existsSync(f)) wrong.push(`${rel(from)} asks for ${ref}, which is not there.`);
};
const pages = all.filter(f => f.endsWith('.html'));
for (const f of pages) {
  const t = read(f);
  for (const m of t.matchAll(/\s(?:src|href|poster|data-src|data-image)="([^"]+)"/g)) want(f, m[1]);
  for (const m of t.matchAll(/\s(?:srcset|imagesrcset)="([^"]+)"/g)) m[1].split(',').forEach(p => want(f, p.trim().split(/\s+/)[0]));
  for (const m of t.matchAll(/url\((['"]?)([^)'"]+)\1\)/g)) want(f, m[2]);
  const n = (re) => (t.match(re) || []).length, name = rel(f);
  if (!/<html[^>]+lang="/.test(t)) wrong.push(`${name}: the language is missing on <html>.`);
  if (!/<title>[^<]{3,}/.test(t)) wrong.push(`${name}: the page title is missing.`);
  if (!/name="description" content="[^"]{20,}/.test(t)) look.push(`${name}: the description for search results is missing or very short.`);
  if (!/name="viewport"/.test(t)) wrong.push(`${name}: the viewport line for phones is missing.`);
  if (n(/<h1[\s>]/g) !== 1) wrong.push(`${name}: there should be exactly one main heading (h1), there are ${n(/<h1[\s>]/g)}.`);
  for (const m of t.matchAll(/<img\b[^>]*>/g)) if (!/\salt=/.test(m[0])) wrong.push(`${name}: a picture has no description (alt): ${m[0].slice(0, 80)}`);
  const ids = [...t.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]), twice = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (twice.length) wrong.push(`${name}: the same id is used twice: ${[...new Set(twice)].join(', ')}`);
  for (const m of t.matchAll(/\shref="#([^"]+)"/g)) if (!ids.includes(m[1])) wrong.push(`${name}: a link points to #${m[1]}, which is not on the page.`);
}
for (const f of all.filter(f => f.endsWith('.css'))) for (const m of read(f).matchAll(/url\((['"]?)([^)'"]+)\1\)/g)) want(f, m[2]);
if (!wrong.length) good.push(`${pages.length} page${pages.length > 1 ? 's' : ''}, ${refs} links to files: all there`);

/* the film */
let demoFilm = false;
try {
  const film = JSON.parse(read(join(site, 'film', 'film.js')).replace(/^[^{]*/, '').replace(/;\s*$/, ''));
  let ok = true, line = []; demoFilm = film.original === true;
  for (const [k, s] of Object.entries(film.sets)) {
    const files = readdirSync(join(site, s.path)).filter(f => f.endsWith('.' + film.ext)), empty = files.filter(f => statSync(join(site, s.path, f)).size < 200);
    if (files.length !== film.frames) { ok = false; wrong.push(`The film for ${k} has ${files.length} pictures; film.js says ${film.frames}. Build it again or run: node tools/media.mjs restore`); }
    if (empty.length) { ok = false; wrong.push(`${empty.length} pictures of the film for ${k} are empty. Build the film again.`); }
    line.push(`${k} ${(files.reduce((a, f) => a + statSync(join(site, s.path, f)).size, 0) / 1048576).toFixed(1)} MB`);
  }
  if (ok) good.push(`film: ${film.frames} pictures, ${film.chapters.length} chapters (${line.join(', ')})`);
} catch (e) { wrong.push('The film cannot be read: ' + e.message); }

/* things that are easy to forget */
const text = [...pages, ...all.filter(f => /[\\/]js[\\/](settings|site)\.js$|\.(css|svg|webmanifest)$/.test(f))].map(f => [rel(f), read(f)]);
const settings = text.find(([f]) => f.endsWith('settings.js'))?.[1] || '';
const value = k => (new RegExp(`\\b${k}\\s*:\\s*(['"\`])(.*?)\\1`).exec(settings) || [])[2];
if (!value('email') && !value('endpoint')) look.push('The enquiry form is in demonstration mode. Put your email address in site/js/settings.js to switch it on.');
const brand = value('brand');
if (brand && brand.toLowerCase() !== starter.brand.toLowerCase()) {
  const word = new RegExp(`(?<![\\w/.-])${starter.brand}(?![\\w-])`, 'gi');
  for (const [f, t] of text) { const n = (t.match(word) || []).length; if (n) look.push(`${f} still says "${starter.brand}" ${n} time${n > 1 ? 's' : ''}.`); }
  if (demoFilm) look.push('The film is still the demonstration film.');
  try {
    const first = JSON.parse(read(join(root, 'media', 'originals.json'))), same = Object.keys(first).filter(f => existsSync(join(site, f)) && createHash('sha256').update(readFileSync(join(site, f))).digest('hex').slice(0, 16) === first[f]);
    if (same.length) look.push(`${same.length} picture${same.length > 1 ? 's are' : ' is'} still from the demonstration: ${same.join(', ')}`);
  } catch { /* the list of the first pictures is not there */ }
}
if (/https:\/\/example\.(com|org)/.test(text.map(x => x[1]).join(''))) look.push('The page still has the address https://example.com. Put your real address there once you have one (it is used when the page is shared).');
const junk = all.filter(f => /(^|[\\/])(\.DS_Store|Thumbs\.db)$|\.(mov|psd|zip)$/i.test(f)); if (junk.length) look.push('Files that do not belong on a website: ' + junk.map(rel).join(', '));
const big = all.filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f) && !rel(f).startsWith('film/') && statSync(f).size > 900 * 1024); if (big.length) look.push('Very large pictures: ' + big.map(f => `${rel(f)} (${(statSync(f).size / 1048576).toFixed(1)} MB)`).join(', '));
good.push(`whole website: ${all.length} files, ${(all.reduce((a, f) => a + statSync(f).size, 0) / 1048576).toFixed(1)} MB`);

/* a running copy */
const i = process.argv.indexOf('--url');
if (i > -1) {
  const base = (process.argv[i + 1] || '').replace(/\/?$/, '/'); let n = 0;
  for (const p of ['', 'css/site.css', 'js/film.js', 'js/site.js', 'js/settings.js', 'film/film.js', 'film/desktop/0001.webp', 'film/phone/0001.webp']) {
    try { const r = await fetch(base + p, { signal: AbortSignal.timeout(15000) }), b = await r.arrayBuffer(); if (!r.ok || !b.byteLength) wrong.push(`${base + p} answers ${r.status}.`); else if (p.endsWith('.webp') && !/image\/webp/.test(r.headers.get('content-type') || '')) wrong.push(`${base + p} is not sent as a picture (${r.headers.get('content-type')}).`); else n++; }
    catch (e) { wrong.push(`${base + p} cannot be reached (${e.message}).`); }
  }
  if (n === 8) good.push(`${base} answers, and the film loads`);
}
good.forEach(x => console.log('✓ ' + x)); look.forEach(x => console.log('! ' + x)); wrong.forEach(x => console.log('✗ ' + x));
console.log(wrong.length ? `\n${wrong.length} thing${wrong.length > 1 ? 's' : ''} to fix.` : '\nEverything needed is in place.');
process.exit(wrong.length ? 1 : 0);
