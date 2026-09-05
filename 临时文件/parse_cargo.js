const fs = require('fs');
const p = 'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-CVJpv0/session-ebfc5a9d7471/c0a01599137b-web_fetch.txt';
const raw = fs.readFileSync(p, 'utf8');
const brace = raw.indexOf('{');
const body = raw.slice(brace);
// 尝试 JSON.parse 全文（可能截断），失败则逐行正则
let rows = null;
try {
  const j = JSON.parse(body);
  rows = (j.cargoquery || []).map(r => r.title);
  console.log('full JSON parse OK, rows:', rows.length);
} catch (e) {
  console.log('full parse failed:', e.message.slice(0, 60));
}
if (!rows) {
  const re = /"title":\{"cn":"([^"]*)","charId":"([^"]*)","nation":"([^"]*)","org":"([^"]*)","team":"([^"]*)"\}/g;
  rows = [];
  let m;
  while ((m = re.exec(body)) !== null) {
    rows.push({ cn: m[1], charId: m[2], nation: m[3], org: m[4], team: m[5] });
  }
  console.log('regex rows:', rows.length);
}
let nation = 0, org = 0, team = 0;
for (const r of rows) { if (r.nation) nation++; if (r.org) org++; if (r.team) team++; }
console.log('nonEmpty nation/org/team:', nation, org, team);
const bad = rows.filter(r => r.charId.startsWith('c:') || r.charId.includes('"'));
console.log('bad charId rows:', bad.length, JSON.stringify(bad.slice(0, 6)));
console.log('last row:', JSON.stringify(rows[rows.length - 1]));
fs.writeFileSync('临时文件/cargo_chara_full.json', JSON.stringify(rows, null, 0));
console.log('written cargo_chara_full.json');
