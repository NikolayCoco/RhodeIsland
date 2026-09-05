// v7: 28 无国组织归属裁决落地
// - 巴别塔 4 人(W/伊内丝/赫德雷/维什戴尔): belong=罗德岛(姓保留巴别塔)
// - 使徒 3 人: belong=卡西米尔(临光)/卡兹戴尔(闪灵,夜莺), 姓保留使徒
// - 联动 19 人(彩虹/AveMujica/莱欧斯/S.E.E.S.): belong=罗德岛, 姓保留小队名
const fs = require('fs');
const lines = fs.readFileSync('临时文件/干员总表_v6_实装431.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

const belongFix = {
  // 巴别塔 → 罗德岛
  'W': '罗德岛', '伊内丝': '罗德岛', '赫德雷': '罗德岛', '维什戴尔': '罗德岛',
  // 使徒 → 出身国
  '临光': '卡西米尔', '闪灵': '卡兹戴尔', '夜莺': '卡兹戴尔',
  // 联动 19 人 → 罗德岛
  '灰烬': '罗德岛', '艾拉': '罗德岛', '导火索': '罗德岛', '战车': '罗德岛', '闪击': '罗德岛',
  '霜华': '罗德岛', '双月': '罗德岛', '医生': '罗德岛',
  '丰川祥子': '罗德岛', '祐天寺若麦': '罗德岛', '八幡海铃': '罗德岛', '三角初华': '罗德岛', '若叶睦': '罗德岛',
  '莱欧斯': '罗德岛', '玛露西尔': '罗德岛', '齐尔查克': '罗德岛', '森西': '罗德岛',
  '结城理': '罗德岛', '埃癸斯': '罗德岛', '岳羽由加莉': '罗德岛', '虎狼丸': '罗德岛',
};

const rec = [];
let n = 0;
for (const r of rows) {
  if (belongFix[r.cn]) {
    if (!r.belong) {
      rec.push(`无国归属: ${r.cn} belong → ${belongFix[r.cn]} (姓仍=${r.surname})`);
      r.belong = belongFix[r.cn];
      n++;
    }
  }
}
console.log('fixed belong:', n);

// 复查
const noBelong = rows.filter(r => !r.belong);
console.log('剩余无belong:', noBelong.length, noBelong.map(r => r.cn).join(', '));

const tsv = [header.join('\t')].concat(rows.map(r => header.map(c => r[c] || '').join('\t')));
fs.writeFileSync('临时文件/干员总表_v7_实装431.tsv', tsv.join('\n'), 'utf8');

// 追加记录
const notes = '\n\n== v7: 28 无国组织归属裁决(用户批准) ==\n' +
  '方案: 巴别塔4人→罗德岛; 使徒3人→按出身国(临光=卡西米尔, 闪灵/夜莺=卡兹戴尔); 联动19人→罗德岛; 姓一律保留原组织/小队名。\n' + rec.join('\n');
fs.appendFileSync('临时文件/特殊处理记录.txt', notes, 'utf8');
console.log('written v7 + notes appended');

// 统计最终 belong 分布 top
const dist = {};
for (const r of rows) { const b = r.belong || '(空)'; dist[b] = (dist[b] || 0) + 1; }
console.log('\nbelong 分布:', Object.entries(dist).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join('  '));
