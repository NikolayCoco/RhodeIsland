// 合并 cargo_chara_full.json + fetched_pages.json + 现有 干员总表.tsv
// 输出 干员总表_v2.tsv，供用户审查 roster 与姓名提案
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

// 1) 读现有总表骨架
const lines = fs.readFileSync(path.join(DIR, '干员总表.tsv'), 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t'));

// 2) cargo 全量
const cargo = JSON.parse(fs.readFileSync(path.join(DIR, 'cargo_chara_full.json'), 'utf8'));
const cargoByCn = {};
for (const c of cargo) cargoByCn[c.cn] = c;

// 3) fetched pages
const fetched = JSON.parse(fs.readFileSync(path.join(DIR, 'fetched_pages.json'), 'utf8'));

// 4) 合并
const out = [];
const problems = [];
for (let i = 0; i < rows.length; i++) {
  const r = rows[i];
  const cn = r[idx.cn] || '';
  const row = {};
  header.forEach((h, j) => row[h] = (r[j] || '').trim());
  const cc = cargoByCn[cn];
  if (!cc) { problems.push('cargo missing: ' + cn); }
  else {
    if (!row.nation && cc.nation) row.nation = cc.nation;
    if (!row.org && cc.org) row.org = cc.org;
    if (!row.team && cc.team) row.team = cc.team;
  }
  const fp = fetched[cn];
  if (fp) {
    if (!row.nation && fp.country) row.nation = fp.country;
    if (!row.org && fp.org) row.org = fp.org;
    if (!row.team && fp.team) row.team = fp.team;
    if (!row.factionRaw && fp.faction) row.factionRaw = fp.faction;
    if (!row.hidden && fp.hiddenFaction) row.hidden = fp.hiddenFaction;
    if (!row.gender && fp.gender) row.gender = fp.gender;
    if (!row.origin && fp.origin) row.origin = fp.origin;
    if (!row.race && fp.race) row.race = fp.race;
    if (!row.bday && fp.birthday) row.bday = fp.birthday;
  }
  out.push(row);
}

// 5) 推导 belong / surname
// 规则：factionRaw(所属势力)优先拆分；否则 nation=第一段(belong)；org或team 作为组织 → surname 候选
function splitFaction(raw) {
  if (!raw) return null;
  // 常见分隔: , 、 / ； ;
  const parts = raw.split(/[,、;；/]/).map(s => s.trim()).filter(Boolean);
  return parts.length ? parts : null;
}
for (const row of out) {
  let belong = '', surname = '';
  const parts = splitFaction(row.factionRaw);
  if (parts && parts.length) {
    belong = parts[0];
    if (parts.length > 1) surname = parts[parts.length - 1];
    else if (row.factionRaw && row.factionRaw.includes('-') && parts[0].includes('-')) {
      // "罗德岛-精英干员" 这种：国家-组织
      const sub = parts[0].split('-');
      if (sub.length >= 2) { belong = sub[0]; surname = sub.slice(1).join('-'); }
    }
  }
  if (!belong) belong = row.nation || '';
  // surname fallback: org > team(非"行动/预备"小组?) 保留原值供人工裁决
  if (!surname) surname = row.org || '';
  row._belongProp = belong;
  row._surnameProp = surname;
  row._surnameTeam = row.team || '';
}

// 6) 写 v2
const cols = ['idx', 'cn', 'en', 'charId', 'rarity', 'star', 'ability', 'prof', 'branch',
  'belong', 'surname', 'factionRaw', 'hidden', 'nation', 'org', 'team', 'gender', 'origin', 'race', 'bday',
  '_belongProp', '_surnameProp'];
const hdr = [...cols, '_surnameTeam'];
const tsv = [hdr.join('\t')].concat(out.map(row => cols.map(c => row[c] || '').join('\t')));
// 手动追加 surnameTeam 列（cols 缺它）
const tsv2 = [hdr.join('\t')].concat(out.map(row => {
  const vals = cols.map(c => row[c] || '');
  vals.push(row._surnameTeam || '');
  return vals.join('\t');
}));
fs.writeFileSync(path.join(DIR, '干员总表_v2.tsv'), tsv2.join('\n'), 'utf8');
console.log('rows out:', out.length);
console.log('cargo missing:', problems.length, problems.slice(0, 10).join(', '));

// 统计
let withFactionRaw = 0, withNation = 0, withOrgOrTeam = 0, withBelong = 0, withGender = 0;
for (const row of out) {
  if (row.factionRaw) withFactionRaw++;
  if (row.nation) withNation++;
  if (row.org || row.team) withOrgOrTeam++;
  if (row._belongProp) withBelong++;
  if (row.gender) withGender++;
}
console.log('factionRaw:', withFactionRaw, '/ nation:', withNation, '/ org|team:', withOrgOrTeam, '/ belongProp:', withBelong, '/ gender:', withGender);

// 无 belong 候选的（可能需归属"罗德岛"或自定义）：
const noBelong = out.filter(r => !r._belongProp).map(r => r.cn);
console.log('no belong candidate:', noBelong.length, noBelong.slice(0, 30).join(', '));
