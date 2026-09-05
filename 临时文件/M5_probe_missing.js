const https = require('https');
const zlib = require('zlib');
const fs = require('fs');
const ua = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*', 'Accept-Language': 'zh-CN,zh;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br', 'Referer': 'https://prts.wiki/', 'Origin': 'https://prts.wiki',
  'Upgrade-Insecure-Requests': '1', 'Sec-Fetch-Dest': 'empty', 'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Site': 'same-origin'
};
function api(url) {
  return new Promise((res, rej) => {
    const req = https.get(url, { headers: ua }, r => {
      const enc = r.headers['content-encoding'];
      const chunks = [];
      r.on('data', c => chunks.push(c));
      r.on('end', () => {
        let b = Buffer.concat(chunks);
        try {
          if (enc === 'br') b = zlib.brotliDecompressSync(b);
          else if (enc === 'gzip') b = zlib.gunzipSync(b);
        } catch (e) { rej(e); return; }
        try { res(JSON.parse(b.toString('utf8'))); } catch (e) { rej(new Error('non-json ' + r.statusCode)); }
      });
    });
    req.on('error', rej);
  });
}
async function retry(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { return await api(url); } catch (e) { await new Promise(r => setTimeout(r, 2500 * (i + 1))); }
  }
  return null;
}
(async () => {
  const missing = JSON.parse(fs.readFileSync('临时文件/M5_art_probe.json', 'utf8')).missing2;
  const found = {};
  for (const cn of missing) {
    // list files in that operator's image set: search "立绘 <cn>"
    const url = 'https://prts.wiki/api.php?action=query&list=search&srsearch=' + encodeURIComponent('立绘 ' + cn) + '&srnamespace=6&srlimit=20&format=json&formatversion=2';
    const j = await retry(url);
    if (j && j.query.search) {
      const titles = j.query.search.map(s => s.title.replace(/^文件:/, ''));
      found[cn] = titles;
      console.log(cn, '=>', titles.join(' | '));
    } else console.log(cn, '=> (no result)');
    await new Promise(r => setTimeout(r, 1200));
  }
  fs.writeFileSync('临时文件/M5_missing_files.json', JSON.stringify(found, null, 1));
})();
