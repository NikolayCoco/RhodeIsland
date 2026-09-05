const https = require('https');
const fs = require('fs');
const path = require('path');
const ua = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
  'Accept-Encoding': 'gzip, deflate, br',
  'Referer': 'https://prts.wiki/',
  'Origin': 'https://prts.wiki',
  'Upgrade-Insecure-Requests': '1',
  'Sec-Fetch-Dest': 'empty', 'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Site': 'same-origin'
};

// operator cn names from v8
const lines = fs.readFileSync(path.join('临时文件', '干员总表_v8_实装431.tsv'), 'utf8').split(/\r?\n/);
const hdr = lines[0].split('\t');
const iCn = hdr.indexOf('cn'), iCode = hdr.indexOf('code'), iBelong = hdr.indexOf('belong');
const ops = lines.slice(1).filter(l => l.trim()).map(l => {
  const c = l.split('\t');
  return { cn: c[iCn].trim(), code: c[iCode].trim(), belong: c[iBelong].trim() };
});

const zlib = require('zlib');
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
          else if (enc === 'deflate') b = zlib.inflateSync(b);
        } catch (e) { rej(new Error('decompress fail')); return; }
        try { res(JSON.parse(b.toString('utf8'))); }
        catch (e) { rej(new Error('non-json status ' + r.statusCode)); }
      });
    });
    req.on('error', rej);
  });
}
async function apiRetry(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try { return await api(url); }
    catch (e) { console.log('retry', i + 1, e.message); await new Promise(r => setTimeout(r, 3000 * (i + 1))); }
  }
  throw new Error('api failed ' + url.slice(0, 90));
}
const B = 20;
(async () => {
  const out = {};
  const missing2 = [];
  for (let i = 0; i < ops.length; i += B) {
    const batch = ops.slice(i, i + B);
    const titles = batch.map(o => '文件:立绘 ' + o.cn + ' 2.png');
    const url = 'https://prts.wiki/api.php?action=query&prop=imageinfo&iiprop=url|size|mime&titles=' + encodeURIComponent(titles.join('|')) + '&format=json&formatversion=2';
    const j = await apiRetry(url);
    for (const p of j.query.pages) {
      const m = p.title.match(/^文件:立绘 (.+) 2\.png$/);
      if (!m) continue;
      const cn = m[1];
      if (p.missing || !p.imageinfo) { missing2.push(cn); out[cn] = { have: false }; }
      else {
        const i = p.imageinfo[0];
        out[cn] = { have: true, url: i.url, w: i.width, h: i.height, size: i.size };
        if (i.width < 1000) console.log('小图?', cn, i.width + 'x' + i.height);
      }
    }
    console.log('probed', Math.min(i + B, ops.length) + '/' + ops.length);
    await new Promise(r => setTimeout(r, 2500));
  }
  fs.writeFileSync(path.join('临时文件', 'M5_art_probe.json'), JSON.stringify({ ops, out, missing2 }, null, 1));
  console.log('missing 精二:', missing2.length);
  console.log(missing2.join(', '));
})();
