const fs = require('fs');
const dirs = [
  'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/simp_chinese',
  'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/english'
];
for (const d of dirs) {
  for (const f of fs.readdirSync(d).filter(f => f.endsWith('.yml'))) {
    const c = fs.readFileSync(d + '/' + f, 'utf8').replace(/^\uFEFF/, '');
    if (/flavor_eng\.67/.test(c)) {
      const lines = c.split(/\r?\n/).filter(l => l.includes('flavor_eng.67'));
      console.log('==', d.split('/').pop(), f);
      console.log(lines.slice(0, 4).join('\n'));
    }
  }
}
console.log('done');
