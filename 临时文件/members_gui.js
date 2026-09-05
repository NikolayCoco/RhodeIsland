const fs = require('fs');
const f = 'E:/Steam/steamapps/common/Europa Universalis V/game/in_game/gui/panels/organization/members.gui';
const c = fs.readFileSync(f, 'utf8');
// show organization_overview_list_custom_bottom region incl parent
const i = c.indexOf('organization_overview_list_custom_bottom');
console.log('==== around custom_bottom in members.gui ====');
console.log(c.slice(Math.max(0, i - 4000), i + 800));
