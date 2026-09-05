const fs = require('fs');
const raw = fs.readFileSync('C:/Users/MicHB/AppData/Local/Temp/dsh-spill-CVJpv0/session-ebfc5a9d7471/9fc8f1bd69c8-web_fetch.txt', 'utf8');
const body = raw.slice(raw.indexOf('{'));
// 统计真实换行/控制字符出现位置
let realNl = -1, idx = body.indexOf('\n');
const found = [];
while (idx !== -1) { found.push(idx); idx = body.indexOf('\n', idx + 1); if (found.length > 10) break; }
console.log('real newlines in body (first 10):', found);
// 但要注意: JSON 中 title/content 都是同一行? 看文件第5行即整行JSON? 
// 检查是否有 \r
console.log('has \\r:', body.includes('\r'));
// 找出 content 中 \\n 字面两字符与真实换行并存?
const tm = body.match(/"title":"([^"]*)"/);
const titlePos = tm.index;
const cm = body.slice(titlePos).match(/"content":"/);
const contentStart = titlePos + cm.index + '"content":"'.length;
let i = contentStart, esc = false;
while (i < body.length) { const ch = body[i]; if (esc) { esc = false; i++; continue; } if (ch === '\\') { esc = true; i++; continue; } if (ch === '"') break; i++; }
const cj = body.slice(contentStart, i);
console.log('block content chars:', cj.length);
console.log('real newline inside block:', cj.includes('\n'));
try { JSON.parse(cj); console.log('PARSE OK'); } catch (e) { console.log('PARSE ERR:', e.message.slice(0, 200)); }
console.log('block head 120:', JSON.stringify(cj.slice(0, 120)));
