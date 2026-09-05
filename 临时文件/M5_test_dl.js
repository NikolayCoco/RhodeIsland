// quick test download 3
const fs = require('fs');
const path = require('path');
const https = require('https');
const manifest = JSON.parse(fs.readFileSync('临时文件/M5_dl_manifest.json', 'utf8'));
const picks = [manifest.find(o => o.code === 'amiya'), manifest.find(o => o.cn === '陈'), manifest.find(o => o.code === '12fce' || o.cn === '12F'), manifest.find(o => o.cn === 'Castle-3')].filter(Boolean);
const OUT = '艺术资源_干员立绘_test';
function dl(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0 Safari/537.36' } }, res => {
      if (res.statusCode !== 200) { res.resume(); reject(new Error('HTTP ' + res.statusCode)); return; }
      const ws = fs.createWriteStream(dest);
      res.pipe(ws);
      ws.on('finish', () => resolve(fs.statSync(dest).size));
    }).on('error', reject);
  });
}
(async () => {
  for (const o of picks) {
    const dest = path.join(OUT, o.belong, o.fn);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    try {
      const s = await dl(o.url, dest);
      const b = fs.readFileSync(dest);
      console.log(o.code, o.cn, 'tier', o.tier, 'size', s, 'pngsig', b[0] === 0x89 ? 'OK' : 'BAD', b.slice(0, 8));
    } catch (e) { console.log('FAIL', o.code, e.message); }
  }
})();
