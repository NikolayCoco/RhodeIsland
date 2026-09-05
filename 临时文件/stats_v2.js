const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v2.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const rows = lines.slice(1).map(l => l.split('\t'));
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
console.log('cols:', header.join(','));
const stats = {};
for (const h of header) {
  if (h === 'idx') continue;
  let n = 0;
  for (const r of rows) if (r[idx[h]] && r[idx[h]].trim()) n++;
  stats[h] = n;
}
console.log(stats);
