// M3 apply: rewrite operators loc name/desc blocks per M3 decision
//  - RI_<code>_01_trait_leader: name = 第一天赋名(zh/en 官方), desc = 任命队长语音(zh/en 官方)
//  - desc_RI_<code>_01_trait: desc = 客观履历全文 (zh); en = wiki.gg 官方简介 desc
//  - desc_RI_belong_<X>_trait: zh = 国家导语; en = 简短官方国名句(占位需用户确认)
const fs = require('fs');
const path = require('path');

const LOC = lang => path.join('main_menu', 'localization', lang);
const OP = lang => path.join(LOC(lang), 'RI_operators_l_' + lang + '.yml');

function readYml(f) {
  let c = fs.readFileSync(f, 'utf8');
  if (c.charCodeAt(0) === 0xFEFF) c = c.slice(1);
  return c;
}
function writeYml(f, body) {
  fs.writeFileSync(f, '\uFEFF' + 'l_' + (f.includes('simp_chinese') ? 'simp_chinese' : 'english') + ':\n' + body);
}
const cleanTxt = s => (s || '')
  .replace(/\{\{([^{}]*)\|([^{}]*)\}\}/g, '$2')
  .replace(/\{\{[^{}]*\}\}/g, '')
  .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1')
  .replace(/\[\[([^\]]*)\]\]/g, '$1')
  .replace(/\uFFFD/g, '')
  .replace(/␤/g, '\n')
  .replace(/\n{3,}/g, '\n\n')
  .replace(/"/g, '')
  .trim();
const esc = s => cleanTxt(s).replace(/\n/g, '\\n');

const finalData = JSON.parse(fs.readFileSync(path.join('临时文件', 'M3_final.json'), 'utf8'));
const NATIONS = require('./M3_nations.js');

// read existing operator loc bodies to preserve untouched keys & name lines
function buildBody(lang) {
  const old = readYml(OP(lang)).replace(/^l_\w+:\s*\r?\n/, '');
  const lines = old.split(/\r?\n/);
  const map = {}; // key -> original full line (trimmed)
  for (const l of lines) {
    const m = l.match(/^ (RI_\S+|desc_RI_\S+):\s*/);
    if (m) map[m[1]] = l;
  }
  const out = {};
  // copy all existing keys as-is
  Object.assign(out, map);

  for (const cn of Object.keys(finalData)) {
    const o = finalData[cn];
    const code = o.code;
    const nameKey = `RI_${code}_01_trait_leader`;
    const nameDescKey = `desc_RI_${code}_01_trait_leader`;
    const perDescKey = `desc_RI_${code}_01_trait`;
    if (lang === 'simp_chinese') {
      out[nameKey] = ` RI_${code}_01_trait_leader: "${esc(o.talent1)}"`;
      out[nameDescKey] = ` desc_RI_${code}_01_trait_leader: "${esc(o.v_leader)}"`;
      out[perDescKey] = ` desc_RI_${code}_01_trait: "${esc(o.archive3)}"`;
    } else {
      out[nameKey] = ` RI_${code}_01_trait_leader: "${esc(o.talent1_en || o.talent1)}"`;
      out[nameDescKey] = ` desc_RI_${code}_01_trait_leader: "${esc(o.v_leader_en || o.v_leader)}"`;
      out[perDescKey] = ` desc_RI_${code}_01_trait: "${esc(o.desc_en || '')}"`;
    }
  }
  // belong trait desc (nation intro)
  for (const [code, n] of Object.entries(NATIONS)) {
    const dk = `desc_RI_belong_${code}_trait`;
    if (lang === 'simp_chinese') {
      out[dk] = ` ${dk}: "${esc(n.zh)}"`;
    }
  }
  return out;
}

for (const lang of ['simp_chinese', 'english']) {
  const map = buildBody(lang);
  const body = Object.values(map).join('\n') + '\n';
  writeYml(OP(lang), body);
  console.log('wrote', OP(lang), 'keys', Object.keys(map).length);
}
