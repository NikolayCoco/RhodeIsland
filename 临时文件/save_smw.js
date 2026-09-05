const fs = require('fs');
const P = 'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-CVJpv0/session-ebfc5a9d7471/20ae885ec90d-web_fetch.txt';
const raw = fs.readFileSync(P, 'utf8');
const body = raw.slice(raw.indexOf('{'));
// 字段名在文件里是字面 \uXXXX 序列: \u51fa\u8eab\u5730 = 出身地 etc
// 块结构: "NAME":{"printouts":{"\u51fa\u8eab\u5730":[...],"\u6027\u522b":[...],"\u79cd\u65cf":[...],"\u751f\u65e5":[...]},"fulltext":"NAME",...
// 用宽松方式: 定位 "fulltext":" 之前的名称。逐段截取 printouts JSON
const out = {};
// 名称后跟 :{"printouts":{...}} —— 从 "fulltext":"NAME" 反推不可靠，正向前扫
const nameRe = /"([^"]{1,40})":\{"printouts":\{/g;
let m;
let parsed = 0;
while ((m = nameRe.exec(body)) !== null) {
  const name = m[1].replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  // 从此处找到配对的块结束: 从 printouts 的 { 开始计数嵌套（内容里可能含 { }，但值都被引号包裹 → 忽略引号内）
  // 简化: 抓取直到下一个 "fulltext":" 前的片段
  const start = m.index;
  const endMark = body.indexOf('},"fulltext"', start);
  if (endMark < 0) break;
  const chunk = body.slice(start, endMark + 1); // 含 printouts 完整对象
  const dec = chunk.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  // 现在 dec 形如 "NAME":{"printouts":{"出身地":[...],...}
  const pm = dec.match(/\{"printouts":\{(.*)\}\s*$/s);
  if (pm) {
    const fields = pm[1];
    const get = (key) => {
      const km = fields.match(new RegExp('"' + key + '":\\[([^\\]]*)\\]'));
      if (!km) return '';
      const vm = km[1].match(/"([^"]*)"/);
      return vm ? vm[1] : '';
    };
    out[name] = { origin: get('出身地'), gender: get('性别'), race: get('种族'), bday: get('生日') };
    parsed++;
  }
}
console.log('parsed pages:', parsed);
fs.writeFileSync('临时文件/prts_archive.json', JSON.stringify(out));
console.log('12F:', JSON.stringify(out['12F']));
console.log('Castle-3:', JSON.stringify(out['Castle-3']));
console.log('塞雷娅:', JSON.stringify(out['塞雷娅']));
console.log('重岳:', JSON.stringify(out['重岳']));
