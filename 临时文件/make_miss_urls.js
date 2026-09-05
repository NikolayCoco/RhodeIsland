// 把 missing_titles 切成 15 条/批的 PRTS API URL 文件 url_miss_XX.txt
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const missing = fs.readFileSync(path.join(DIR, 'missing_titles.txt'), 'utf8')
  .split(/\r?\n/).map(s => s.trim()).filter(Boolean);

console.log('missing total:', missing.length);
const PER = 15;
const base = 'https://prts.wiki/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=';
let n = 0;
for (let i = 0; i < missing.length; i += PER) {
  const chunk = missing.slice(i, i + PER);
  n++;
  const url = base + chunk.map(encodeURIComponent).join('|') + '&format=json&formatversion=2';
  fs.writeFileSync(path.join(DIR, `url_miss_${String(n).padStart(2, '0')}.txt`), url);
}
console.log('written url_miss_01..' + String(n).padStart(2, '0') + '  (' + n + ' batches)');
