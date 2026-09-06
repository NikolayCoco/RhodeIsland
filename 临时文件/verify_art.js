const fs = require('fs');
const path = require('path');
const root = 'main_menu/gfx';
function walk(d) {
  const out = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p).forEach(x => out.push(x));
    else out.push(p);
  }
  return out;
}
const dds = walk(root).filter(f => f.endsWith('.dds'));
const parse = b => {
  const w = b.readUInt32LE(16), h = b.readUInt32LE(12), mm = b.readUInt32LE(28);
  const fourcc = b.toString('ascii', 84, 88);
  return { w, h, mm, fourcc };
};
let bad = 0;
for (const f of dds) {
  const b = fs.readFileSync(f);
  if (b.toString('ascii', 0, 4) !== 'DDS ') { console.log('NOT DDS', f); bad++; continue; }
  const r = parse(b);
  if (!['DXT1', 'DXT5', 'DX10'].includes(r.fourcc.trim()) && !(r.fourcc === '\u0000\u0000\u0000\u0000')) {
    console.log('odd fourcc', f, JSON.stringify(r.fourcc));
  }
}
console.log('total dds', dds.length, 'bad', bad);
// list new files by dir
const byDir = {};
for (const f of dds) {
  const dir = path.dirname(f).replace(root + '/', '');
  byDir[dir] = (byDir[dir] || 0) + 1;
}
for (const [d, n] of Object.entries(byDir)) console.log(d, ':', n);
