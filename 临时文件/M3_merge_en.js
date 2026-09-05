// Merge M3_en/*.json -> M3_en_all.json keyed by requested en title, listing actual page & fields
const fs = require('fs');
const path = require('path');
const DIR = '临时文件/M3_en';
const out = {};
let miss = [];
for (const f of fs.readdirSync(DIR)) {
  if (!f.endsWith('.json')) continue;
  const j = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
  for (const [title, o] of Object.entries(j)) {
    if (o.missing) { miss.push(title); continue; }
    out[title] = o;
  }
}
fs.writeFileSync('临时文件/M3_en_all.json', JSON.stringify(out, null, 1));
console.log('merged entries', Object.keys(out).length);
console.log('miss titles:', miss.join(', '));

// requested-en vs actual page map: find entries whose page != requested title
const v8lines = fs.readFileSync('临时文件/干员总表_v8_实装431.tsv', 'utf8').split(/\r?\n/);
const hdr = v8lines[0].split('\t');
const iCn = hdr.indexOf('cn'), iEn = hdr.indexOf('en');
const mism = [];
for (const l of v8lines.slice(1).filter(x => x.trim())) {
  const c = l.split('\t');
  const en = c[iEn].trim();
  const o = out[en];
  if (o && o.page !== en) mism.push(`${c[iCn].trim()} (${en}) -> page ${o.page}`);
}
console.log('page-name mismatches:', mism.length);
console.log(mism.join('\n'));
