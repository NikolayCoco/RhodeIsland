const fs = require('fs');
const root = 'E:/Steam/steamapps/common/Europa Universalis V/game/in_game/gui';
const targets = ['organization_overview_list_custom_bottom', 'card_expandable'];
const hits = {};
(function walk(d) {
  let list;
  try { list = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
  for (const e of list) {
    const p = d + '/' + e.name;
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.gui')) {
      const c = fs.readFileSync(p, 'utf8');
      for (const t of targets) {
        if (c.includes(t)) { (hits[t] = hits[t] || []).push(p); }
      }
    }
  }
})(root);
for (const [t, fs2] of Object.entries(hits)) console.log(t, '->', fs2.join('\n         '));
