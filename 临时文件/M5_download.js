// Batch download 431 operator arts from media.prts.wiki
// Output: <outputRoot>/<belong>/<code>_01.png
const fs = require('fs');
const path = require('path');
const https = require('https');
const OUTROOT = process.argv[2] || '艺术资源_干员立绘';

const manifest = JSON.parse(fs.readFileSync('临时文件/M5_dl_manifest.json', 'utf8'));

function dl(url, dest) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36' } }, res => {
      if (res.statusCode !== 200) { res.resume(); reject(new Error('HTTP ' + res.statusCode)); return; }
      const ws = fs.createWriteStream(dest);
      res.pipe(ws);
      ws.on('finish', () => resolve(fs.statSync(dest).size));
      ws.on('error', reject);
    });
    req.on('error', reject);
    req.setTimeout(60000, () => req.destroy(new Error('timeout')));
  });
}

(async () => {
  fs.mkdirSync(OUTROOT, { recursive: true });
  let ok = 0, fail = 0, skip = 0;
  const fails = [];
  for (let i = 0; i < manifest.length; i++) {
    const o = manifest[i];
    const dir = path.join(OUTROOT, o.belong);
    const dest = path.join(dir, o.fn);
    fs.mkdirSync(dir, { recursive: true });
    if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) { skip++; continue; }
    let got = 0;
    for (let t = 0; t < 4; t++) {
      try {
        got = await dl(o.url, dest);
        break;
      } catch (e) {
        await new Promise(r => setTimeout(r, 2000 * (t + 1)));
      }
    }
    if (got > 10000) { ok++; }
    else { fail++; fails.push(o.cn + ' ' + o.code); }
    if ((i + 1) % 25 === 0) console.log('progress', (i + 1) + '/' + manifest.length, 'ok', ok, 'fail', fail, 'skip', skip);
    await new Promise(r => setTimeout(r, 150));
  }
  console.log('DONE ok', ok, 'fail', fail, 'skip', skip);
  if (fails.length) console.log('fails:', fails.join(', '));
})();
