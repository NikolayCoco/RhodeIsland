const https = require('https'); const zlib = require('zlib');
const fs = require('fs');
const HDRS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
  'Accept': 'application/json', 'Accept-Encoding': 'gzip, deflate, br', 'Upgrade-Insecure-Requests': '1'
};
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: HDRS }, r => {
      const enc = r.headers['content-encoding'];
      const ch = []; r.on('data', c => ch.push(c));
      r.on('end', () => {
        let b = Buffer.concat(ch);
        try { if (enc === 'br') b = zlib.brotliDecompressSync(b); else if (enc === 'gzip') b = zlib.gunzipSync(b); } catch (e) { }
        res({ status: r.statusCode, text: b.toString('utf8') });
      });
    }).on('error', rej);
  });
}
(async () => {
  const j = JSON.parse(fs.readFileSync('临时文件/M3_en_all.json', 'utf8'));
  console.log('Ботани rec:', JSON.stringify(j['Ботани'], null, 1));
  // fetch page directly
  const u = 'https://arknights.wiki.gg/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=' + encodeURIComponent('Ботани') + '&format=json&formatversion=2';
  const r = await get(u);
  let p2; try { p2 = JSON.parse(r.text); } catch (e) { console.log('parse fail'); return; }
  for (const p of p2.query.pages) {
    if (p.missing || !p.revisions) { console.log('page Ботани missing now'); continue; }
    const c = p.revisions[0].slots.main.content;
    console.log('content head:', JSON.stringify(c.slice(0, 400)));
    const m = c.match(/#重定向 ?\[\[([^\]]+)\]\]/);
    if (m) console.log('REDIRECT to:', m[1]);
    const gm = s => { const mm = c.match(new RegExp('^\\|' + s + ' = ([^\\n]+)', 'm')); return mm ? mm[1].trim() : null; };
    console.log('name:', gm('name'), 'class:', gm('class'), 'cnname:', gm('cnname'));
  }
})();
