const fs = require('fs'), path = require('path');
const dir = 'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-CVJpv0/session-ebfc5a9d7471';
for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('-web_fetch.txt')) continue;
  const raw = fs.readFileSync(path.join(dir, f), 'utf8');
  const brace = raw.indexOf('{');
  const body = raw.slice(brace);
  const titles = [...body.matchAll(/"title":"([^"]+)"/g)].map(m => m[1]);
  const pageids = [...body.matchAll(/"pageid":(\d+)/g)].length;
  console.log(f, 'bytes=' + raw.length, 'chars=' + body.length, 'pageid#=' + pageids, 'titles#' + titles.length, titles.slice(0, 40).join('|').slice(0, 180));
}
