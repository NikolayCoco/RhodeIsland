// 重建 v5 修正版：从 cargo 取 nation 计算 belong；龙门→炎(大炎)；过滤未实装(序号-1)
const fs = require('fs');
const cargo = JSON.parse(fs.readFileSync('临时文件/cargo_chara_full.json', 'utf8'));
const nationOf = {};
for (const c of cargo) nationOf[c.cn] = { nation: c.nation || '', org: c.org || '', team: c.team || '' };
const seqRaw = JSON.parse(fs.readFileSync('临时文件/prts_seq.json', 'utf8'));
const seqOf = {};
for (const [k, v] of Object.entries(seqRaw)) seqOf[k] = Number(v['干员序号']);

const lines = fs.readFileSync('临时文件/干员总表_v4_code.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

const nationToBelong = (n) => {
  if (!n) return '';
  if (n === '炎-龙门' || n === '炎-岁') return '炎';
  return n;
};

const kept = [], dropped = [];
for (const r of rows) {
  const s = seqOf[r.cn];
  if (s === undefined || s === -1) { dropped.push(r.cn + '(' + (s ?? '?') + ')'); continue; }
  const c = nationOf[r.cn] || {};
  const belong = nationToBelong(c.nation || r.belong || '');
  const nr = { ...r, prtsSeq: s, nation: c.nation || '', org: c.org || r.org || '', team: c.team || r.team || '', belong };
  nr.surname = nr.org || nr.team || belong || '';
  kept.push(nr);
}
console.log('kept:', kept.length, 'dropped:', dropped.length, dropped.join(', '));

const cols = ['idx', 'code', 'cn', 'en', 'charId', 'prtsSeq', 'rarity', 'star', 'ability', 'prof', 'branch', 'belong', 'surname', 'nation', 'org', 'team', 'gender', 'origin', 'race', 'bday'];
const tsv = [cols.join('\t')].concat(kept.map(r => cols.map(c => r[c] || '').join('\t')));
fs.writeFileSync('临时文件/干员总表_v5_实装431.tsv', tsv.join('\n'), 'utf8');
console.log('written v5');

// 龙门干员核对
console.log('\n龙门相关(nation=炎-龙门):');
for (const r of kept) if (r.nation === '炎-龙门') console.log([r.cn, 'belong=' + r.belong, '姓=' + r.surname].join(' | '));

let noG = 0, noB = 0;
const noGList = [], noBList = [];
for (const r of kept) {
  if (!r.gender) { noG++; noGList.push(r.cn); }
  if (!r.belong) { noB++; noBList.push(r.cn); }
}
console.log('\n无性别:', noG, noGList.join(','));
console.log('无belong:', noB, noBList.join(','));
