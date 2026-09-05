const fs = require('fs');
const roster = fs.readFileSync('临时文件/ak_roster_names.txt', 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const dupR = roster.filter((n, i) => roster.indexOf(n) !== i);
console.log('roster dups:', dupR);
const lines = fs.readFileSync('临时文件/干员总表_v2.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const rows = lines.slice(1).map(l => l.split('\t'));
const cnIdx = header.indexOf('cn');
const names = rows.map(r => r[cnIdx]);
const dupT = names.filter((n, i) => names.indexOf(n) !== i);
console.log('tsv dups:', dupT);
// 显示重复出现的完整行
for (const d of dupT) {
  rows.forEach((r, i) => { if (r[cnIdx] === d) console.log('row', i + 2, JSON.stringify(r.slice(0, 6))); });
}
