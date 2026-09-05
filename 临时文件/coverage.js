// 覆盖核算：解码 url_batch_1..10 与 url_extra_b1..24，对比已抓 155 页，输出缺失清单
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const fetched = JSON.parse(fs.readFileSync(path.join(DIR, 'fetched_pages.json'), 'utf8'));

// 读取 roster（460）
const roster = fs.readFileSync(path.join(DIR, 'ak_roster_names.txt'), 'utf8')
  .split(/\r?\n/).map(s => s.trim()).filter(Boolean);

function decodeTitles(file) {
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8').trim();
  const m = raw.match(/titles=([^&]+)/);
  if (!m) return [];
  return decodeURIComponent(m[1]).split('|').map(s => s.trim()).filter(Boolean);
}

const batches = [];
for (const f of fs.readdirSync(DIR)) {
  const m = f.match(/^url_(batch|extra_b)(\d+)\.txt$/);
  if (!m) continue;
  batches.push({ kind: m[1], num: parseInt(m[2]), file: f, titles: decodeTitles(f) });
}
batches.sort((a, b) => a.file.localeCompare(b.file));

let totalTitles = 0;
const missing = new Map(); // title -> 首次出现的批次文件
for (const b of batches) {
  for (const t of b.titles) {
    totalTitles++;
    if (!fetched[t] && !missing.has(t)) missing.set(t, b.file);
  }
}
console.log('批次目标合计(含重复):', totalTitles, ' 唯一目标:', new Set(batches.flatMap(b => b.titles)).size);
console.log('已抓唯一页:', Object.keys(fetched).length);
console.log('缺失唯一干员:', missing.size);

// 输出缺失清单供下一轮抓取
const missList = [...missing.keys()];
fs.writeFileSync(path.join(DIR, 'missing_titles.txt'), missList.join('\n'));
console.log('\nmissing_titles.txt 已写, 前 40:');
console.log(missList.slice(0, 40).join(' | '));

// 统计: 已抓页面里缺哪些关键字段
let noCountry = 0, noFaction = 0, noArchive = 0;
const noCountryList = [];
for (const [t, v] of Object.entries(fetched)) {
  if (!(v.country || v.faction || v.org)) { noCountry++; noCountryList.push(t); }
  if (!(v.gender || v.origin)) noArchive++;
}
console.log('\n已抓但无国籍/组织/势力:', noCountry, noCountryList.join(','));
console.log('已抓但无档案字段:', noArchive);
