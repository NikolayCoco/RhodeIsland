const fs = require('fs');
const vdir = 'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/simp_chinese';
const targets = ['flavor_eng.67.title', 'winter_events.100.rebel_name', 'death_of_hayan_wuruk.6.title', 'western_schism.1.desc', 'delhi_situation.16.title'];
for (const f of fs.readdirSync(vdir).filter(f => f.endsWith('.yml'))) {
  const c = fs.readFileSync(vdir + '/' + f, 'utf8').replace(/^\uFEFF/, '');
  const ls = c.split(/\r?\n/);
  for (const t of targets) {
    const hit = ls.find(l => l.trim().startsWith(t + ':') || l.trim().startsWith(t + ' ='));
    if (hit) console.log(t, '=> found in', f, '::', hit.slice(0, 90));
  }
}
