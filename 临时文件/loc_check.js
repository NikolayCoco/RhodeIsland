// 检查 GUI/actions/events 引用的 loc key 是否都存在于 loc 文件
const fs = require('fs');
// 收集 zh loc keys
const keys = new Set();
for (const f of fs.readdirSync('main_menu/localization/simp_chinese')) {
  if (!f.endsWith('.yml')) continue;
  const txt = fs.readFileSync('main_menu/localization/simp_chinese/' + f, 'utf8');
  for (const m of txt.matchAll(/^\s*([A-Za-z_][A-Za-z0-9_.]*):\s*"/gm)) keys.add(m[1]);
}
console.log('总 loc keys:', keys.size);
// GUI 引用
const guiKeys = new Set();
const gui = fs.readFileSync('in_game/gui/panels/organization/RI_rhodes_IO.gui', 'utf8');
for (const m of gui.matchAll(/text = "([A-Za-z_][A-Za-z0-9_.]*)"/g)) guiKeys.add(m[1]);
// raw_text 引用
for (const m of gui.matchAll(/raw_text = "([A-Za-z_][A-Za-z0-9_.]*)"/g)) guiKeys.add(m[1]);
const missingGui = [...guiKeys].filter(k => !keys.has(k));
console.log('GUI 引用 loc keys:', guiKeys.size, ' 缺失:', missingGui.join(', ') || '无');

// actions 中 custom_tooltip text= / concept keys（从 yml 收集的 key 与文件内引用）
const actKeys = new Set();
for (const f of ['in_game/common/generic_actions/RI_actions.txt', 'in_game/common/scripted_effects/RI_effects.txt', 'in_game/common/scripted_effects/RI_create_character.txt', 'in_game/common/scripted_triggers/RI_triggers.txt', 'in_game/common/scripted_triggers/RI_exist_operators.txt', 'in_game/events/RI_events.txt', 'in_game/events/RI_character_events.txt']) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/text = ([A-Za-z_][A-Za-z0-9_.]*)/g)) actKeys.add(m[1]);
  for (const m of t.matchAll(/title = ([A-Za-z_][A-Za-z0-9_.]*)/g)) actKeys.add(m[1]);
  for (const m of t.matchAll(/desc = ([A-Za-z_][A-Za-z0-9_.]*)/g)) actKeys.add(m[1]);
  for (const m of t.matchAll(/name = ([A-Za-z_][A-Za-z0-9_.]*)/g)) { const n = m[1]; if (/^RI_|^nameF_|^nameL_/.test(n)) actKeys.add(n); }
}
// custom_tooltip text 变量如 RI_buy_monthcard_tooltip_1
const missingAct = [...actKeys].filter(k => !keys.has(k));
console.log('scripts 引用 keys:', actKeys.size, ' 缺失:', missingAct.join(', ') || '无');
// IO/estate/privilege trait 名称 loc
const ioKeys = ['RI_rhodes_IO', 'RI_rhodes_IO_desc', 'RI_rhodes_building', 'RI_Orundum', 'RI_Orundum_desc', 'RI_Orundum_Change', 'RI_Orundum_Change_Value', 'RI_rhodes_IO_hint_title', 'RI_rhodes_IO_hint_desc'];
console.log('IO 关键 key 缺失:', ioKeys.filter(k => !keys.has(k)).join(', ') || '无');
