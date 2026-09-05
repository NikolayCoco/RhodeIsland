// Verify downloaded art tree + build summary table
const fs = require('fs');
const path = require('path');
const OUT = '艺术资源_干员立绘';
const manifest = JSON.parse(fs.readFileSync('临时文件/M5_dl_manifest.json', 'utf8'));

let total = 0, bad = 0, sizeTotal = 0;
const rows = [];
for (const o of manifest) {
  const p = path.join(OUT, o.belong, o.fn);
  if (!fs.existsSync(p)) { console.log('MISSING', p); bad++; continue; }
  const st = fs.statSync(p);
  const b = fs.readFileSync(p);
  const sigOk = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  if (!sigOk) { console.log('BAD SIGNATURE', p); bad++; continue; }
  // read PNG IHDR for real dimensions
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20);
  if (w !== o.w || h !== o.h) console.log('DIM mismatch', p, w, h, 'expected', o.w, o.h);
  total++; sizeTotal += st.size;
  rows.push({ code: o.code, cn: o.cn, belong: o.belong, tier: o.tier, file: o.belong + '/' + o.fn, w, h, bytes: st.size });
}
console.log('valid', total, 'bad', bad, 'totalMB', (sizeTotal / 1048576).toFixed(0));
// per-country summary
const byB = {};
for (const r of rows) byB[r.belong] = (byB[r.belong] || 0) + 1;
console.log(JSON.stringify(byB));
fs.writeFileSync('艺术资源_干员立绘_清单.tsv', ['code\tcn\tbelong\ttier\tfile\tw\th\tbytes'].join('\n') + '\n' + rows.map(r => [r.code, r.cn, r.belong, r.tier, r.file, r.w, r.h, r.bytes].join('\t')).join('\n'));
console.log('manifest tsv written');
