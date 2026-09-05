// v5(431) 里性别/出身地的"问题行"分类清单 —— 区分 wiki缺失 vs wiki原文如此
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v5_实装431.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

console.log('== A. 性别字段: 非男/女 ==');
for (const r of rows) {
  const g = r.gender;
  if (g && g !== '男' && g !== '女') console.log(`${r.cn} | ${r.en} | 星${r.star} | "${g}"`);
}
console.log('\n== B. 出身地: 空(机械/无档案) ==');
for (const r of rows) {
  if (!r.origin) console.log(`${r.cn} | ${r.en} | 星${r.star} | ${r.charId} | gender=${r.gender || '-'}`);
}
console.log('\n== C. 出身地: 原文即"未公开/未知/不明/未录入"等(官方未公布, 非缺失) ==');
const oSet = {};
for (const r of rows) {
  const o = r.origin;
  if (/未公开|未知|不明|未录入|不公开|无确切|自称|因经/.test(o || '')) {
    if (!oSet[o]) oSet[o] = [];
    oSet[o].push(r.cn);
  }
}
for (const [o, list] of Object.entries(oSet)) console.log(`"${o}" (${list.length}): ${list.join(', ')}`);
