const fs = require('fs');
// 检查两个最近 spill：每页是否含 干员导航(页尾标记) 
const spills = [
  'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-GjxiCI/session-ebfc5a9d7471/200c82181ee6-web_fetch.txt', // 5页: 陈|银灰|能天使|德克萨斯|塞雷娅
  'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-GjxiCI/session-ebfc5a9d7471/8519d6e7cc46-web_fetch.txt', // 3页: 陈|银灰|能天使
];
for (const p of spills) {
  if (!fs.existsSync(p)) { console.log('missing', p); continue; }
  const raw = fs.readFileSync(p, 'utf8');
  console.log('\n=== ' + p.split('/').pop() + ' bytes=' + raw.length);
  // 找 title 与各页是否到结尾
  const titles = [...raw.matchAll(/"title":"([^"]+)"/g)].map(m => m[1]);
  console.log('titles:', titles.join(','));
  // 每页结束标记: "{{干员导航}}" 出现次数 = 完整页数
  const endMarks = [...raw.matchAll(/\{\{干员导航\}\}/g)].length;
  const norm = [...raw.matchAll(/\{\{干员导航\}\}/g)].length;
  // 档案区(人员档案set/客观履历)覆盖
  const arch = [...raw.matchAll(/人员档案set/g)].length;
  const resume = [...raw.matchAll(/客观履历/g)].length;
  console.log('页尾干员导航 x' + norm + ', 人员档案set x' + arch + ', 客观履历 x' + resume);
  console.log('tail:', JSON.stringify(raw.slice(-150)));
}
