const fs = require('fs');
// find the file that defines organization_panel with overview list blocks
const root = 'E:/Steam/steamapps/common/Europa Universalis V/game/in_game/gui';
const files = [
  root + '/panels/organization/members.gui',
  root + '/international_organizations_view.gui',
  root + '/international_organization_type_view.gui',
  root + '/shared/cards.gui'
];
const needles = ['organization_panel', 'organization_overview', 'organization_overview_list', 'organization_panel_overview', 'organization_overview_list_custom_bottom', 'organization_overview_list_custom'];
for (const f of files) {
  let c = '';
  try { c = fs.readFileSync(f, 'utf8'); } catch (e) { continue; }
  console.log('==== ' + f.split('/').pop());
  for (const n of needles) {
    const i = c.indexOf(n);
    if (i >= 0) console.log('  ', n, '@', i);
  }
}
