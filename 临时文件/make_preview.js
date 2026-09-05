// 生成姓名映射预览表：idx cn en star prof nation→belong org|team→surname
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v2.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

function surnameOf(r) { return r.org || r.team || ''; }
const out = [];
for (const r of rows) {
  out.push([r.idx, r.cn, r.en, r.star, r.prof, r.nation || '(无国家)', surnameOf(r) || '(无组织)', r.gender || '', r.origin || ''].join('\t'));
}
fs.writeFileSync('临时文件/姓名映射预览.tsv', ['idx\tcn\ten\t星\t职业\tbelong(国家)\t姓氏(组织/团队)\t性别\t出身地'].concat(out).join('\n'), 'utf8');
console.log('written, rows:', out.length);

// 需要裁决清单
const noOrg = rows.filter(r => !(r.org || r.team));
const noNation = rows.filter(r => !r.nation);
console.log('\n无组织(姓氏候选空):', noOrg.length);
console.log('无国家(belong候选空):', noNation.length, noNation.map(r => r.cn).join(', '));
// 无组织样例前若干
console.log('\n无组织 前15:', noOrg.slice(0, 15).map(r => r.cn).join(', '));
