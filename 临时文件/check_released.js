const fs = require('fs');
const p = 'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-CVJpv0/session-ebfc5a9d7471/0ee7569c4481-web_fetch.txt';
const raw = fs.readFileSync(p, 'utf8');
const brace = raw.indexOf('{');
const body = raw.slice(brace);
// 可能截断：宽容解析每个结果块 "fulltext":"X","namespace"... "干员序号":[N]
const seq = new Map();
let j = null;
try { j = JSON.parse(body); } catch (e) { console.log('full parse fail:', e.message.slice(0, 50)); }
if (j && j.query && j.query.results) {
  for (const [name, info] of Object.entries(j.query.results)) {
    const s = info.printouts && info.printouts['干员序号'];
    seq.set(name, s && s.length ? s[0] : null);
  }
  console.log('full parse rows:', seq.size);
} else {
  // 逐结果块正则
  const re = /"([^"]+)":\{"printouts":\{"干员序号":\[(-?\d+)\]/g;
  let m;
  while ((m = re.exec(body)) !== null) seq.set(m[1], parseInt(m[2]));
  console.log('regex rows:', seq.size);
}
fs.writeFileSync('临时文件/prts_seq.json', JSON.stringify(Object.fromEntries(seq)));
console.log('seq==-1 或缺失 count:', [...seq.values()].filter(v => v === -1 || v === null || v === undefined).length);

// 读 v4 名单找出未实装的
const lines = fs.readFileSync('临时文件/干员总表_v4_code.tsv', 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));
const unreleased = [];
const notFound = [];
for (const r of rows) {
  const s = seq.get(r.cn);
  if (s === undefined || s === null) notFound.push(r.cn + '(查无)');
  else if (s === -1) unreleased.push(r.cn + '(序号-1)');
}
console.log('\nv4 中未实装:', unreleased.length, unreleased.join(', '));
console.log('v4 中查无序号:', notFound.length, notFound.join(', '));
console.log('未实装剔除后 =', rows.length - unreleased.length, '人');
