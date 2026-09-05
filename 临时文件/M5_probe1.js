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
async function retry(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try { return await api(url); } catch (e) { await new Promise(r => setTimeout(r, 3000 * (i + 1))); }
  }
  return null;
}
(async () => {
  const probe = JSON.parse(fs.readFileSync('临时文件/M5_art_probe.json', 'utf8'));
  const missing = probe.missing2;
  const out = probe.out;
  const B = 15;
  for (let i = 0; i < missing.length; i += B) {
    const batch = missing.slice(i, i + B);
    const titles = batch.map(cn => '文件:立绘 ' + cn + ' 1.png');
    const url = 'https://prts.wiki/api.php?action=query&prop=imageinfo&iiprop=url|size|mime&titles=' + encodeURIComponent(titles.join('|')) + '&format=json&formatversion=2';
    const j = await retry(url);
    if (!j) { console.log('fail batch', i); continue; }
    for (const p of j.query.pages) {
      const m = p.title.match(/^文件:立绘 (.+) 1\.png$/);
      if (!m) continue;
      const cn = m[1];
      if (p.missing || !p.imageinfo) { out[cn] = { have: false }; console.log('1.png missing:', cn); }
      else {
        const ii = p.imageinfo[0];
        out[cn] = { have: true, url: ii.url, w: ii.width, h: ii.height, size: ii.size, fallback1: true };
      }
    }
    console.log('probed 1.png', Math.min(i + B, missing.length) + '/' + missing.length);
    await new Promise(r => setTimeout(r, 2000));
  }
  probe.out = out;
  fs.writeFileSync('临时文件/M5_art_probe.json', JSON.stringify(probe, null, 1));
  const stillMissing = Object.entries(out).filter(([k, v]) => !v.have).map(([k]) => k);
  console.log('final missing:', stillMissing.length, stillMissing.join(','));
})();
