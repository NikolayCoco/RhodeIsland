const fs = require('fs');
const roster = fs.readFileSync('临时文件/ak_roster_names.txt', 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const lines = fs.readFileSync('临时文件/干员总表_v2.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const rows = lines.slice(1).map(l => l.split('\t'));
const cnIdx = header.indexOf('cn');
const inTsv = new Set(rows.map(r => r[cnIdx]));
console.log('roster:', roster.length, 'tsv rows:', rows.length);
const missing = roster.filter(n => !inTsv.has(n));
const extra = [...inTsv].filter(n => !roster.includes(n));
console.log('in roster but not tsv:', missing.length, missing.join(', '));
console.log('in tsv but not roster:', extra.length, extra.join(', '));

// 特殊模板类（卫戍协议/预备干员/契约/领主 等）
const special = rows.filter(r => /卫戍协议|预备干员|契约|领主·|盟约|专属/.test(r[cnIdx] || ''));
console.log('\nspecial/template rows:', special.length);
for (const r of special) {
  console.log([r[cnIdx], 'rarity=' + r[header.indexOf('rarity')], 'prof=' + r[header.indexOf('prof')], 'nation=' + r[header.indexOf('nation')], 'team=' + r[header.indexOf('team')]].join(' | '));
}
