const fs = require('fs');
const f = 'E:/Steam/steamapps/common/Europa Universalis V/game/in_game/gui/panels/organization/catholic_church.gui';
const c = fs.readFileSync(f, 'utf8');
const i = c.indexOf('organization_overview_list_custom_bottom');
console.log('==== catholic_church around custom_bottom ====');
console.log(c.slice(Math.max(0, i - 200), i + 3000));
