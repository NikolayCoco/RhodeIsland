const https = require('https'); const zlib = require('zlib');
const fs = require('fs');
const HDRS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
  'Accept': 'application/json', 'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br', 'Upgrade-Insecure-Requests': '1'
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
    ['伯塔尼', 'Botany'], ['冬时', 'Snegurochka'], ['古米', 'Gummy'], ['鸿雪', 'Pozëmka'],
    ['烈夏', 'Leto'], ['凛冬', 'Zima'], ['乌啾', 'Ukusik'], ['早露', 'Rosa'],
    ['折桠', 'Vetochki'], ['真理', 'Istina'], ['历阵锐枪芬', 'Fang the Fire-Sharpened'],
    ['焰影苇草', 'Reed the Flame Shadow'], ['乌有', 'Mr. Nothing']
  ];
  const outAll = JSON.parse(fs.readFileSync('临时文件/M3_en_all.json', 'utf8'));
  const v8lines = fs.readFileSync('临时文件/干员总表_v8_实装431.tsv', 'utf8').split(/\r?\n/);
  const hdr = v8lines[0].split('\t');
  const iCn = hdr.indexOf('cn'), iEn = hdr.indexOf('en');
  for (const [cn0, page] of fixes) {
    const u = 'https://arknights.wiki.gg/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=' + encodeURIComponent(page) + '&format=json&formatversion=2';
    const r = await get(u);
    let j; try { j = JSON.parse(r.text); } catch (e) { console.log('PARSE FAIL', page); continue; }
    for (const p of j.query.pages) {
      if (p.missing || !p.revisions) { console.log('MISS', page); continue; }
      const c = p.revisions[0].slots.main.content;
      const gm = s => { const m = c.match(new RegExp('^\\|' + s + ' = ([^\\n]+)', 'm')); return m ? m[1].trim() : null; };
      const tm = c.match(/\{\{Talent\n\|name = ([^\n|]+)/);
      const rec = {
        page: p.title, op_name: gm('name'), class: gm('class'), branch: gm('branch'),
        faction: gm('faction'), subfaction: gm('subfaction'), rarity: gm('rarity'),
        position: gm('position'), tags: gm('tags'), trait: gm('trait'),
        desc: gm('desc'), quote: gm('quote'), talent1: tm ? tm[1].trim() : null
      };
      // store under v8 en key too
      const v8en = v8lines.filter(l => l.split('\t')[iCn] === cn0).map(l => l.split('\t')[iEn])[0];
      outAll[page] = rec;
      if (v8en) outAll[v8en] = rec;
      console.log('OK', cn0, '| en key:', v8en, '->', p.title, '| talent1:', rec.talent1, '| op_name:', rec.op_name, '| faction:', rec.faction);
    }
    await new Promise(r => setTimeout(r, 300));
  }
  fs.writeFileSync('临时文件/M3_en_all.json', JSON.stringify(outAll, null, 1));
  console.log('total', Object.keys(outAll).length);
})();
