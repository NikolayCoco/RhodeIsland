// Fetch arknights.wiki.gg operator pages -> extract official EN: talent1 name, intro desc, quote
const https = require('https');
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

const HDRS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9,zh-CN;q=0.8',
  'Accept-Encoding': 'gzip, deflate, br',
  'Upgrade-Insecure-Requests': '1',
  'Sec-Fetch-Dest': 'document', 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Site': 'none'
};

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: HDRS }, r => {
      const enc = r.headers['content-encoding'];
      const chunks = [];
      r.on('data', c => chunks.push(c));
      r.on('end', () => {
        let buf = Buffer.concat(chunks);
        try {
          if (enc === 'br') buf = zlib.brotliDecompressSync(buf);
          else if (enc === 'gzip') buf = zlib.gunzipSync(buf);
          else if (enc === 'deflate') buf = zlib.inflateSync(buf);
        } catch (e) { }
        resolve({ status: r.statusCode, text: buf.toString('utf8') });
      });
    });
    req.on('error', reject);
    req.setTimeout(45000, () => req.destroy(new Error('timeout')));
  });
}

async function fetchRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await get(url);
      if (r.status === 200 && r.text.startsWith('{')) return r.text;
      console.log('  retry', i + 1, 'status', r.status, url.slice(-80));
    } catch (e) {
      console.log('  err', e.message);
    }
    await new Promise(r => setTimeout(r, 2000 * (i + 1)));
  }
  return null;
}

// load en map (cn->en from v8)
const lines = fs.readFileSync(path.join('临时文件', '干员总表_v8_实装431.tsv'), 'utf8').split(/\r?\n/);
const hdr = lines[0].split('\t');
const iCn = hdr.indexOf('cn'), iEn = hdr.indexOf('en'), iCode = hdr.indexOf('code');
const rows = lines.slice(1).filter(l => l.trim()).map(l => l.split('\t'));
const ops = rows.map(c => ({ cn: c[iCn].trim(), en: c[iEn].trim(), code: c[iCode].trim() }));

const OUT = path.join('临时文件', 'M3_en');
fs.mkdirSync(OUT, { recursive: true });
const done = new Set(fs.readdirSync(OUT).map(f => f.replace(/\.json$/, '')));

const BATCH = 10;
(async () => {
  let fetched = 0, missAll = [];
  for (let i = 0; i < ops.length; i += BATCH) {
    const batch = ops.slice(i, i + BATCH);
    const key = batch.map(o => o.code).join('_');
    if (done.has(key)) { fetched += batch.length; continue; }
    const titles = batch.map(o => o.en);
    const url = 'https://arknights.wiki.gg/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=' +
      encodeURIComponent(titles.join('|')) + '&format=json&formatversion=2';
    const body = await fetchRetry(url);
    if (!body) { console.log('FAIL batch', batch.map(o => o.cn).join(',')); continue; }
    let j; try { j = JSON.parse(body); } catch (e) { console.log('parse fail', e.message); continue; }
    const out = {};
    for (const p of j.query.pages) {
      if (p.missing || !p.revisions) { out[p.title] = { missing: true }; missAll.push(p.title); continue; }
      const c = p.revisions[0].slots.main.content;
      const gm = s => { const m = c.match(new RegExp('^\\|' + s + ' = ([^\\n]+)', 'm')); return m ? m[1].trim() : null; };
      // Operator info fields (official EN names for class/branch/faction/subfaction/tags etc)
      const info = {};
      for (const k of ['name','class','branch','faction','subfaction','rarity','position','trait','headhunting','recruitment','obtain','desc','quote']) {
        const v = gm(k);
        if (v) info[k] = v;
      }
      const tags = gm('tags');
      // first Talent block
      const tm = c.match(/\{\{Talent\n\|name = ([^\n|]+)/);
      out[p.title] = Object.assign({ page: p.title }, info, {
        tags,
        talent1: tm ? tm[1].trim() : null
      });
    }
    fs.writeFileSync(path.join(OUT, key + '.json'), JSON.stringify(out, null, 1));
    fetched += batch.length;
    console.log('ok', fetched + '/' + ops.length, batch.map(o => o.cn).join(','));
    await new Promise(r => setTimeout(r, 400));
  }
  console.log('DONE en fetch. miss:', missAll.length, missAll.slice(0, 30).join(','));
})();
