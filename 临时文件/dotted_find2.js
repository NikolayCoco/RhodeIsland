const fs = require('fs');
const dirs = [
  'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/simp_chinese',
  'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/english'
];
const targets = ['flavor_eng.67.title', 'winter_events.100.rebel_name', 'death_of_hayan_wuruk.6.title'];
for (const d of dirs) {
  for (const f of fs.readdirSync(d).filter(f => f.endsWith('.yml'))) {
    const c = fs.readFileSync(d + '/' + f, 'utf8').replace(/^\uFEFF/, '');
    for (const t of targets) {
      if (new RegExp('^ ' + t.replace(/\./g, '\\.') + ':', 'm').test(c)) console.log(d.split('/').pop(), f, 'has', t);
    }
  }
}
console.log('scan done');
