const fs = require('fs');
// 1. card_expandable template in shared/cards.gui
const cards = fs.readFileSync('E:/Steam/steamapps/common/Europa Universalis V/game/in_game/gui/shared/cards.gui', 'utf8');
const i = cards.indexOf('card_expandable');
console.log('==== cards.gui card_expandable ====');
console.log(cards.slice(Math.max(0, i - 500), i + 1600));
