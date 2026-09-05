// Build full DvT<->RI filename mapping report
const fs = require('fs');
const path = require('path');
const dv = 'C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/DiscoverTeyvat';
const ri = process.cwd();

function files(root) {
  const out = {};
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        if (/localization|gfx|\.git|\.metadata|临时文件/.test(p)) continue;
        walk(p);
      } else {
        const rel = p.slice(root.length + 1);
        out[rel] = p;
      }
    }
  };
  walk(root);
  return out;
}
const d = files(dv), r = files(ri);
// normalize: compare by directory + semantic name; only report RI files
const rows = [];
const dirOf = rel => rel.split(/[\\/]/).slice(0, -1).join('/');
const baseOf = rel => rel.split(/[\\/]/).pop();
const dByDir = {};
for (const rel of Object.keys(d)) (dByDir[dirOf(rel)] = dByDir[dirOf(rel)] || []).push(baseOf(rel));
for (const rel of Object.keys(r).sort()) {
  const dir = dirOf(rel), base = baseOf(rel);
  const dFiles = (dByDir[dir] || []).sort();
  rows.push({ dir, base, dFiles });
}
let md = '# 文件名一致性对照（DvT ↔ RI）\n\n';
md += '| 目录 | DvT 文件 | RI 文件 | 状态 |\n|---|---|---|---|\n';
for (const { dir, base, dFiles } of rows) {
  // find DvT file with same key-name prefix pattern (DvT_ vs RI_)
  const matched = dFiles.find(f => {
    const a = f.replace(/^DvT_/, '').replace(/^Discover_Teyvat/, 'Discover');
    const b = base.replace(/^RI_/, '');
    return a === b;
  });
  const status = matched ? '一致' : dFiles.length ? 'RI 独有（DvT 目录无同名/无对应）' : 'DvT 该目录无文件';
  md += `| ${dir} | ${matched || (dFiles.join('<br>') || '—')} | ${base} | ${status} |\n`;
}
fs.writeFileSync('临时文件/文件名对照表.md', md, 'utf8');
console.log(md);
