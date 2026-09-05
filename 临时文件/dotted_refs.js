const fs = require('fs');
const vdir = 'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/simp_chinese';
const files = fs.readdirSync(vdir).filter(f => f.endsWith('.yml'));
const re = /\$([A-Za-z_][A-Za-z0-9_]*\.[A-Za-z0-9_]+\.[A-Za-z_]+)\$/g;
const hits = [];
for (const f of files) {
  const c = fs.readFileSync(vdir + '/' + f, 'utf8').replace(/^\uFEFF/, '');
  for (const m of c.matchAll(re)) hits.push([f, m[1]]);
}
console.log('dotted 3-part key refs in vanilla:', hits.length);
console.log(hits.slice(0, 40).map(x => x.join(' :: ')).join('\n'));
