const fs = require('fs');
const dv = 'C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/DiscoverTeyvat/in_game/gui/panels/organization/DvT_adventurer_guild_IO.gui';
const c = fs.readFileSync(dv, 'utf8');
const i = c.indexOf('organization_overview_list_custom_bottom');
console.log(c.slice(Math.max(0, i - 100), i + 1800));
