const fs = require('fs');
const path = require('path');
function check(p) {
  const raw = fs.readFileSync(p, 'utf8');
  const hasBom = raw.charCodeAt(0) === 0xFEFF;
  const txt = hasBom ? raw.slice(1) : raw;
  const lines = txt.split(/\r?\n/);
  let bad = 0, first = '';
  for (let i = 1; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l) continue;
    if (!/^[A-Za-z_][A-Za-z0-9_.]*: ".*"$/.test(l)) { bad++; if (!first) first = (i + 1) + ': ' + l.slice(0, 100); }
  }
  console.log(p.replace('main_menu/localization/', ''), 'BOM=' + hasBom, 'bad=' + bad, first ? '-> ' + first : '');
}
for (const lang of ['simp_chinese', 'english']) {
  for (const f of fs.readdirSync('main_menu/localization/' + lang)) {
    if (f.endsWith('.yml')) check('main_menu/localization/' + lang + '/' + f);
  }
}
