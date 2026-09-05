const fs = require('fs');
const dir = 'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-CVJpv0/session-ebfc5a9d7471';
const files = fs.readdirSync(dir).filter(f => f.endsWith('-web_fetch.txt'));
const hits = new Map();
for (const f of files) {
  const raw = fs.readFileSync(dir + '/' + f, 'utf8');
  const brace = raw.indexOf('{');
  if (brace < 0) continue;
  const body = raw.slice(brace);
  let pos = 0;
  while (true) {
    const tm = body.slice(pos).match(/"title":"([^"]*)"/);
    if (!tm) break;
    const title = tm[1];
    const tp = pos + tm.index;
    const cm = body.slice(tp).match(/"content":"/);
    if (!cm) break;
    const cs = tp + cm.index + '"content":"'.length;
    let i2 = cs, esc = false;
    while (i2 < body.length) { const ch = body[i2]; if (esc) { esc = false; i2++; continue; } if (ch === '\\') { esc = true; i2++; continue; } if (ch === '"') break; i2++; }
    const cj = body.slice(cs, i2);
    const txt = cj.replace(/\\n/g, '\n');
    const seqM = txt.match(/\|干员序号=([^\n|]*)/);
    const getM = txt.match(/\|获得方式=([^\n|]*)/);
    const rec = { title, seq: seqM ? seqM[1].trim() : '', get: getM ? getM[1].trim() : '' };
    if (!hits.has(title)) hits.set(title, rec);
    pos = i2 + 1;
  }
}
let special = 0;
for (const [t, r] of hits) {
  if (r.seq === '-1' || r.get === '无' || r.get === '') {
    console.log([t, 'seq=' + (r.seq || '?'), 'get=' + (r.get || '(?)')].join(' | '));
    special++;
  }
}
console.log('checked pages:', hits.size, 'special-ish:', special);
