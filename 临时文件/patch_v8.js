// v8: 阿米娅三形态例外 —— 页面 rarity=4 但仍按 6★ 能力95（用户批准）
const fs = require('fs');
const src = '临时文件/干员总表_v7_实装431.tsv';
const dst = '临时文件/干员总表_v8_实装431.tsv';
const lines = fs.readFileSync(src, 'utf8').split(/\r?\n/).filter(l => l.trim());
const out = [lines[0]];
let fixed = 0;
for (const l of lines.slice(1)) {
  const c = l.split('\t');
  const cn = c[2]; // cn 列: idx,code,cn,en,...
  if (cn && cn.startsWith('阿米娅')) {
    c[7] = '6';   // star
    c[8] = '95';  // ability
    fixed++;
  }
  out.push(c.join('\t'));
}
fs.writeFileSync(dst, out.join('\n'), 'utf8');
console.log('fixed amiya rows:', fixed, '→', dst);
// 复查阿米娅行
const h = out[0].split('\t'); const i = Object.fromEntries(h.map((x, j) => [x, j]));
for (const l of out.slice(1)) { const c = l.split('\t'); if ((c[i.cn] || '').startsWith('阿米娅')) console.log(c[i.cn], 'star=' + c[i.star], 'ability=' + c[i.ability]); }
