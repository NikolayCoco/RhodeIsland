const fs = require('fs');
const dirs = [
  'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/simp_chinese',
  'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/english'
];
for (const d of dirs) {
  for (const f of fs.readdirSync(d).filter(f => f.endsWith('.yml'))) {
    const c = fs.readFileSync(d + '/' + f, 'utf8').replace(/^\uFEFF/, '');
    // any key starting with flavor_eng.67
    const re = /^ (flavor_eng\.67\.[A-Za-z_]+):/gm;
    let m;
    while ((m = re.exec(c))) console.log(d.split('/').pop(), f, 'DEFINES', m[1]);
  }
}
console.log('done defs');
