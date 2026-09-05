// 自检：生成文件括号平衡 + trait/builder/exist/random 关键结构
const fs = require('fs');
function check(path) {
  const s = fs.readFileSync(path, 'utf8');
  let depth = 0, min = 0, line = 1, bad = null;
  let inStr = false, esc = false;
  for (const ch of s) {
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
    } else {
      if (ch === '"') inStr = true;
      else if (ch === '{') depth++;
      else if (ch === '}') { depth--; if (depth < min) { min = depth; bad = line; } }
      else if (ch === '\n') line++;
    }
  }
  return { path, depth, line, bad };
}
for (const f of [
  'in_game/common/traits/RI_operator_traits.txt',
  'in_game/common/traits/RI_operator_traits_leader.txt',
  'in_game/common/traits/RI_belong_traits.txt',
  'in_game/common/scripted_effects/RI_operators.txt',
  'in_game/common/scripted_triggers/RI_exist_operators.txt',
]) {
  const r = check(f);
  console.log(r.path, 'depth=' + r.depth, 'lines=' + r.line, r.bad ? 'UNDERFLOW at line ' + r.bad : 'OK');
}
// trait 名唯一
const tr = fs.readFileSync('in_game/common/traits/RI_operator_traits.txt', 'utf8');
const names = [...tr.matchAll(/^(RI_\w+_01_trait) = \{/gm)].map(m => m[1]);
const dup = names.filter((n, i) => names.indexOf(n) !== i);
console.log('trait 总数', names.length, '重复:', dup.length ? dup.slice(0, 10) : '无');
// builder 唯一
const ef = fs.readFileSync('in_game/common/scripted_effects/RI_operators.txt', 'utf8');
const enames = [...ef.matchAll(/^(RI_create_operator_\w+) = \{/gm)].map(m => m[1]);
const edup = enames.filter((n, i) => enames.indexOf(n) !== i);
console.log('effect 总数', enames.length, '重复:', edup.length ? edup.slice(0, 10) : '无');
// exist OR 条目数与 unique
const ex = fs.readFileSync('in_game/common/scripted_triggers/RI_exist_operators.txt', 'utf8');
const ors = [...ex.matchAll(/has_trait = (RI_\w+_01_trait_leader)/g)].map(m => m[1]);
console.log('exist OR traits:', ors.length, 'unique:', new Set(ors).size);
