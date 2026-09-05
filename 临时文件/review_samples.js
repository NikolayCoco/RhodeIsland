// 生成姓名映射审查样本（按 surname 来源分类取样）
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v2.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

const by = { org: [], team: [], nationOnly: [], none: [] };
for (const r of rows) {
  const nameL = r.org || r.team || '';
  const belong = r.nation || '';
  if (r.org) by.org.push(r);
  else if (r.team) by.team.push(r);
  else if (r.nation) by.nationOnly.push(r);
  else by.none.push(r);
}
console.log('== 姓氏来源分布 ==');
console.log('org 型(有组织):', by.org.length, ' team 型(有团队):', by.team.length, ' 仅国家:', by.nationOnly.length, ' 全空:', by.none.length);

const show = (arr, n, label) => {
  console.log('\n-- ' + label + ' --');
  arr.slice(0, n).forEach(r => {
    console.log(`${r.cn} | en=${r.en} | 星${r.star}档${r.ability} | ${r.prof}/${r.branch} | belong→${r.nation} | 姓→${r.org || r.team || '(无)'} | ${r.gender} | ${r.origin}`);
  });
};
show(by.org, 14, 'org 姓氏(国家,组织)');
show(by.team, 10, 'team 姓氏(国家,团队)');
show(by.nationOnly, 10, '仅国家(姓为空)');
show(by.none, 25, '完全无归属(需裁决)');
