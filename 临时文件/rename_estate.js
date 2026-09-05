const fs = require('fs');
const BOM = Buffer.from([0xEF, 0xBB, 0xBF]);
// 中文
const fz = 'main_menu/localization/simp_chinese/RI_estate_l_simp_chinese.yml';
let sz = fs.readFileSync(fz, 'utf8');
if (sz.charCodeAt(0) === 0xFEFF) sz = sz.slice(1);
sz = sz.replace(' ri_estate: "干员"', ' ri_estate: "罗德岛干员"');
sz = sz.replace(' ri_pop: "干员"', ' ri_pop: "罗德岛干员"');
fs.writeFileSync(fz, Buffer.concat([BOM, Buffer.from(sz, 'utf8')]));
console.log('zh updated');
// 英文
const fe = 'main_menu/localization/english/RI_estate_l_english.yml';
let se = fs.readFileSync(fe, 'utf8');
if (se.charCodeAt(0) === 0xFEFF) se = se.slice(1);
se = se.replace(' ri_estate: "Operators"', ' ri_estate: "Rhodes Island Operators"');
se = se.replace(' ri_pop: "Operator"', ' ri_pop: "Rhodes Island Operator"');
fs.writeFileSync(fe, Buffer.concat([BOM, Buffer.from(se, 'utf8')]));
console.log('en updated');
