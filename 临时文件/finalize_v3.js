// 从 v2 生成最终 v3：剔除 23 模板页；定稿 belong/surname
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v2.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

const isTemplate = (cn) => /卫戍协议|^预备干员|^领主·Sharp$|^盟约·辅助干员$/.test(cn) && /卫戍协议|预备干员|领主|盟约/.test(cn);
// 更严格：模板页 = cn 含 "卫戍协议" 或 cn 以 "预备干员" 开头，或 cn ∈ {领主·Sharp, 盟约·辅助干员}
const TEMPLATE_NAMES = new Set(['领主·Sharp', '盟约·辅助干员']);
const isTemplateOp = (cn) => cn.includes('卫戍协议') || cn.startsWith('预备干员') || TEMPLATE_NAMES.has(cn);

// 国家清洗：'炎-龙门' → '龙门'？不。belong 保留第一语义段。nation 中带 - 的: 炎-龙门→龙门? 看 DvT: 国家trait 是国家。龙门是城市。我们 trait 化直接清洗为易读名：
// 规则: nation 拆分多段取第一段作为国家候选；若为 '炎-龙门' 这类“国家-城市”，belong=第一段(炎)? 但用户说城市也行。
// 用户示例 belong 是 乌萨斯/罗德岛/维多利亚——都是国家。龙门是自治城市有 tag 意义。
// 定稿: belong = nation 的“炎-龙门”取 龙门（城市标签，更贴近角色出身）; 其余保留原值。
function cleanBelong(nation) {
  if (!nation) return '';
  if (nation === '炎-龙门') return '龙门';
  if (nation.includes('-')) {
    // 如 '罗德岛-精英干员' 这类不会出现在 nation；保守保留
    return nation;
  }
  return nation;
}
function cleanSurname(s) {
  if (!s) return '';
  // '罗德岛-精英干员' 太长，作为姓氏可接受; 保留原串
  return s;
}

const out = [];
const dropped = [];
for (const r of rows) {
  if (isTemplateOp(r.cn)) { dropped.push(r.cn); continue; }
  const surname = cleanSurname(r.org || r.team || cleanBelong(r.nation) || '');
  const belong = cleanBelong(r.nation);
  const nr = { ...r };
  nr.belong = belong;
  nr.surname = surname;
  out.push(nr);
}
console.log('kept:', out.length, 'dropped:', dropped.length);
console.log('dropped:', dropped.join(', '));

// 写 v3
const cols = ['idx', 'cn', 'en', 'charId', 'rarity', 'star', 'ability', 'prof', 'branch', 'belong', 'surname', 'gender', 'origin', 'race', 'bday'];
const tsv = [cols.join('\t')].concat(out.map(r => cols.map(c => r[c] || '').join('\t')));
fs.writeFileSync('临时文件/干员总表_v3_定稿.tsv', tsv.join('\n'), 'utf8');
console.log('written 干员总表_v3_定稿.tsv');

// 统计最终状态
let noBelong = 0, noSurname = 0;
const noBelongList = [], noSurnameList = [];
for (const r of out) {
  if (!r.belong) { noBelong++; if (noBelongList.length < 40) noBelongList.push(r.cn); }
  if (!r.surname) { noSurname++; if (noSurnameList.length < 40) noSurnameList.push(r.cn); }
}
console.log('\n无belong:', noBelong, noBelongList.join(', '));
console.log('无surname:', noSurname, noSurnameList.join(', '));
