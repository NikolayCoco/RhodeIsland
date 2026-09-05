const fs = require('fs');
const f = 'E:/Steam/steamapps/common/Europa Universalis V/game/in_game/gui/ui_library.gui';
const c = fs.readFileSync(f, 'utf8');
// find card_expandable definition
const i = c.indexOf('card_expandable');
if (i >= 0) {
  console.log('==== card_expandable def ====');
  console.log(c.slice(i - 300, i + 2000));
}
