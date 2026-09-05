// M3 clean + audit: merge v8 rows with parsed M3 data, clean wiki markup residue
const fs = require('fs');
const path = require('path');

// ---- load v8 ----
const lines = fs.readFileSync(path.join('临时文件', '干员总表_v8_实装431.tsv'), 'utf8').split(/\r?\n/);
const hdr = lines[0].split('\t');
const idx = {}; hdr.forEach((h, i) => idx[h] = i);
const v8 = {};
for (const l of lines.slice(1).filter(x => x.trim())) {
  const c = l.split('\t');
  v8[c[idx.cn].trim()] = c;
}

// ---- load parsed ----
const parsed = {};
for (const l of fs.readFileSync(path.join('临时文件', 'M3_parsed.tsv'), 'utf8').split(/\r?\n/)) {
  if (!l.trim()) continue;
  const p = l.split('\t');
  if (p[0] === 'MAIN') {
    const o = parsed[p[1]] || (parsed[p[1]] = {});
    o.talent1 = p[2]; o.talent1_cond = p[3]; o.talent1_effect = p[4]; o.archive3_title = p[5]; o.archive3 = p[6];
  } else if (p[0] === 'VOICE') {
    const o = parsed[p[1]] || (parsed[p[1]] = {});
    o.v_assistant = p[2]; o.v_report = p[3]; o.v_leader = p[4];
  }
}

// ---- cleaners ----
const cleanWiki = s => (s || '')
  .replace(/\{\{DrName(?:\|[^{}]*)?\}\}/g, '博士')
  .replace(/\{\{修正\|([^|]*)\|原文=[^|]*\|[^}]*\}\}/g, '$1')
  .replace(/\{\{修正\|([^|]*)\|[^}]*\}\}/g, '$1')
  .replace(/\{\{color\|#[0-9A-Fa-f]{3,8}\|([^}]*)\}\}/g, '$1')
  .replace(/\{\{术语\|[^|]*\|([^}]*)\}\}/g, '$1')
  .replace(/\{\{[^{}]*\|([^{}]*)\}\}/g, '$1')
  .replace(/\{\{[^{}]*\}\}/g, '')
  .replace(/\[\[[^|\]]*\|([^\]]*)\]\]/g, '$1')
  .replace(/\[\[([^\]]*)\]\]/g, '$1')
  .replace(/<br\s*\/?\s*>/gi, '\n')
  .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '')
  .replace(/<ref[^>]*\/>/g, '')
  .replace(/<[^>]+>/g, '')
  .replace(/'''''?/g, '').replace(/'''?/g, '')
  .replace(/\{\{干员名\|[^}]*\}\}/g, '')
  .replace(/\uFFFD/g, '')
  .replace(/[ \t]{2,}/g, ' ')
  .replace(/\n{3,}/g, '\n\n')
  .trim();

const stripRoman = s => (s || '').replace(/\s*·\s*[IVXL]+$/u, '');
const cleanName = s => stripRoman(cleanWiki(s));

// ---- merge & audit ----
const audit = { noV8: [], noTalent: [], talentLike: [], archiveLong: 0, drName: [], br: 0, tpl: [], romanTalent: [], archiveWcMax: 0, talentDupe: {} };
// voice rows may carry damaged titles (e.g. 白铁/语音记录 with U+FFFD) -> fold into matched cn by prefix
const cnList = Object.keys(v8);
const canonical = {};
for (const cn0 of Object.keys(parsed)) {
  const cn = cnList.includes(cn0) ? cn0 : cnList.find(c => cn0.replace(/\uFFFD/g, '').startsWith(c));
  if (!cn) { audit.noV8.push(cn0); continue; }
  if (!canonical[cn]) canonical[cn] = {};
  Object.assign(canonical[cn], parsed[cn0]);
}
const out = [];
for (const cn of Object.keys(canonical)) {
  const o = canonical[cn];
  const row = v8[cn];
  const c = {}; hdr.forEach((h, i) => c[h] = row[i]);
  const t1raw = o.talent1 || '';
  const t1 = cleanName(t1raw);
  if (!t1) audit.noTalent.push(cn);
  if (/[\uFFFD?？]/.test(t1)) audit.talentLike.push(cn + '=' + t1raw);
  if (/·\s*[IVXL]+$/u.test(t1raw)) audit.romanTalent.push(cn + '=' + t1raw);
  if (/[{}[\]]/.test(o.talent1_effect || '')) audit.tpl.push(cn);
  const arc = cleanWiki(o.archive3);
  const wc = arc.length;
  if (wc > audit.archiveWcMax) audit.archiveWcMax = wc;
  audit.talentDupe[t1] = (audit.talentDupe[t1] || 0) + 1;
  const lines3 = [cn, c.code, c.star, c.ability, c.prof, c.branch, c.belong, c.surname, t1, o.v_leader || '', arc].join('\t');
  out.push(lines3);
}
fs.writeFileSync(path.join('临时文件', 'M3_merged.tsv'), ['cn\tcode\tstar\tability\tprof\tbranch\tbelong\tsurname\ttalent1\tv_leader\tarchive3'].join('\n') + '\n' + out.join('\n'), 'utf8');
console.log('merged rows', out.length, 'noV8', audit.noV8.length, audit.noV8.join(','));
console.log('noTalent', audit.noTalent.length, audit.noTalent.join(','));
console.log('talentLike(？/FFFD)', audit.talentLike.length, audit.talentLike.slice(0, 30).join(' | '));
console.log('romanTalent(·I 等)', audit.romanTalent.length, audit.romanTalent.slice(0, 40).join(' | '));
console.log('tpl residue in effect', audit.tpl.length, audit.tpl.slice(0, 20).join(','));
console.log('archive max len', audit.archiveWcMax);
const dups = Object.entries(audit.talentDupe).filter(([k, v]) => v > 1 && k).sort((a, b) => b[1] - a[1]);
console.log('talent dupes:', dups.length);
console.log(dups.slice(0, 40).map(([k, v]) => k + '×' + v).join(' | '));

// save cleaned per-op JSON for later gen use
const cleanOut = {};
for (const cn of Object.keys(canonical)) {
  if (!v8[cn]) continue;
  const row = v8[cn]; const c = {}; hdr.forEach((h, i) => c[h] = row[i]);
  const o = canonical[cn];
  cleanOut[cn] = {
    code: c.code, star: c.star, talent1: cleanName(o.talent1 || ''),
    talent1_raw: o.talent1 || '', archive3: cleanWiki(o.archive3),
    v_assistant: cleanWiki(o.v_assistant), v_report: cleanWiki(o.v_report), v_leader: cleanWiki(o.v_leader)
  };
}
fs.writeFileSync(path.join('临时文件', 'M3_clean.json'), JSON.stringify(cleanOut, null, 1), 'utf8');
console.log('saved M3_clean.json', Object.keys(cleanOut).length);
