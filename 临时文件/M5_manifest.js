// Build download manifest: cn/code/belong/star -> url, tier (2 or 1), target path
const fs = require('fs');
const path = require('path');

const probe = JSON.parse(fs.readFileSync('临时文件/M5_art_probe.json', 'utf8'));
const lines = fs.readFileSync('临时文件/干员总表_v8_实装431.tsv', 'utf8').split(/\r?\n/);
const hdr = lines[0].split('\t');
const I = {}; hdr.forEach((h, i) => I[h] = i);
const rows = lines.slice(1).filter(l => l.trim()).map(l => l.split('\t'));

const out = [];
let dup = 0;
const seen = new Set();
for (const c of rows) {
  const cn = c[I.cn].trim(), code = c[I.code].trim(), belong = c[I.belong].trim();
  const info = probe.out[cn];
  if (!info || !info.have) { console.log('NO URL', cn); continue; }
  const fn = code + '_01.png';
  if (seen.has(code)) { console.log('DUP code', code, cn); dup++; continue; }
  seen.add(code);
  out.push({
    cn, code, belong, url: info.url, w: info.w, h: info.h, size: info.size,
    tier: info.fallback1 ? 1 : 2, fn, dir: belong
  });
}
console.log('manifest rows', out.length, 'dup', dup);
// verify every row's cn present in probe.out with url
fs.writeFileSync('临时文件/M5_dl_manifest.json', JSON.stringify(out, null, 1));
// summarize by country
const byB = {};
for (const o of out) byB[o.belong] = (byB[o.belong] || 0) + 1;
console.log(JSON.stringify(byB, null, 1));
