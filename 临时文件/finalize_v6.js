// v6: 应用用户裁决
// 1) nation=炎-龙门 且无 org/team → 姓='龙门'(belong 仍='炎')
// 2) 性别特殊清单（用户提供）
// 3) 出身地/种族: 8 机械 出身未知种族机械; 其余原文保留
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v5_实装431.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

// 性别清单: cn -> 性别(最终)
const genderFix = {
  'Miss.Christine': '女', '断罪者': '男', '虎狼丸': '男', '罗德岛隐秘队': '女', '泰拉大陆调查团': '女',
  'Castle-3': '男', 'Lancet-2': '女', 'THRM-EX': '男', 'Friston-3': '男', 'PhonoR-0': '女',
  'GALLUS²': '女', 'CONFESS-47': '男', '正义骑士号': '女',
};
// 机械8人: 出身地/种族特殊处理
const machine = new Set(['Castle-3', 'CONFESS-47', 'Friston-3', 'GALLUS²', 'Lancet-2', 'PhonoR-0', 'THRM-EX', '正义骑士号']);

const notes = []; // 特殊处理记录
for (const r of rows) {
  // 1) 龙门姓 fallback
  if (r.nation === '炎-龙门' && !r.org && !r.team) {
    const prev = r.surname;
    r.surname = '龙门';
    if (prev !== '龙门') notes.push(`姓fallback: ${r.cn} ${prev||'(空)'} → 龙门 (nation=炎-龙门无组织)`);
  }
  // 2) 性别
  if (genderFix[r.cn]) {
    const prev = r.gender;
    r.gender = genderFix[r.cn];
    notes.push(`性别: ${r.cn} "${prev||'(空)'}" → "${genderFix[r.cn]}"`);
  }
  // 3) 机械 flavor
  if (machine.has(r.cn)) {
    if (!r.origin) { r.origin = '未知'; notes.push(`出身地: ${r.cn} → 未知 (机械无档案)`); }
    if (!r.race) { r.race = '机械'; notes.push(`种族: ${r.cn} → 机械`); }
  }
}

// 复查
const left = rows.filter(r => !r.gender);
console.log('v6 剩余无性别:', left.length, left.map(r => r.cn).join(', '));
const leftO = rows.filter(r => !r.origin);
console.log('v6 剩余无出身地:', leftO.length, leftO.map(r => r.cn).join(', '));
const noBelong = rows.filter(r => !r.belong);
console.log('v6 无belong(国家特质):', noBelong.length, noBelong.map(r => r.cn).join(', '));
const noSurname = rows.filter(r => !r.surname);
console.log('v6 无姓:', noSurname.length);
// 龙门姓核对
console.log('\n龙门姓 fallback 核对:');
for (const r of rows) if (r.nation === '炎-龙门' && r.surname === '龙门') console.log(' ', r.cn);

const cols = header;
const tsv = [cols.join('\t')].concat(rows.map(r => cols.map(c => r[c] || '').join('\t')));
fs.writeFileSync('临时文件/干员总表_v6_实装431.tsv', tsv.join('\n'), 'utf8');
fs.writeFileSync('临时文件/特殊处理记录.txt', notes.join('\n') + '\n');
console.log('\nwritten v6, special notes:', notes.length);
console.log('--- 特殊处理记录 ---');
console.log(notes.join('\n'));
