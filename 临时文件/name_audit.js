// 全量对比 DvT 与 RI 的命名实体，标出"结构可对齐但未对齐"的项
const fs = require('fs');
const path = require('path');

const DV = 'C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/DiscoverTeyvat';
const RI = process.cwd();

function walk(d, out) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p, out); else if (e.name.endsWith('.txt') || e.name.endsWith('.gui')) out.push(p); } }

const dFiles = [], rFiles0 = [];
walk(DV, dFiles); walk(RI, rFiles0);
// RI 排除临时目录
const rFiles = rFiles0.filter(p => !p.includes('临时文件'));

function topNames(files, prefix) {
  const map = new Map(); // name -> 文件
  for (const f of files) {
    let t;
    try { t = fs.readFileSync(f, 'utf8'); } catch (e) { continue; }
    // 顶层定义: 行首 前缀名 = {（含 namespace =, on_action 内子块，按需加）
    const re = new RegExp('^(' + prefix + '[A-Za-z0-9_]+)\\s*=\\s*\\{', 'gm');
    for (const m of t.matchAll(re)) {
      const n = m[1];
      const base = f.replace(/\\/g, '/');
      if (!map.has(n)) map.set(n, base.slice(base.indexOf('/in_game') > -1 ? base.indexOf('/in_game') : 0));
    }
  }
  return map;
}

// DvT: AG_ 行动, DvT_ 类型/effect/trait, vision_/terra_ 内容key
const dAG = topNames(dFiles, 'AG_');
const dDv = topNames(dFiles, 'DvT_');
const r = topNames(rFiles, 'RI_');

console.log('== DvT AG_ 行动名 (' + dAG.size + ') ==');
console.log([...dAG.keys()].sort().join('\n'));
console.log('\n== DvT DvT_ 名 (' + dDv.size + ') ==');
console.log([...dDv.keys()].sort().join('\n'));
console.log('\n== RI_ 名 (' + r.size + ') ==');
console.log([...r.keys()].sort().join('\n'));
