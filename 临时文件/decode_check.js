const fs = require('fs');
const f = 'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-GjxiCI/session-ebfc5a9d7471/d6295013798d-web_fetch.txt';
const c = fs.readFileSync(f, 'utf8');
const b = c.indexOf('{');
let body = c.slice(b);
// 文件里是字面 反斜杠+u+4hex 序列（在 JS 源中写 /\\u.../ 匹配之）
const re = /\\u([0-9a-fA-F]{4})/g;
let m, count = 0;
while ((m = re.exec(body)) !== null) count++;
console.log('escape sequences found:', count);
body = body.replace(re, (_, h) => String.fromCharCode(parseInt(h, 16)));
console.log('decoded chars:', body.length);
for (const k of ['干员信息', '获得方式', '天赋', '潜能提升', '技能', '后勤技能', '模组', '相关道具', '干员档案', '语音记录', '客观履历', '档案3=', '天赋1=', '任命队长', '台词18', 'CharinfoV2', '人员档案set']) {
  console.log((body.includes(k) ? '含: ' : '缺: ') + k);
}
const tail = body.slice(-200);
console.log('tail:', JSON.stringify(tail));
