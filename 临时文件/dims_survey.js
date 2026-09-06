const fs = require('fs');
const path = require('path');
const dv = 'C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/DiscoverTeyvat';
const ri = 'C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/RhodeIsland';

function pngInfo(p) {
  try {
    const b = fs.readFileSync(p);
    if (b[0] === 0x89 && b[1] === 0x50) return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    if (b[0] === 0x44) { // DDS
      const h = b.readUInt32LE(12), w = b.readUInt32LE(16);
      return { w, h, dds: true, fourcc: b.slice(84, 88).toString('ascii') };
    }
    return { unk: b.slice(0, 4).toString('hex') };
  } catch (e) { return { err: e.message }; }
}
// 1. RI existing icon dds (copied from DvT earlier)
console.log('=== RI 现有 main_menu 图标 ===');
for (const f of fs.readdirSync(ri + '/main_menu/gfx/interface/icons/estates')) console.log('estates/', f, JSON.stringify(pngInfo(ri + '/main_menu/gfx/interface/icons/estates/' + f)));
for (const f of fs.readdirSync(ri + '/main_menu/gfx/interface/icons/pops')) console.log('pops/', f, JSON.stringify(pngInfo(ri + '/main_menu/gfx/interface/icons/pops/' + f)));
for (const f of fs.readdirSync(ri + '/main_menu/gfx/interface/icons/privileges')) console.log('privileges/', f, JSON.stringify(pngInfo(ri + '/main_menu/gfx/interface/icons/privileges/' + f)));

// 2. DvT CI icons dims
console.log('=== DvT CI dds ===');
for (const f of fs.readdirSync(dv + '/main_menu/gfx/interface/icons/character_interactions')) console.log(f, JSON.stringify(pngInfo(dv + '/main_menu/gfx/interface/icons/character_interactions/' + f)));

// 3. DvT IO icon dims + coa
console.log('=== DvT IO icons ===');
for (const f of fs.readdirSync(dv + '/main_menu/gfx/interface/icons/international_organizations')) console.log(f, JSON.stringify(pngInfo(dv + '/main_menu/gfx/interface/icons/international_organizations/' + f)));

// 4. DvT action icons
console.log('=== DvT action icons ===');
for (const f of fs.readdirSync(dv + '/main_menu/gfx/interface/icons/international_organizations/action')) console.log(f, JSON.stringify(pngInfo(dv + '/main_menu/gfx/interface/icons/international_organizations/action/' + f)));

// 5. DvT trait icons
console.log('=== DvT trait icons (sample) ===');
for (const f of fs.readdirSync(dv + '/main_menu/gfx/interface/icons/traits').slice(0, 5)) console.log(f, JSON.stringify(pngInfo(dv + '/main_menu/gfx/interface/icons/traits/' + f)));

// 6. DvT text icons (primogem etc)
console.log('=== DvT text icons ===');
for (const f of fs.readdirSync(dv + '/main_menu/gfx/interface/icons/text')) console.log(f, JSON.stringify(pngInfo(dv + '/main_menu/gfx/interface/icons/text/' + f)));

// 7. DvT event pictures + illustrations
console.log('=== DvT event_pictures ===');
for (const f of fs.readdirSync(dv + '/main_menu/gfx/event_pictures')) console.log(f, JSON.stringify(pngInfo(dv + '/main_menu/gfx/event_pictures/' + f)));
console.log('=== DvT IO illustration ===');
for (const f of fs.readdirSync(dv + '/main_menu/gfx/interface/illustrations/international_organization_types')) console.log(f, JSON.stringify(pngInfo(dv + '/main_menu/gfx/interface/illustrations/international_organization_types/' + f)));

// 8. DvT loading screen pop icons
console.log('=== DvT graphical culture pop icons ===');
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.dds$/.test(e.name)) console.log(p.slice(dv.length + 1), JSON.stringify(pngInfo(p))); } };
walk(dv + '/loading_screen/gfx/interface');

// 9. our RI_estate leader/rule/advisors source? where did we copy from?
console.log('=== RI current privileges dds names vs DvT vision names ===');
for (const f of fs.readdirSync(dv + '/main_menu/gfx/interface/icons/privileges')) console.log('DvT privilege:', f, JSON.stringify(pngInfo(dv + '/main_menu/gfx/interface/icons/privileges/' + f)));
