// 为 v3 定稿分配唯一 code（ASCII，trait/builder/loc 命名基础）
// code 来源: charId 后缀 (char_274_astesi → astesi)；冲突则加序号
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v3_定稿.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

function baseFromCharId(charId) {
  // char_274_astesi → astesi; char_1011_lava2 → lava2
  const m = (charId || '').match(/^char_\d+_(.+)$/);
  return m ? m[1] : '';
}
function sanitize(s) {
  let r = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (/^[0-9]/.test(r)) r = 'c' + r;
  return r;
}
const used = new Map();
for (const r of rows) {
  let base = sanitize(baseFromCharId(r.charId));
  if (!base) base = sanitize(r.en || r.cn);
  let code = base;
  let n = 2;
  while (used.has(code)) { code = base + '_' + n; n++; }
  used.set(code, r.cn);
  r.code = code;
}
// 冲突报告
const conflictFree = [...used.entries()].length === rows.length;
console.log('rows:', rows.length, 'unique codes:', conflictFree);

// 写 v4（含 code 列）
const extraCols = ['code'];
const cols = ['idx', 'code', 'cn', 'en', 'charId', 'rarity', 'star', 'ability', 'prof', 'branch', 'belong', 'surname', 'gender', 'origin', 'race', 'bday'];
const tsv = [cols.join('\t')].concat(rows.map(r => cols.map(c => r[c] || '').join('\t')));
fs.writeFileSync('临时文件/干员总表_v4_code.tsv', tsv.join('\n'), 'utf8');
console.log('written 干员总表_v4_code.tsv');

// 校验 EU5 token 合法性: 字母数字下划线开头字母
const bad = rows.filter(r => !/^[a-z][a-z0-9_]*$/.test(r.code));
console.log('bad code:', bad.length, bad.slice(0, 10).map(r => r.code + '(' + r.cn + ')').join(', '));
