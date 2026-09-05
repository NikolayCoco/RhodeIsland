const https = require('https'); const zlib = require('zlib');
const HDRS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
  'Accept': 'application/json', 'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br', 'Upgrade-Insecure-Requests': '1',
  'Sec-Fetch-Dest': 'document', 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Site': 'none'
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
  const fixes = [
    ['ShiraYuki', 'Shirayuki'],
    ['Thermal-EX', 'THRM-EX'],
    ['GALLUS²', 'Gallus²'],
    ["Kal'tsit·Esperanta", "Kal'tsit"],
    ['"Justice Knight"', 'Justice Knight'],
    ['Вий', 'Viy']
  ];
  const fs = require('fs');
  const outAll = JSON.parse(fs.readFileSync('临时文件/M3_en_all.json', 'utf8'));
  for (const [oldN, newN] of fixes) {
    const u = 'https://arknights.wiki.gg/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=' + encodeURIComponent(newN) + '&format=json&formatversion=2';
    const r = await get(u);
    let j; try { j = JSON.parse(r.text); } catch (e) { console.log('PARSE FAIL', oldN); continue; }
    for (const p of j.query.pages) {
      if (p.missing || !p.revisions) { console.log('still MISS', newN); continue; }
      const c = p.revisions[0].slots.main.content;
      const gm = s => { const m = c.match(new RegExp('^\\|' + s + ' = ([^\\n]+)', 'm')); return m ? m[1].trim() : null; };
      const tm = c.match(/\{\{Talent\n\|name = ([^\n|]+)/);
      const rec = {
        page: p.title, op_name: gm('name'), class: gm('class'), branch: gm('branch'),
        faction: gm('faction'), subfaction: gm('subfaction'), rarity: gm('rarity'),
        position: gm('position'), tags: gm('tags'), trait: gm('trait'),
        desc: gm('desc'), quote: gm('quote'), talent1: tm ? tm[1].trim() : null
      };
      outAll[oldN] = rec;
      console.log('==', oldN, '->', p.title, '| talent1:', rec.talent1, '| faction:', rec.faction);
    }
    await new Promise(r => setTimeout(r, 300));
  }
  fs.writeFileSync('临时文件/M3_en_all.json', JSON.stringify(outAll, null, 1));
  console.log('total now', Object.keys(outAll).length);
})();
