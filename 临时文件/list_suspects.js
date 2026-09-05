// 从 v4 436 名单筛出"疑似未实装"：1★/2★ 特殊 + charId 段 char_5xx/6xx (精英干员/模板段) + 特殊名称
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v4_code.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

const sus = [];
for (const r of rows) {
  const cid = r.charId || '';
  const star = Number(r.star) || 0;
  const flags = [];
  if (star <= 2) flags.push('低星' + star);
  if (/^char_(5|6)\d\d_/.test(cid)) flags.push('段' + cid.slice(5, 8));
  if (/^char_40\d\d_/.test(cid) && star <= 3) flags.push('4x段低星');
  const name = r.cn;
  if (/Mon3tr|Christine|CONFESS|Friston|GALLUS|PhonoR|U-Official|Lancet|Castle-3|THRM|正义骑士|调查团|隐秘队|郁金香|可露希尔|灰烬|乌啾|车尼尔|领主干员|盟约/.test(name)) flags.push('特殊名');
  if (flags.length) sus.push({ ...r, why: flags.join(',') });
}
console.log('suspect count:', sus.length);
for (const s of sus) console.log([s.cn, s.en, 'star' + s.star, s.charId, s.why].join(' | '));
fs.writeFileSync('临时文件/suspects.json', JSON.stringify(sus, null, 1));
