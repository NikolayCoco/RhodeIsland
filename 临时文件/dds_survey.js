// Full DDS header parser: format, fourcc, flags, mipmaps, pitch, caps
const fs = require('fs');
const path = require('path');
const dv = 'C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/DiscoverTeyvat';

function parseDDS(p) {
  const b = fs.readFileSync(p);
  if (b.toString('ascii', 0, 4) !== 'DDS ') return { file: p, notDDS: true };
  const size = b.readUInt32LE(4); // header size, normally 124
  const flags = b.readUInt32LE(8);
  const height = b.readUInt32LE(12);
  const width = b.readUInt32LE(16);
  const pitchOrLinear = b.readUInt32LE(20);
  const depth = b.readUInt32LE(24);
  const mipmaps = b.readUInt32LE(28);
  // pixel format at offset 76
  const pfSize = b.readUInt32LE(76);
  const pfFlags = b.readUInt32LE(80);
  const fourcc = b.toString('ascii', 84, 88);
  const bitcount = b.readUInt32LE(88);
  const rMask = b.readUInt32LE(92), gMask = b.readUInt32LE(96), bMask = b.readUInt32LE(100), aMask = b.readUInt32LE(104);
  // caps at 108
  const caps = b.readUInt32LE(108);
  const caps2 = b.readUInt32LE(112);
  let extra = '';
  const DDPF = { ALPHAPIXELS: 0x1, FOURCC: 0x4, RGB: 0x40, LUMINANCE: 0x20000 };
  if (pfFlags & DDPF.FOURCC) {
    if (fourcc === 'DX10') {
      const dxgi = b.readUInt32LE(128);
      const resDim = b.readUInt32LE(132);
      const misc = b.readUInt32LE(136);
      const arraySize = b.readUInt32LE(140);
      const alphaMode = b.readUInt32LE(144);
      extra = ` DXGI=${dxgi} resDim=${resDim} misc=${misc} array=${arraySize} alphaMode=${alphaMode}`;
    } else {
      extra = ` FOURCC=${fourcc}`;
    }
  }
  return {
    file: p.split(/[\\/]/).pop(),
    w: width, h: height, mipmaps, flags: '0x' + flags.toString(16),
    pitch: pitchOrLinear, depth, pfFlags: '0x' + pfFlags.toString(16),
    fourcc: fourcc.trim() || (pfFlags & DDPF.RGB ? 'RGB' + bitcount : '?'),
    bitcount, masks: [rMask, gMask, bMask, aMask].map(x => '0x' + x.toString(16)),
    caps: '0x' + caps.toString(16), caps2: '0x' + caps2.toString(16),
    headerSize: size, extra, alpha: !!(pfFlags & DDPF.ALPHAPIXELS),
    fileBytes: b.length
  };
}

const samples = [
  'main_menu/gfx/interface/icons/estates/vision_estate.dds',
  'main_menu/gfx/interface/icons/pops/vision_pop.dds',
  'main_menu/gfx/interface/icons/privileges/vision_estate_anemo.dds',
  'main_menu/gfx/interface/icons/privileges/vision_estate_advisor.dds',
  'main_menu/gfx/interface/icons/privileges/vision_estate_leader.dds',
  'main_menu/gfx/interface/icons/privileges/vision_estate_Genshin_Land.dds',
  'main_menu/gfx/interface/icons/character_interactions/DvT_CI_Ruler.dds',
  'main_menu/gfx/interface/icons/international_organizations/DvT_adventurer_guild_IO.dds',
  'main_menu/gfx/interface/icons/international_organizations/DvT_adventurer_guild_IO_coa.dds',
  'main_menu/gfx/interface/icons/international_organizations/action/AG_Pay_30.dds',
  'main_menu/gfx/interface/icons/international_organizations/action/AG_create_character.dds',
  'main_menu/gfx/interface/icons/international_organizations/DvT_primogem.dds',
  'main_menu/gfx/interface/icons/international_organizations/DvT_Welkin_Moon.dds',
  'main_menu/gfx/interface/icons/traits/DvT_anemo_trait.dds',
  'main_menu/gfx/interface/icons/text/DvT_Mondstadt.dds',
  'main_menu/gfx/interface/icons/text/DvT_anemo.dds',
  'main_menu/gfx/event_pictures/DvT_main.dds',
  'main_menu/gfx/interface/illustrations/international_organization_types/DvT_adventurer_guild_IO.dds'
];
for (const s of samples) {
  const r = parseDDS(path.join(dv, s));
  console.log(JSON.stringify(r));
}
