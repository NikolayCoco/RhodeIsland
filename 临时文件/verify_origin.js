// 在 spills 中定位 史尔特尔/红/伊芙利特 页面的 档案出身地 原文 + CharinfoV2 所属国家/组织
const fs = require('fs');
const dir = 'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-CVJpv0/session-ebfc5a9d7471';
const files = fs.readdirSync(dir).filter(f => f.endsWith('-web_fetch.txt'));
const targets = ['史尔特尔', '红', '伊芙利特', 'W', '缪尔赛思'];
for (const f of files) {
  const raw = fs.readFileSync(dir + '/' + f, 'utf8');
  const brace = raw.indexOf('{');
  if (brace < 0) continue;
  const body = raw.slice(brace);
  let pos = 0;
  while (true) {
    const tm = body.slice(pos).match(/"title":"([^"]*)"/);
    if (!tm) break;
    const title = tm[1];
    const tp = pos + tm.index;
    const cm = body.slice(tp).match(/"content":"/);
    if (!cm) break;
    const cs = tp + cm.index + '"content":"'.length;
    let i2 = cs, esc = false;
    while (i2 < body.length) { const ch = body[i2]; if (esc) { esc = false; i2++; continue; } if (ch === '\\') { esc = true; i2++; continue; } if (ch === '"') break; i2++; }
    const cj = body.slice(cs, i2);
    const txt = cj.replace(/\\n/g, '\n');
    if (targets.includes(title)) {
      const g = (re) => { const m = txt.match(re); return m ? m[1].trim() : ''; };
      const nation = g(/\|所属国家=([^\n|]*)/);
      const org = g(/\|所属组织=([^\n|]*)/);
      const team = g(/\|所属团队=([^\n|]*)/);
      const origin = g(/\|出身地=([^\n|]*)/);
      const infoblock = txt.match(/\{\{人员档案set\n([\s\S]*?)\n\}\}/);
      console.log('===== ' + title + ' =====');
      console.log('  CharinfoV2 所属国家=' + (nation || '(无)') + ' 所属组织=' + (org || '(无)') + ' 所属团队=' + (team || '(无)'));
      console.log('  档案set 出身地=' + (origin || '(页面档案段未含出身地行)'));
      // 找档案1 基础档案文本里的 出身地
      const m1 = txt.match(/档案1文本=([\s\S]*?)\n\|档案2/);
      if (m1) {
        const z = m1[1].match(/【出身地】([^\n【]*)/);
        if (z) console.log('  基础档案原文: 出身地=' + z[1].trim());
      }
      console.log();
    }
    pos = i2 + 1;
  }
}
