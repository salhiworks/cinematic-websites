// Film and picture tool. Turns a video into the scroll film of this website.
//
//   node tools/media.mjs setup                 get the two helpers it needs (once, inside this project)
//   node tools/media.mjs check                 look at the video in media-input/ and say if it fits
//   node tools/media.mjs build                 make the film from it (the old film is kept in backups/)
//   node tools/media.mjs sheet                 one picture with the whole film on it, to find the chapters
//                                              (--from 0.4 --to 0.6 looks closer at a part, --phone shows the film for phones)
//   node tools/media.mjs chapters 0 0.35 0.7 1 say where in the film each chapter is
//   node tools/media.mjs picture IN OUT        fit a photo into the place of an existing picture in site/
//   node tools/media.mjs restore               bring the previous film back ("restore original": the film this website came with)
//
// Options for check and build:
//   --from 1.5 --to 9     use only this part of the video (seconds)
//   --reverse             play it backwards
//   --focus 0.6           what a phone sees: 0 = left edge, 0.5 = middle, 1 = right edge
//   --focus "0:0.5 1:0.7" the same, moving during the film (film position : place)
//   --zoom 0.6            for wide products: phones see more of the width. 1 = as large as possible, 0.45 = the whole width
//   --background "#E4E1DA" or none   even out a plain studio background to this color
//   --whole               show the whole picture on that background instead of filling the window
//   --chapters "0 0.4 1"  set the chapters while building
//   --force               build although the check says the video does not fit
//
// Options for picture:
//   --position left       which part of the photo stays when it has another shape: left, right, top, bottom, center (otherwise the busiest part)
//   --whole               show the whole photo and fill the rest with its background color
//   --background "#E4E1DA"  even out a plain background to exactly this color, for example the color of the page
//   --size 1600x2000      make it this size instead of the size of the old picture
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, renameSync, rmSync, statSync, cpSync, chmodSync } from 'node:fs';
import { dirname, join, resolve, basename, extname, relative, delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const P = (...a) => join(root, ...a);
const plan = JSON.parse(readFileSync(P('media', 'plan.json'), 'utf8'));
const say = (...a) => console.log(...a);
const fail = (msg, code = 1) => { console.error('\nSTOP: ' + msg); process.exit(code); };
const [cmd, ...rest] = process.argv.slice(2);
const opt = {}, args = [];
for (let i = 0; i < rest.length; i++) {
  if (!rest[i].startsWith('--')) { args.push(rest[i]); continue; }
  const k = rest[i].slice(2);
  opt[k] = ['reverse', 'force', 'whole', 'json', 'phone'].includes(k) ? true : rest[++i];
}
const VIDEO = new Set(['.mp4', '.mov', '.m4v', '.webm', '.mkv']);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mb = n => (n / 1048576).toFixed(1) + ' MB';

/* ---- the two helpers ------------------------------------------------------ */
const need = createRequire(P('tools', 'media', 'package.json'));
function helpers(quiet) {
  let sharp, ffmpeg;
  try { sharp = need('sharp'); } catch { /* not installed yet */ }
  if (spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0) ffmpeg = 'ffmpeg';
  if (!ffmpeg) { try { const p = need('@ffmpeg-installer/ffmpeg').path; if (process.platform !== 'win32') chmodSync(p, 0o755); /* newer npm versions skip the install step that does this */ if (spawnSync(p, ['-version'], { stdio: 'ignore' }).status === 0) ffmpeg = p; } catch { /* not installed yet */ } }
  if (!quiet && (!sharp || !ffmpeg)) fail('The film helpers are not here yet. Run: node tools/media.mjs setup', 3);
  return { sharp, ffmpeg };
}
function setup() {
  const h = helpers(true);
  if (h.sharp && h.ffmpeg) return say('Ready: the film helpers are already here.');
  say('Getting the film helpers into tools/media/ (about 100 MB, only inside this project)…');
  const r = spawnSync('npm ci --no-audit --no-fund --loglevel=error', { cwd: P('tools', 'media'), stdio: 'inherit', shell: true, env: { ...process.env, PATH: dirname(process.execPath) + delimiter + (process.env.PATH || process.env.Path || '') } });
  if (r.status !== 0) fail('The helpers could not be downloaded. Check the internet connection and run this again. Nothing on the website was changed.', 3);
  const n = helpers(true);
  if (!n.sharp) fail('The picture helper (sharp) does not run on this computer.', 3);
  if (!n.ffmpeg) fail('The video helper (ffmpeg) does not run on this computer. Install ffmpeg, then run this again.', 3);
  say('Ready.');
}

/* ---- looking at a video ---------------------------------------------------- */
function inputs() {
  if (args.length) return args.map(a => resolve(process.cwd(), a)).map(f => existsSync(f) ? f : fail('There is no file at ' + f, 2));
  const dir = P('media-input');
  const v = existsSync(dir) ? readdirSync(dir).filter(f => VIDEO.has(extname(f).toLowerCase()) && !f.startsWith('.')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })) : [];
  if (!v.length) fail('There is no video in the media-input folder yet. Put one .mp4 or .mov file there and run this again.', 2);
  const most = plan.film.clips || 1;
  if (v.length > most) fail(`There are ${v.length} videos in media-input (${v.join(', ')}). This website plays ${most === 1 ? 'one' : 'up to ' + most}. Name the one to use: node tools/media.mjs ${cmd} "media-input/${v[0]}"`, 2);
  return v.map(f => join(dir, f));
}
function probe(ffmpeg, file) {
  const r = spawnSync(ffmpeg, ['-hide_banner', '-i', file], { encoding: 'utf8' }), t = r.stderr || '';
  const line = t.split('\n').find(l => /Stream .*Video:/.test(l) && !/attached pic/.test(l));
  const d = /Duration: (\d+):(\d+):([\d.]+)/.exec(t), s = line && /,\s*(\d{2,5})x(\d{2,5})/.exec(line);
  if (!line || !d || !s) return { file, error: 'This file is not a video that can be read. Export it again as an MP4 (H.264).' };
  let w = +s[1], h = +s[2];
  const turn = /rotation of (-?[\d.]+)/.exec(t) || /rotate\s*:\s*(-?\d+)/.exec(t);
  if (turn && Math.abs(Math.round(+turn[1])) % 180 === 90) [w, h] = [h, w];
  const fps = +(/([\d.]+) fps/.exec(line) || /([\d.]+) tbr/.exec(line) || [0, 24])[1];
  return { file, w, h, fps, seconds: +d[1] * 3600 + +d[2] * 60 + +d[3], hdr: /bt2020|smpte2084|arib-std-b67/.test(line), codec: /Video: (\w+)/.exec(line)[1] };
}
function part(v) {
  const from = clamp(+(opt.from ?? 0), 0, v.seconds), to = clamp(+(opt.to ?? v.seconds), 0, v.seconds);
  if (!(to - from > 0.5)) fail(`--from ${from} and --to ${to} leave nothing of a video that is ${v.seconds.toFixed(1)} seconds long.`, 2);
  return { from, len: to - from };
}
// Small grey pictures of the whole clip: enough to find cuts, stillness, darkness and where the subject is.
function thumbs(ffmpeg, v) {
  const { from, len } = part(v), W = 160, H = 90, rate = Math.min(v.fps, 12);
  const r = spawnSync(ffmpeg, ['-v', 'error', '-ss', String(from), '-t', String(len), '-i', v.file, '-an', '-vf', `fps=${rate},scale=${W}:${H},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 28 });
  const n = Math.floor((r.stdout?.length || 0) / (W * H));
  if (n < 4) return null;
  const f = Array.from({ length: n }, (_, i) => r.stdout.subarray(i * W * H, (i + 1) * W * H));
  const diff = f.slice(1).map((a, i) => { let s = 0; for (let k = 0; k < a.length; k++) s += Math.abs(a[k] - f[i][k]); return s / a.length / 255; });
  const light = f.map(a => { let s = 0; for (const x of a) s += x; return s / a.length / 255; });
  return { f, W, H, rate, diff, light, from };
}
function study(v, t) {
  const F = plan.film, bad = [], note = [], len = part(v).len, sorted = [...t.diff].sort((a, b) => a - b), mid = sorted[sorted.length >> 1] || 0;
  const cuts = t.diff.map((d, i) => ({ d, i })).filter(({ d, i }) => d > 0.09 && d > 4 * Math.max(mid, ...[t.diff[i - 1], t.diff[i + 1]].filter(x => x !== undefined && x < d * 0.8), 0.004)).map(({ i }) => ((i + 1) / t.rate + t.from).toFixed(1));
  if (len < F.seconds.min) bad.push(`It is ${len.toFixed(1)} seconds long. This film needs at least ${F.seconds.min} (best: ${F.seconds.best}).`);
  if (len > F.seconds.max) bad.push(`It is ${len.toFixed(1)} seconds long. Use a part of up to ${F.seconds.max} seconds: --from … --to …`);
  if (Math.min(v.w, v.h) < 540) bad.push(`It is only ${v.w}×${v.h}. It would look blurred. Use 1920×1080.`);
  else if (v.w < F.minWidth) note.push(`It is ${v.w}×${v.h}. It works, but 1920×1080 is sharper.`);
  const a = v.w / v.h;
  const whole = F.background ? ', or add --whole to show all of it on the plain background' : '';
  if (a < 0.9 && !opt.whole) bad.push(`It is upright. A computer shows a wide window, so more than half of it would be cut off. Use a wide video (16:9)${whole}.`);
  else if (a < 1.2 && !opt.whole) note.push(`It is nearly square. A computer shows a wide window, so the top and bottom are cut. A 16:9 video fits better${whole}.`);
  if (a > 2.1) note.push('It is very wide. The left and right ends are cut.');
  if (cuts.length) (cuts.length > 1 || !opt.to ? bad : note).push(`There is a hard cut at ${cuts.join(', ')} s. Scrolling needs one unbroken shot. Use one side of the cut: --from … --to …`);
  if (mid < 0.0006 && Math.max(...t.diff) < 0.004) bad.push('Almost nothing moves in it. It would look like a still picture.');
  if (v.fps * len < F.minFrames) note.push(`It has only ${Math.round(v.fps * len)} pictures. Slow scrolling may look stepped.`);
  if (t.light[0] < 0.02 && t.light[Math.min(6, t.light.length - 1)] > 0.06) note.push('It fades in from black. Start after the fade: --from 0.5');
  if (v.hdr) note.push('It is an HDR video. Colors can look pale; a normal (SDR) export is safer.');
  return { bad, note, len, cuts };
}
// Where should a phone look? Follow the busiest part of the picture, slowly.
function autoFocus(t, share) {
  const w = Math.max(8, Math.round(share * t.W)), seen = [], raw = t.f.map(a => {
    const col = new Float64Array(t.W);
    for (let y = 1; y < t.H - 1; y++) for (let x = 1; x < t.W - 1; x++) { const k = y * t.W + x; col[x] += Math.max(0, Math.abs(a[k + 1] - a[k - 1]) + Math.abs(a[k + t.W] - a[k - t.W]) - 10); }
    let best = 0, at = (t.W - w) / 2, s = 0; const sum = [0]; for (let x = 0; x < t.W; x++) sum.push(s += col[x]);
    for (let x = 0; x + w <= t.W; x++) { const c = (x + w / 2) / t.W, v = (sum[x + w] - sum[x]) * (1 - 0.5 * Math.abs(c - 0.5)); if (v > best) { best = v; at = x; } }
    seen.push(s ? (sum[at + w] - sum[at]) / s : 1);
    return (at + w / 2) / t.W;
  });
  const R = Math.max(2, Math.round(raw.length / 5));
  const path = [0, 0.2, 0.4, 0.6, 0.8, 1].map(p => { const c = p * (raw.length - 1); let s = 0, n = 0; raw.forEach((v, i) => { const g = Math.exp(-(((i - c) / R) ** 2)); s += v * g; n += g; }); return [p, +(s / n).toFixed(3)]; });
  const low = seen.map((v, i) => ({ v, p: i / Math.max(1, seen.length - 1) })).filter(x => x.v < 0.62);
  path.wide = low.length > seen.length / 8 ? [low[0].p, low[low.length - 1].p] : null;
  return path;
}
function focusPath(value, t, share) {
  if (Array.isArray(value)) return value;
  if (value === undefined || value === 'auto') return autoFocus(t, share);
  const list = String(value).trim().split(/[\s,]+/).map(x => x.split(':').map(Number));
  const out = list.length === 1 && list[0].length === 1 ? [[0, list[0][0]]] : list;
  if (out.some(p => p.some(n => !Number.isFinite(n) || n < 0 || n > 1))) fail('--focus wants numbers from 0 to 1, for example 0.5 or "0:0.5 1:0.7".', 2);
  return out;
}
const along = (path, p) => { for (let i = 1; i < path.length; i++) if (p <= path[i][0]) { const [a, x] = path[i - 1], [b, y] = path[i], t = clamp((p - a) / (b - a || 1), 0, 1); return x + (y - x) * t * t * (3 - 2 * t); } return path[path.length - 1][1]; };
function describe(v, s) {
  say(`\n${basename(v.file)}: ${v.w}×${v.h}, ${v.seconds.toFixed(1)} s, ${v.fps} pictures a second, ${mb(statSync(v.file).size)}`);
  s.bad.forEach(x => say('  ✗ ' + x)); s.note.forEach(x => say('  ! ' + x));
  if (!s.bad.length) say(s.note.length ? '  → It can be used.' : '  ✓ It fits.');
}
function look() {
  const { ffmpeg } = helpers();
  return inputs().map(file => {
    const v = probe(ffmpeg, file); if (v.error) { say(`\n${basename(file)}`); fail(v.error, 2); }
    const t = thumbs(ffmpeg, v); if (!t) fail(`${basename(file)} could not be played. It may be damaged. Export it again as an MP4 (H.264).`, 2);
    const s = study(v, t); describe(v, s); return { v, t, s };
  });
}

/* ---- making the film --------------------------------------------------------- */
const hex = c => /^#?([0-9a-f]{6})$/i.test(c || '') ? [0, 2, 4].map(i => parseInt(c.replace('#', '').slice(i, i + 2), 16)) : null;
function edges(w, h, c, x = 0.035, y = 0.08) {
  const col = `rgb(${c})`, g = (id, d) => `<linearGradient id="${id}" ${d}><stop offset="0" stop-color="${col}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${g('l', 'x1="0" x2="1" y1="0" y2="0"')}${g('r', 'x1="1" x2="0" y1="0" y2="0"')}${g('t', 'x1="0" x2="0" y1="0" y2="1"')}${g('b', 'x1="0" x2="0" y1="1" y2="0"')}<rect width="${w * x}" height="${h}" fill="url(#l)"/><rect x="${w * (1 - x)}" width="${w * x}" height="${h}" fill="url(#r)"/><rect width="${w}" height="${h * y}" fill="url(#t)"/><rect y="${h * (1 - y)}" width="${w}" height="${h * y}" fill="url(#b)"/></svg>`);
}
function rim(buf, w, h) { // middle color of the outer edge of a picture
  const pick = [[], [], []], s = 12, put = (x, y) => { const k = (y * w + x) * 3; for (let c = 0; c < 3; c++) pick[c].push(buf[k + c]); };
  for (let x = 0; x < w; x += s) { put(x, 3); put(x, h - 4); } for (let y = 0; y < h; y += s) { put(3, y); put(w - 4, y); }
  return pick.map(a => a.sort((p, q) => p - q)[a.length >> 1]);
}
function calm(buf, bg, T = 12) { // pictures from a video have faint noise on a plain background: anything nearly that color becomes exactly that color
  for (let k = 0; k < buf.length; k += 3) {
    const far = Math.max(Math.abs(buf[k] - bg[0]), Math.abs(buf[k + 1] - bg[1]), Math.abs(buf[k + 2] - bg[2]));
    if (far && far < T) { const t = far / T, m = t * t; for (let c = 0; c < 3; c++) buf[k + c] = Math.round(bg[c] + (buf[k + c] - bg[c]) * m); }
  }
  return buf;
}
async function onSoft(sharp, im, S, h, bg) { // a wide picture on an upright one: above and below it, its own edges go on, out of focus
  const raw = await im.raw().toBuffer(), info = { raw: { width: S.width, height: h, channels: 3 } }, fade = Math.min(0.16, (S.height - h) / S.height);
  const top = (S.height - h) >> 1, mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${S.width}" height="${h}"><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="${fade}" stop-color="#fff"/><stop offset="${1 - fade}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
  const strip = async (y, tall) => sharp(await sharp(raw, info).extract({ left: 0, top: y, width: S.width, height: Math.max(8, Math.round(h * 0.05)) }).resize(48, 4, { fit: 'fill' }).blur(2).png().toBuffer()).resize(S.width, tall, { fit: 'fill', kernel: 'cubic' }).png().toBuffer();
  const half = S.height >> 1, base = bg ? sharp({ create: { width: S.width, height: S.height, channels: 3, background: { r: bg[0], g: bg[1], b: bg[2] } } })
    : sharp({ create: { width: S.width, height: S.height, channels: 3, background: '#000' } }).composite([{ input: await strip(0, half), left: 0, top: 0 }, { input: await strip(h - Math.max(8, Math.round(h * 0.05)), S.height - half), left: 0, top: half }]);
  const cut = await sharp(raw, info).ensureAlpha().composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  return sharp(await sharp(await base.png().toBuffer()).composite([{ input: cut, left: 0, top }]).removeAlpha().raw().toBuffer(), { raw: { width: S.width, height: S.height, channels: 3 } });
}
async function eachPicture(ffmpeg, v, filter, w, h, use) {
  const { from, len } = part(v), size = w * h * 3;
  const p = spawn(ffmpeg, ['-v', 'error', '-ss', String(from), '-t', String(len), '-i', v.file, '-an', '-vf', filter + ',format=rgb24', '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'pipe'] });
  let err = '', have = [], n = 0, count = 0; p.stderr.on('data', d => { err += d; });
  const ended = new Promise(ok => p.on('close', ok));
  for await (const chunk of p.stdout) {
    have.push(chunk); n += chunk.length;
    if (n < size) continue;
    let all = Buffer.concat(have, n);
    while (all.length >= size) { await use(Buffer.from(all.subarray(0, size)), count++); all = all.subarray(size); }
    have = [all]; n = all.length;
  }
  if (await ended) throw new Error(err.trim().split('\n').pop() || 'the video could not be read');
  return count;
}
async function build() {
  const { sharp, ffmpeg } = helpers(), F = plan.film, clips = look();
  if (clips.some(c => c.s.bad.length) && !opt.force) fail('The film was not changed. Fix the points marked ✗, or add --force to use the video anyway.', 2);
  const shipped = opt.focus === 'plan', bg = opt.background === 'none' ? null : hex(opt.background || F.background);
  if (opt.background && opt.background !== 'none' && !bg) fail('--background wants a color like "#E4E1DA", or none.', 2);
  say('\nMaking the film. This usually takes one to five minutes…');
  const total = clips.reduce((s, c) => s + c.s.len, 0), have = Math.floor(clips.reduce((s, c) => s + c.s.len * c.v.fps, 0));
  const N = Math.max(12, Math.min(+(opt.frames || F.frames), have));
  const zoom = opt.zoom === undefined ? 1 : +opt.zoom; if (!(zoom > 0.2 && zoom <= 1)) fail('--zoom wants a number from 0.45 to 1, for example 0.6.', 2);
  // the same video again (only another focus, for example): the chapters that were set for it stay
  const same = o => JSON.stringify([o?.from, ...['from', 'to', 'reverse'].map(k => o?.options?.[k] ?? null)]);
  let before = null, was = null; try { before = JSON.parse(readFileSync(P('media', 'film-source.json'), 'utf8')); was = readFilm(); } catch { /* the first own film */ }
  const again = !shipped && was && !was.original && same(before) === same({ from: clips.map(c => basename(c.v.file)), options: opt }) && was.chapters.length === F.chapters.length;
  const chapters = opt.chapters ? readChapters(String(opt.chapters).trim().split(/[\s,]+/)) : again ? was.chapters : F.chapters;
  const work = P('.work', 'film-' + process.pid); rmSync(work, { recursive: true, force: true });
  const sets = {}, started = Date.now(); let bytes = 0;
  try {
    await Promise.all(['desktop', 'phone'].map(async name => {
      const S = F[name]; if (!S) return;
      mkdirSync(join(work, name), { recursive: true });
      const over = bg ? edges(S.width, S.height, bg, ...(F.edge || [])) : null, phone = name === 'phone', step = Math.ceil(N / 4);
      let at = 0; const q = [];
      for (const c of clips) {
        const quota = Math.round(N * c.s.len / total), left = c === clips[clips.length - 1] ? N - at : quota;
        const less = phone && zoom < 1 && !(opt.whole && bg), k = less ? Math.max(S.width / c.v.w, S.height / c.v.h * zoom) : (opt.whole && bg ? Math.min : Math.max)(S.width / c.v.w, S.height / c.v.h);
        const even = n => Math.max(2, 2 * Math.round(n / 2)), w = opt.whole && bg ? even(c.v.w * k) : Math.max(S.width, even(c.v.w * k)), h = less ? Math.min(S.height, even(c.v.h * k)) : opt.whole && bg ? even(c.v.h * k) : Math.max(S.height, even(c.v.h * k));
        const path = shipped ? S.focus || [[0, 0.5]] : phone ? focusPath(opt.focus, c.t, clamp(S.width / w, 0, 1)) : [[0, 0.5]];
        if (phone && !shipped && !(opt.whole && bg)) {
          say(`  phones look here (film position:place): ${path.map(x => x.join(':')).join(' ')}   change it with --focus`);
          if (path.wide && zoom === 1) say(`  ! Between ${path.wide.map(x => x.toFixed(2)).join(' and ')} the product may be wider than a phone shows. Look at the sheet with --phone. If it is cut off, build again with --zoom 0.6`);
        }
        const base = at; let lastFile = null;
        const got = await eachPicture(ffmpeg, c.v, `fps=${(left / c.s.len).toFixed(6)}:round=near,scale=${w}:${h}:flags=lanczos,setsar=1`, w, h, async (raw, i) => {
          if (i >= left) return;
          const n = base + (opt.reverse ? left - 1 - i : i), p = n / (N - 1), file = join(work, name, String(n + 1).padStart(4, '0') + '.webp');
          let im = sharp(raw, { raw: { width: w, height: h, channels: 3 } });
          if (opt.whole && bg) im = im.extend({ top: (S.height - h) >> 1, bottom: (S.height - h + 1) >> 1, left: (S.width - w) >> 1, right: (S.width - w + 1) >> 1, background: { r: bg[0], g: bg[1], b: bg[2] } });
          else if (less) im = await onSoft(sharp, im.extract({ left: clamp(Math.round(along(path, p) * w - S.width / 2), 0, w - S.width), top: 0, width: S.width, height: h }), S, h, bg);
          else im = im.extract({ left: clamp(Math.round(along(path, p) * w - S.width / 2), 0, w - S.width), top: (h - S.height) >> 1, width: S.width, height: S.height });
          if (bg) { const r = rim(raw, w, h), g = r.map((x, j) => clamp(bg[j] / Math.max(1, x), 0.8, 1.25)); im = sharp(calm(await im.linear(g, [0, 0, 0]).raw().toBuffer(), bg), { raw: { width: S.width, height: S.height, channels: 3 } }).composite([{ input: over }]); }
          q.push(im.webp({ quality: S.quality || F.quality, effort: 2, smartSubsample: true }).toFile(file)); lastFile = file;
          if (!phone && n % step === step - 1 && n < N - 1) say(`  … ${Math.round((n + 1) / N * 100)} %`);
          if (q.length >= 6) await Promise.all(q.splice(0));
        });
        await Promise.all(q.splice(0));
        for (let i = got; i < left; i++) cpSync(lastFile, join(work, name, String(base + (opt.reverse ? left - 1 - i : i) + 1).padStart(4, '0') + '.webp'));
        at += left;
      }
      const files = readdirSync(join(work, name)), size = files.reduce((s, f) => s + statSync(join(work, name, f)).size, 0); bytes += size;
      if (files.length !== N) throw new Error(`${files.length} of ${N} pictures were made`);
      for (const n of [1, (N >> 1) + 1, N]) { const m = await sharp(join(work, name, String(n).padStart(4, '0') + '.webp')).metadata(); if (m.width !== S.width || m.height !== S.height) throw new Error('a picture has the wrong size'); }
      sets[name] = { width: S.width, height: S.height, path: `film/${name}/`, bytes: size };
      await sharp(join(work, name, '0001.webp')).webp({ quality: 84 }).toFile(join(work, `poster-${name}.webp`));
      say(`  ${name === 'phone' ? 'for phones' : 'for computers'}: ${N} pictures, ${mb(size)}`);
    }));
    await share(sharp, work, sets, N, chapters);
    writeFilm(work, { version: stamp(), ...(shipped ? { original: true } : {}), frames: N, ext: 'webp', chapters, sets });
  } catch (e) { rmSync(work, { recursive: true, force: true }); fail('The film could not be made: ' + e.message + '. The website still has its old film.', 4); }
  swap(work);
  writeFileSync(P('media', 'film-source.json'), JSON.stringify({ made: new Date().toISOString(), from: clips.map(c => basename(c.v.file)), frames: N, options: { ...opt } }, null, 2) + '\n');
  say(`\nDone in ${Math.round((Date.now() - started) / 1000)} s. The new film is on the website (${mb(bytes)}).`);
  say(again && !opt.chapters ? `The chapters stay where you set them: ${chapters.join('  ')}` : 'Next: node tools/media.mjs sheet, look at the picture it makes, and set the chapters if they moved.');
}
const stamp = () => new Date().toISOString().replace(/\D/g, '').slice(2, 14);
async function share(sharp, dir, sets, N, chapters) {
  const at = plan.film.share ?? chapters[chapters.length - 1], f = String(Math.round(at * (N - 1)) + 1).padStart(4, '0');
  await sharp(join(dir, 'desktop', f + '.webp')).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82, mozjpeg: true }).toFile(join(dir, 'share.jpg'));
}
function writeFilm(dir, film) { writeFileSync(join(dir, 'film.js'), '// Written by tools/media.mjs. It lists the pictures of the film.\nwindow.FILM = ' + JSON.stringify(film, null, 2) + ';\n'); }
const readFilm = (dir = P('site', 'film')) => JSON.parse(readFileSync(join(dir, 'film.js'), 'utf8').replace(/^[^{]*/, '').replace(/;\s*$/, ''));
function swap(fresh) {
  const live = P('site', 'film'), keep = P('backups', 'film-' + stamp());
  mkdirSync(P('backups'), { recursive: true });
  if (existsSync(live)) renameSync(live, keep);
  try { renameSync(fresh, live); } catch (e) { if (existsSync(keep)) renameSync(keep, live); fail('The new film could not be put in place (' + e.message + '). The old film is still there.', 4); }
  rmSync(P('.work'), { recursive: true, force: true });
  if (existsSync(keep)) say(`The previous film is kept in ${relative(root, keep)}`);
}

/* ---- the smaller jobs ---------------------------------------------------------- */
function readChapters(list) {
  const c = list.map(Number), n = plan.film.chapters.length;
  if (c.length !== n) fail(`This website has ${n} chapters, so it needs ${n} numbers (${plan.film.chapterNames?.join(', ') || ''}).`, 2);
  if (c.some((x, i) => !Number.isFinite(x) || x < 0 || x > 1 || (i && x <= c[i - 1]))) fail('Chapters are numbers from 0 to 1, each larger than the one before.', 2);
  return c;
}
async function chapters() {
  const film = readFilm();
  if (!args.length) return say(plan.film.chapters.map((_, i) => `${i + 1}. ${plan.film.chapterNames?.[i] || 'chapter'}: ${film.chapters[i]}`).join('\n'));
  film.chapters = readChapters(args.join(' ').trim().split(/[\s,]+/)); film.version = stamp(); writeFilm(P('site', 'film'), film);
  const { sharp } = helpers(true); if (sharp) await share(sharp, P('site', 'film'), film.sets, film.frames, film.chapters);
  say('Chapters: ' + film.chapters.join('  '));
}
async function sheet() {
  const { sharp } = helpers(), film = readFilm(), out = P('media-check'); mkdirSync(out, { recursive: true });
  const set = opt.phone && film.sets.phone ? 'phone' : 'desktop', lo = clamp(+(opt.from ?? 0), 0, 1), hi = clamp(+(opt.to ?? 1), 0, 1); if (!(hi > lo)) fail('--from and --to are film positions from 0 to 1, for example --from 0.4 --to 0.6.', 2);
  const cols = set === 'phone' ? 7 : 5, n = 20, w = set === 'phone' ? 260 : 384, h = Math.round(w * film.sets[set].height / film.sets[set].width), step = (hi - lo) / n;
  const tiles = await Promise.all(Array.from({ length: n + 1 }, (_, i) => lo + i * step).map(async (p, i) => {
    const f = Math.round(p * (film.frames - 1)), near = film.chapters.findIndex(c => Math.abs(c - p) <= step / 2 + 1e-9), label = p.toFixed(step < 0.02 ? 3 : 2) + (near > -1 ? `  chapter ${near + 1}` : '');
    const tag = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${near > -1 ? 134 : 54}" height="24" fill="${near > -1 ? '#d9480f' : '#111'}"/><text x="7" y="17" font-family="Arial, sans-serif" font-size="14" fill="#fff">${label}</text></svg>`);
    return { input: await sharp(P('site', 'film', set, String(f + 1).padStart(4, '0') + '.webp')).resize(w, h).composite([{ input: tag }]).png().toBuffer(), left: (i % cols) * (w + 6), top: Math.floor(i / cols) * (h + 6) };
  }));
  const file = join(out, set === 'phone' ? 'film-sheet-phone.jpg' : 'film-sheet.jpg');
  await sharp({ create: { width: cols * (w + 6) - 6, height: Math.ceil((n + 1) / cols) * (h + 6) - 6, channels: 3, background: '#777' } }).composite(tiles).jpeg({ quality: 86 }).toFile(file);
  say(`The film on one picture${lo || hi < 1 ? ` (from ${lo} to ${hi})` : ''}${set === 'phone' ? ', as phones see it' : ''}: ` + relative(root, file));
}
async function picture() {
  const { sharp } = helpers(), [a, b] = args; if (!a || !b) fail('Say which photo and which place: node tools/media.mjs picture media-input/photo.jpg site/images/detail.webp', 2);
  const from = resolve(process.cwd(), a), to = resolve(process.cwd(), b); if (!existsSync(from)) fail('There is no file at ' + a, 2);
  if (relative(P('site'), to).startsWith('..')) fail('The second file must be inside site/.', 2);
  let size; if (existsSync(to)) { const m = await sharp(to).metadata(); size = [m.width, m.height]; }
  if (opt.size) { size = String(opt.size).split(/[x×]/i).map(Number); if (size.length !== 2 || size.some(n => !(n >= 16 && n <= 4000))) fail('--size wants a width and a height, for example 1600x2000.', 2); }
  const spots = ['left', 'right', 'top', 'bottom', 'center', 'attention', 'entropy']; if (opt.position && !spots.includes(opt.position)) fail('--position can be ' + spots.slice(0, 5).join(', ') + '.', 2);
  const bg = hex(opt.background); if (opt.background && !bg) fail('--background wants a color like "#E4E1DA".', 2);
  const src = await sharp(from).rotate().toBuffer({ resolveWithObject: true }).catch(() => fail('That photo cannot be read. Save it as a JPG or PNG.', 2));
  let im = sharp(src.data);
  if (bg || opt.whole) { // a plain background becomes exactly one color, and the photo can be shown whole on it
    const flat = await sharp(src.data).flatten({ background: opt.background || '#ffffff' }).resize({ width: 3000, height: 3000, fit: 'inside', withoutEnlargement: true }).toColourspace('srgb').raw().toBuffer({ resolveWithObject: true }), { width: w, height: h } = flat.info;
    const r = rim(flat.data, w, h), to = bg || r, box = { raw: { width: w, height: h, channels: 3 } };
    im = bg ? sharp(calm(await sharp(flat.data, box).linear(r.map((x, j) => clamp(to[j] / Math.max(1, x), 0.7, 1.4)), [0, 0, 0]).raw().toBuffer(), to, 16), box).composite([{ input: edges(w, h, to, 0.04, 0.04) }]) : sharp(flat.data, box);
    im = sharp(await im.png().toBuffer());
    if (opt.whole && size) im = im.resize(size[0], size[1], { fit: 'contain', background: { r: to[0], g: to[1], b: to[2] } });
  }
  if (size && !(opt.whole)) { im = im.resize(size[0], size[1], { fit: 'cover', position: opt.position || 'attention' }); if (src.info.width < size[0] * 0.7) say(`! The photo is only ${src.info.width} px wide; this place is ${size[0]} px. It may look soft.`); }
  else if (!size) im = im.resize({ width: 1600, withoutEnlargement: true });
  const e = extname(to).toLowerCase(), done = e === '.png' ? im.png() : e === '.jpg' || e === '.jpeg' ? im.jpeg({ quality: 84, mozjpeg: true }) : im.webp({ quality: 82 });
  const buf = await done.toBuffer(); mkdirSync(P('backups', 'pictures'), { recursive: true });
  const old = existsSync(to); if (old) cpSync(to, P('backups', 'pictures', stamp() + '-' + basename(to)));
  mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, buf);
  say(`${relative(root, to)} is ready (${size ? size.join('×') + ', ' : ''}${Math.round(buf.length / 1024)} KB).${old ? ' The old one is in backups/pictures.' : ''}`);
  if (size && !opt.size && src.info.width > size[0] * 1.6 && size[0] < 1200) say(`Your photo is larger than this place (${size[0]} px wide). For sharp pictures on good screens, add --size ${size[0] * 2}x${size[1] * 2}`);
}
function restore() {
  const all = existsSync(P('backups')) ? readdirSync(P('backups')).filter(d => d.startsWith('film-') && existsSync(P('backups', d, 'film.js'))).sort() : [], first = d => { try { return readFilm(P('backups', d)).original === true; } catch { return false; } };
  if (args[0] === 'original' && readFilm().original) return say('The original film is on the website already.');
  if (!all.length) fail('There is no earlier film to bring back.', 2);
  const pick = args[0] === 'original' ? all.find(first) : args[0] ? all.find(d => d === basename(args[0])) : all[all.length - 1];
  if (!pick) fail(`${args[0] === 'original' ? 'The original film is not in backups/ any more' : 'No backup has that name'}. There are: ` + all.join(', '), 2);
  const temp = P('.work', 'restore'); rmSync(temp, { recursive: true, force: true }); mkdirSync(P('.work'), { recursive: true });
  const old = first(pick); renameSync(P('backups', pick), temp); swap(temp); say(`${pick}${old ? ' (the original film)' : ''} is back on the website, with its chapters. The words on the page stay as they are now.`);
  const left = readdirSync(P('backups')).filter(d => d.startsWith('film-')).sort(); say('Other films you can bring back: ' + left.map(d => d + (first(d) ? ' (original)' : '')).join(', '));
}

const jobs = { setup, build, sheet, chapters, picture, restore, check: () => { const r = look(); if (opt.json) say(JSON.stringify(r.map(x => ({ ...x.v, ...x.s })))); if (r.some(x => x.s.bad.length)) process.exit(2); } };
if (!jobs[cmd]) { say(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\nimport')[0].replace(/^\/\/ ?/gm, '')); process.exit(cmd ? 1 : 0); }
await jobs[cmd]();
