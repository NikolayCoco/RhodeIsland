// M3 fetch: operator main pages (talent1 + archive) and voice subpages (assistant/report/leader)
// Usage: node M3_fetch.js <mode>  mode=main|voice|both
const https = require('https');
const fs = require('fs');
const path = require('path');

const UA = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'zh-CN,zh;q=0.9',
  'Referer': 'https://prts.wiki/'
};

const MODE = process.argv[2] || 'both';
const OUT = path.join('临时文件', 'M3_raw');
fs.mkdirSync(OUT, { recursive: true });

// load op list
const lines = fs.readFileSync(path.join('临时文件', '干员总表_v8_实装431.tsv'), 'utf8').split(/\r?\n/);
const hdr = lines[0].split('\t');
const idx = {}; hdr.forEach((h, i) => idx[h] = i);
const ops = lines.slice(1).filter(l => l.trim()).map(l => {
  const c = l.split('\t');
  return { cn: c[idx.cn].trim(), code: c[idx.code].trim() };
});

function apiGet(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: UA }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    });
    req.on('error', reject);
    req.setTimeout(30000, () => req.destroy(new Error('timeout')));
  });
}

function apiUrl(titles) {
  return 'https://prts.wiki/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=' +
    encodeURIComponent(titles.join('|')) + '&format=json&formatversion=2';
}

async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await apiGet(url);
      if (r.status === 200 && r.body.startsWith('{')) return r.body;
      console.log('  retry', i + 1, 'status', r.status, url.slice(0, 100));
    } catch (e) {
      console.log('  err', e.message, 'retry', i + 1);
    }
    await new Promise(r => setTimeout(r, 1500 * (i + 1)));
  }
  return null;
}

const BATCH = 6;
async function run(mode) {
  const total = ops.length;
  const outFile = n => path.join(OUT, `${mode}_${String(n).padStart(3, '0')}.json`);
  const existing = new Set();
  for (const f of fs.readdirSync(OUT)) if (f.startsWith(mode + '_')) existing.add(f);
  let done = 0;
  for (let i = 0; i < total; i += BATCH) {
    const bn = i / BATCH;
    if (existing.has(`${mode}_${String(bn).padStart(3, '0')}.json`)) { done += BATCH; continue; }
    const batch = ops.slice(i, i + BATCH);
    const titles = mode === 'voice' ? batch.map(o => o.cn + '/语音记录') : batch.map(o => o.cn);
    const body = await fetchWithRetry(apiUrl(titles));
    if (body) {
      fs.writeFileSync(outFile(bn), body);
      console.log(mode, 'batch', bn, 'ok', batch.map(o => o.cn).join(','));
    } else {
      console.log(mode, 'batch', bn, 'FAILED', batch.map(o => o.cn).join(','));
    }
    done += batch.length;
    console.log('  progress', done + '/' + total);
    await new Promise(r => setTimeout(r, 250));
  }
  console.log('DONE', mode);
}

(async () => {
  if (MODE === 'main' || MODE === 'both') await run('main');
  if (MODE === 'voice' || MODE === 'both') await run('voice');
})();
