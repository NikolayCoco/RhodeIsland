const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v4_code.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

console.log('== 性别异常（非 男/女）==');
for (const r of rows) {
  const g = r.gender || '';
  if (g !== '男' && g !== '女') console.log([r.cn, r.en, '星' + r.star, '性别=' + (g || '(空)')].join(' | '));
}
console.log('\n== 出身地缺失/异常（空、-、未知、不明、未公开 等）==');
const weirdOrigin = ['', '-', '未知', '不明', '未公开', '未录入', '待定'];
for (const r of rows) {
  const o = r.origin || '';
  if (weirdOrigin.includes(o)) console.log([r.cn, r.en, '星' + r.star, '出身=' + (o || '(空)')].join(' | '));
}
