// 生成 436 人可读名单（按职业分组）供用户审查
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v3_定稿.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

const profOrder = ['先锋', '近卫', '重装', '狙击', '术师', '医疗', '辅助', '特种'];
const groups = {};
for (const p of profOrder) groups[p] = [];
for (const r of rows) {
  const p = r.prof;
  if (!groups[p]) groups[p] = [];
  groups[p].push(r);
}
// 组内按 star 降序 + idx
for (const p of Object.keys(groups)) {
  groups[p].sort((a, b) => (Number(b.star) - Number(a.star)) || (Number(a.idx) - Number(b.idx)));
}
let out = '';
out += `# 【明日方舟】罗德岛 —— 干员总表 v3（${rows.length} 人）\n`;
out += `规则: 姓(nameL)=组织→团队→国家; 国家标签(belong)=国家(炎-龙门→龙门)\n`;
for (const p of profOrder) {
  const g = groups[p] || [];
  out += `\n## ${p}（${g.length}）\n`;
  for (const r of g) {
    const stars = '★'.repeat(Number(r.star)) || '';
    out += `${r.cn} | ${r.en} | ${stars} 能力${r.ability} | 姓:${r.surname} | 国:${r.belong || '-'} | ${r.gender || '?'} | 出身:${r.origin || '-'}\n`;
  }
}
// 未覆盖职业
const others = Object.keys(groups).filter(p => !profOrder.includes(p));
for (const p of others) {
  out += `\n## ${p}（${groups[p].length}）\n`;
  for (const r of groups[p]) out += `${r.cn} | ${r.en} | ${'★'.repeat(r.star)} | 姓:${r.surname} | 国:${r.belong} | ${r.gender}\n`;
}
fs.writeFileSync('临时文件/干员名单_v3_436.txt', out, 'utf8');
console.log('written 干员名单_v3_436.txt chars:', out.length);
// 统计
console.log('\n各职业人数:', Object.entries(groups).map(([k, v]) => `${k}=${v.length}`).join(' '));
const stars = {};
for (const r of rows) stars[r.star] = (stars[r.star] || 0) + 1;
console.log('星级分布:', Object.entries(stars).sort((a, b) => a[0] - b[0]).map(([k, v]) => `${k}★=${v}`).join(' '));
