// coverage check by code: does each v8 operator have talent1 EN from wiki.gg?
const fs = require('fs');
const outAll = JSON.parse(fs.readFileSync('临时文件/M3_en_all.json', 'utf8'));
const v8lines = fs.readFileSync('临时文件/干员总表_v8_实装431.tsv', 'utf8').split(/\r?\n/);
const hdr = v8lines[0].split('\t');
const I = {}; hdr.forEach((h, i) => I[h] = i);
const rows = v8lines.slice(1).filter(x => x.trim()).map(l => l.split('\t'));

// build alias: page title -> record, plus record has .page
const byPage = {};
for (const [k, v] of Object.entries(outAll)) if (!v.missing) byPage[v.page || k] = v;

const miss = [];
for (const c of rows) {
  const en = c[I.en].trim();
  const rec = outAll[en] || byPage[en];
  if (!rec || !rec.talent1) miss.push(`${c[I.cn].trim()} | en=${en} | page=${rec ? rec.page : '?'}`);
}
console.log('still missing official EN talent1:', miss.length);
console.log(miss.join('\n'));
