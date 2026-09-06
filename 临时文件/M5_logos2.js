// Re-fetch all Logo_* files, filter page rule ^Logo_[^_]*\.png$, classify, download
const fs = require('fs');
const path = require('path');
const https = require('https');
const zlib = require('zlib');

const UA = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*', 'Accept-Language': 'zh-CN,zh;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br', 'Referer': 'https://prts.wiki/', 'Origin': 'https://prts.wiki'
};
function getJson(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: UA }, r => {
      const chunks = [];
      r.on('data', c => chunks.push(c));
      r.on('end', () => {
        let b = Buffer.concat(chunks);
        try {
          if (r.headers['content-encoding'] === 'br') b = zlib.brotliDecompressSync(b);
          else if (r.headers['content-encoding'] === 'gzip') b = zlib.gunzipSync(b);
        } catch (e) { rej(e); return; }
        try { res(JSON.parse(b.toString('utf8'))); } catch (e) { rej(new Error('non-json ' + r.statusCode)); }
      });
    }).on('error', rej);
  });
}
const get = async (u, n = 4) => { for (let i = 0; i < n; i++) { try { return await getJson(u); } catch (e) { await new Promise(r => setTimeout(r, 2500 * (i + 1))); } } throw new Error('fail ' + u.slice(0, 80)); };

const NATIONS = new Set(['东', '乌萨斯', '伊比利亚', '卡西米尔', '叙拉古', '哥伦比亚', '拉特兰', '炎', '玻利瓦尔', '米诺斯', '维多利亚', '莱塔尼亚', '萨尔贡', '萨米', '谢拉格', '阿戈尔', '雷姆必拓']);

(async () => {
  // 1. list all Logo_* images (paginate)
  let items = [], cont = {};
  do {
    let u = 'https://prts.wiki/api.php?action=query&list=allimages&aiprefix=Logo_&ailimit=500&format=json&formatversion=2';
    if (cont.aicontinue) u += '&aicontinue=' + encodeURIComponent(cont.aicontinue);
    const j = await get(u);
    items = items.concat(j.query.allimages);
    cont = j.continue || {};
  } while (cont.aicontinue);
  // 2. filter by page rule ^Logo_[^_]*\.png$ (title after 文件: )
  const rule = /^Logo_[^_]*\.png$/;
  const picked = items.filter(i => rule.test(i.name));
  console.log('all Logo_ images:', items.length, '| page-rule png:', picked.length);

  // 3. classify
  const nat = [], fac = [];
  for (const i of picked) {
    const cn = i.name.replace(/^Logo_/, '').replace(/\.png$/, '');
    const url = i.url;
    const rec = { name: i.name, cn, url };
    if (NATIONS.has(cn)) { rec.group = '国家'; nat.push(rec); }
    else { rec.group = '阵营'; fac.push(rec); }
  }
  const classify = n => NATIONS.has(n.replace(/^Logo_/, '').replace(/\.png$/, '')) ? '国家' : '阵营';

  // 4. download
  const outRoot = '艺术资源_阵营LOGO';
  const dirs = { 国家: path.join(outRoot, '国家'), 阵营: path.join(outRoot, '阵营') };
  fs.mkdirSync(dirs.国家, { recursive: true });
  fs.mkdirSync(dirs.阵营, { recursive: true });

  let ok = 0, fail = 0; const report = [];
  for (const i of picked) {
    const g = classify(i.name);
    const dest = path.join(dirs[g], i.name);
    if (fs.existsSync(dest)) { ok++; report.push({ name: i.name, group: g, size: fs.statSync(dest).size }); continue; }
    try {
      const s = await new Promise((res, rej) => {
        https.get(i.url, { headers: { 'User-Agent': UA['User-Agent'] } }, r => {
          if (r.statusCode !== 200) { r.resume(); rej(new Error('HTTP ' + r.statusCode)); return; }
          const ws = fs.createWriteStream(dest);
          r.pipe(ws);
          ws.on('finish', () => res(fs.statSync(dest).size));
          ws.on('error', rej);
        }).on('error', rej);
      });
      ok++; report.push({ name: i.name, group: g, size: s });
      console.log('[' + g + ']', i.name, s);
    } catch (e) { fail++; console.log('FAIL', i.name, e.message); }
    await new Promise(r => setTimeout(r, 200));
  }
  fs.writeFileSync('艺术资源_阵营LOGO_清单.tsv', ['name\tgroup\tsize'].join('\n') + '\n' + report.map(r => [r.name, r.group, r.size].join('\t')).join('\n'));
  console.log('DONE ok', ok, 'fail', fail);
  console.log('国家:', nat.length, '| 阵营:', fac.length);
})();
