const fs = require('fs');
const path = require('path');
const G = 'E:/Steam/steamapps/common/Europa Universalis V/game/in_game/common';
const files = [];
function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.txt')) files.push(p); } }
walk(G);
const vGlobal = {}, vLocal = {}, vGDev = {}, vLDev = {}, vGProsGrow = {};
for (const f of files) {
  const t = fs.readFileSync(f, 'utf8');
  for (const m of t.matchAll(/global_monthly_prosperity\s*=\s*(-?[\d.]+)/g)) vGlobal[m[1]] = (vGlobal[m[1]] || 0) + 1;
  for (const m of t.matchAll(/local_monthly_prosperity\s*=\s*(-?[\d.]+)/g)) vLocal[m[1]] = (vLocal[m[1]] || 0) + 1;
  for (const m of t.matchAll(/global_devastation_recovery\s*=\s*(-?[\d.]+)/g)) vGDev[m[1]] = (vGDev[m[1]] || 0) + 1;
  for (const m of t.matchAll(/local_devastation_recovery\s*=\s*(-?[\d.]+)/g)) vLDev[m[1]] = (vLDev[m[1]] || 0) + 1;
  for (const m of t.matchAll(/global_prosperity_growth\s*=\s*(-?[\d.]+)/g)) vGProsGrow[m[1]] = (vGProsGrow[m[1]] || 0) + 1;
}
const fmt = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ' x' + v).join('  ');
console.log('global_monthly_prosperity:', fmt(vGlobal));
console.log('local_monthly_prosperity :', fmt(vLocal));
console.log('global_devastation_recovery:', fmt(vGDev));
console.log('local_devastation_recovery :', fmt(vLDev));
console.log('global_prosperity_growth  :', fmt(vGProsGrow));
