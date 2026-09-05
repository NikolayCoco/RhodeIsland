const https = require('https'); const zlib = require('zlib');
const HDRS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
  'Accept': 'application/json', 'Accept-Encoding': 'gzip, deflate, br'
};
function get(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: HDRS }, r => {
      const enc = r.headers['content-encoding'];
      const ch = []; r.on('data', c => ch.push(c));
      r.on('end', () => {
        let b = Buffer.concat(ch);
        try { if (enc === 'br') b = zlib.brotliDecompressSync(b); else if (enc === 'gzip') b = zlib.gunzipSync(b); } catch (e) { }
        res(JSON.parse(b.toString('utf8')));
      });
    }).on('error', rej);
  });
}
(async () => {
  const terms = ['Botany', 'Snegurochka', 'Gummy', 'Pozemka', 'Leto', 'Zima', 'Ukusik', 'Rosa', 'Vetochki', 'Istina', 'Fang', 'Reed The Flame Shadow', 'Mr. Nothing', 'Kaltsit', 'Reed'];
  for (const t of terms) {
    const u = 'https://arknights.wiki.gg/api.php?action=query&list=search&srsearch=' + encodeURIComponent('intitle:' + t) + '&srlimit=6&format=json&formatversion=2';
    try {
      const j = await get(u);
      const hits = (j.query.search || []).map(s => s.title).filter(x => !x.includes('/'));
      console.log(t, '=>', hits.join(' | '));
    } catch (e) { console.log(t, 'ERR', e.message); }
    await new Promise(r => setTimeout(r, 250));
  }
})();
