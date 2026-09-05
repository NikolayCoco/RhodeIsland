// Audit EN data: coverage, official class/branch/faction vocab extraction
const fs = require('fs');
const outAll = JSON.parse(fs.readFileSync('临时文件/M3_en_all.json', 'utf8'));
const v8lines = fs.readFileSync('临时文件/干员总表_v8_实装431.tsv', 'utf8').split(/\r?\n/);
const hdr = v8lines[0].split('\t');
const I = {}; hdr.forEach((h, i) => I[h] = i);
const rows = v8lines.slice(1).filter(x => x.trim()).map(l => l.split('\t'));

// vocab collectors
const classCN2EN = {};  // 中文职业 -> Set(英文 class)
const branchCN2EN = {}; // 中文分支 -> Set(英文 branch)
const factionEN = {};   // en title -> faction/subfaction
let missing = [], noTalent = [], noDesc = [];

for (const c of rows) {
  const cn = c[I.cn].trim(), en = c[I.en].trim(), prof = c[I.prof].trim(), branch = c[I.branch].trim();
  const o = outAll[en];
  if (!o) { missing.push(cn + '|' + en); continue; }
  (classCN2EN[prof] = classCN2EN[prof] || new Set()).add(o.class);
  (branchCN2EN[branch] = branchCN2EN[branch] || new Set()).add(o.branch);
  if (!o.talent1) noTalent.push(cn + '=' + en);
  if (!o.desc) noDesc.push(cn);
  factionEN[en] = { faction: o.faction, subfaction: o.subfaction, page: o.page };
}
console.log('v8 rows', rows.length, 'missing en entry', missing.length, missing.join(', '));
console.log('no talent1:', noTalent.length, noTalent.join(', '));
console.log('no desc:', noDesc.length, noDesc.join(', '));

const dump = s => Object.entries(s).map(([k, v]) => k + ' -> ' + [...v].join(' / ')).join('\n');
console.log('\n=== class CN->EN ===\n' + dump(classCN2EN));
console.log('\n=== branch CN->EN ===\n' + dump(branchCN2EN));

fs.writeFileSync('临时文件/M3_en_faction.json', JSON.stringify(factionEN, null, 1));
