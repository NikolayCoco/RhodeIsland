const fs = require('fs');
const mine = fs.readFileSync('in_game/gui/panels/organization/RI_rhodes_IO.gui', 'utf8');
const dv = fs.readFileSync('C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/DiscoverTeyvat/in_game/gui/panels/organization/DvT_adventurer_guild_IO.gui', 'utf8');
const cut = (c, anchor) => {
  const i = c.indexOf(anchor);
  if (i < 0) return '(anchor missing: ' + anchor + ')';
  return c.slice(i - 1200, i + 2200);
};
console.log('=========== MINE around organization_overview_list_custom_bottom ===========');
const ia = mine.indexOf('organization_overview_list_custom_bottom');
console.log(mine.slice(Math.max(0, ia - 200), ia + 2600));
