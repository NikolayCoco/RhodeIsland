const fs = require('fs');
const vdir = 'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization/simp_chinese';
const files = fs.readdirSync(vdir).filter(f => f.endsWith('.yml'));
// collect all defined keys per file
const defs = {};
for (const f of files) {
  const c = fs.readFileSync(vdir + '/' + f, 'utf8').replace(/^\uFEFF/, '');
  const s = new Set();
  for (const m of c.matchAll(/^ ([A-Za-z0-9_.]+):/gm)) s.add(m[1]);
  defs[f] = s;
}
// check the 20 dotted refs: is the referenced key defined in the SAME file?
const re = /\$([A-Za-z_][A-Za-z0-9_]*\.[A-Za-z0-9_]+\.[A-Za-z_]+)\$/g;
for (const f of files) {
  const c = fs.readFileSync(vdir + '/' + f, 'utf8').replace(/^\uFEFF/, '');
  for (const m of c.matchAll(re)) {
    const k = m[1];
    const local = defs[f] && defs[f].has(k);
    let elsewhere = [];
    for (const [g, s] of Object.entries(defs)) if (g !== f && s.has(k)) elsewhere.push(g);
    console.log(f, 'refs', k, '| defined here:', local, '| elsewhere:', elsewhere.join(',') || '-');
  }
}
