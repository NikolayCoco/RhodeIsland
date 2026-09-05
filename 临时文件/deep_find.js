const fs = require('fs');
// full recursive search under game for flavor_eng.67 definitions in yml loc files
const roots = [
  'E:/Steam/steamapps/common/Europa Universalis V/game/main_menu/localization',
  'E:/Steam/steamapps/common/Europa Universalis V/game/in_game',
  'E:/Steam/steamapps/common/Europa Universalis V/game/common'
];
const out = [];
(function walk(d) {
  let l;
  try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
  for (const e of l) {
    const p = d + '/' + e.name;
    if (e.isDirectory()) walk(p);
    else if (/\.(yml|txt)$/.test(e.name)) {
      const c = fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
      if (c.includes('flavor_eng.67')) {
        const m = c.match(/^ (flavor_eng\.67\.[A-Za-z_]+):/m);
        if (m) out.push(p + '  DEFINES ' + m[1]);
      }
    }
  }
})(roots[0]);
console.log(out.length ? out.join('\n') : 'no yml definition found in main_menu/localization');
// also search events dir txt
(function walk2(d) {
  let l; try { l = fs.readdirSync(d, { withFileTypes: true }); } catch (e) { return; }
  for (const e of l) {
    const p = d + '/' + e.name;
    if (e.isDirectory()) walk2(p);
    else if (e.name.endsWith('.txt')) {
      const c = fs.readFileSync(p, 'utf8');
      if (c.includes('flavor_eng.67')) {
        const line = c.split(/\r?\n/).find(x => x.includes('flavor_eng.67'));
        if (line && /title|\.67\s*=/.test(line)) console.log('EVENT:', p, '::', line.slice(0, 90));
      }
    }
  }
})('E:/Steam/steamapps/common/Europa Universalis V/game/events');
console.log('scan complete');
