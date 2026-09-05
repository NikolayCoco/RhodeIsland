// 交叉验证 cargo nation/org vs wikitext CharinfoV2 country/org (fetched 197 页)
const fs = require('fs');
const cargo = JSON.parse(fs.readFileSync('临时文件/cargo_chara_full.json', 'utf8'));
const fetched = JSON.parse(fs.readFileSync('临时文件/fetched_pages.json', 'utf8'));
const cargoByCn = {};
for (const c of cargo) cargoByCn[c.cn] = c;
let same = 0, diff = 0, missing = 0;
const diffs = [];
for (const [cn, fp] of Object.entries(fetched)) {
  const cc = cargoByCn[cn];
  if (!cc) { missing++; continue; }
  const a = [fp.country, fp.org].join('|');
  const b = [cc.nation, cc.org].join('|');
  if (a === b) same++;
  else { diff++; if (diffs.length < 25) diffs.push(`${cn}: wiki(${fp.country}|${fp.org}) cargo(${cc.nation}|${cc.org}) factionRaw=${fp.faction||''}`); }
}
console.log('fetched:', Object.keys(fetched).length, 'same:', same, 'diff:', diff, 'cargoMissing:', missing);
console.log(diffs.join('\n'));
