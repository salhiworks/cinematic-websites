// Makes website.zip, the one file to upload to a hosting company: node tools/pack.mjs
// Only the website itself goes in. Your videos, backups and tools stay on this computer.
import { deflateRawSync } from 'node:zlib';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), site = join(root, 'site');
const check = spawnSync(process.execPath, [join(root, 'tools', 'check.mjs')], { encoding: 'utf8' });
if (check.status) { console.log(check.stdout); console.error('website.zip was not made. Fix the points marked ✗ first.'); process.exit(1); }

const TABLE = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const files = walk(site).filter(f => { const n = f.split(/[\\/]/).pop(); return n === '.htaccess' || (!n.startsWith('.') && n !== 'Thumbs.db'); }).sort();
const now = new Date(), time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, day = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate();
const parts = [], list = []; let at = 0;
for (const f of files) {
  const raw = readFileSync(f), name = Buffer.from(relative(site, f).split('\\').join('/')), small = /\.(webp|avif|jpe?g|png|woff2|mp4)$/i.test(f) ? raw : deflateRawSync(raw, { level: 9 });
  const way = small === raw || small.length >= raw.length ? 0 : 8, body = way ? small : raw, sum = crc(raw);
  const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(way, 8); h.writeUInt16LE(time, 10); h.writeUInt16LE(day, 12); h.writeUInt32LE(sum, 14); h.writeUInt32LE(body.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(name.length, 26);
  const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(0x0314, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x800, 8); c.writeUInt16LE(way, 10); c.writeUInt16LE(time, 12); c.writeUInt16LE(day, 14); c.writeUInt32LE(sum, 16); c.writeUInt32LE(body.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(name.length, 28); c.writeUInt32LE((0o100644 << 16) >>> 0, 38); c.writeUInt32LE(at, 42);
  parts.push(h, name, body); list.push(c, name); at += 30 + name.length + body.length;
}
const dir = Buffer.concat(list), end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(dir.length, 12); end.writeUInt32LE(at, 16);
writeFileSync(join(root, 'website.zip'), Buffer.concat([...parts, dir, end]));
console.log(check.stdout.trim());
console.log(`\nwebsite.zip is ready: ${files.length} files, ${(statSync(join(root, 'website.zip')).size / 1048576).toFixed(1)} MB. Upload this one file.`);
