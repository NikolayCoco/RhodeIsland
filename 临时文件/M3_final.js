// Merge wiki.gg EN (talent1/desc/faction) + PRTS voice EN into per-op final record
const fs = require('fs');
const path = require('path');

const clean = JSON.parse(fs.readFileSync(path.join('临时文件', 'M3_clean.json'), 'utf8'));
const enAll = JSON.parse(fs.readFileSync(path.join('临时文件', 'M3_en_all.json'), 'utf8'));

// v8 en column (per code/cn) - used to find the en page key
const v8lines = fs.readFileSync(path.join('临时文件', '干员总表_v8_实装431.tsv'), 'utf8').split(/\r?\n/);
const hdr = v8lines[0].split('\t');
const I = {}; hdr.forEach((h, i) => I[h] = i);
const enByCode = {}, enByCn = {};
for (const l of v8lines.slice(1).filter(x => x.trim())) {
  const c = l.split('\t');
  enByCode[c[I.code].trim()] = c[I.en].trim();
  enByCn[c[I.cn].trim()] = c[I.en].trim();
}

// parse EN voice from PRTS parsed TSV (columns: VOICE cn assistant report leader a_en r_en l_en)
const voice = {};
for (const l of fs.readFileSync(path.join('临时文件', 'M3_parsed.tsv'), 'utf8').split(/\r?\n/)) {
  if (!l.startsWith('VOICE\t')) continue;
  const p = l.split('\t');
  voice[p[1]] = { a: p[2], r: p[3], ld: p[4], a_en: p[5], r_en: p[6], ld_en: p[7] };
}

// voice keys may carry damaged cn (白铁/语音记录 with FFFD): fold by prefix
const cnKeys = Object.keys(clean);
const voiceKeys = Object.keys(voice);
function normVoiceKey(cn) {
  if (voice[cn]) return cn;                       // exact clean cn
  const kk = voiceKeys.find(v => v.replace(/\uFFFD/g, '').startsWith(cn)); // damaged key starts with clean cn
  return kk || null;
}

const out = {};
let noEnTalent = [], noEnVoice = [], noVoice = [], noArchive = [];
for (const cn of cnKeys) {
  const o = clean[cn];
  const enKey = enByCn[cn];
  const en = enAll[enKey];
  const vKey = normVoiceKey(cn);
  const v = vKey ? voice[vKey] : null;
  const rec = {
    code: o.code, star: o.star, cn,
    talent1: o.talent1, v_leader: o.v_leader, archive3: o.archive3,
    v_assistant: o.v_assistant, v_report: o.v_report,
    en_name: enKey,
    talent1_en: en && en.talent1 ? en.talent1 : null,
    desc_en: en && en.desc ? en.desc : null,
    quote_en: en && en.quote ? en.quote : null,
    faction_en: en && en.faction ? en.faction : null,
    v_leader_en: v && v.ld_en ? v.ld_en : null,
    v_assistant_en: v && v.a_en ? v.a_en : null,
    v_report_en: v && v.r_en ? v.r_en : null
  };
  if (!rec.talent1_en) noEnTalent.push(cn);
  if (!v || !v.ld_en) noEnVoice.push(cn);
  if (!o.v_leader || !o.v_assistant || !o.v_report) noVoice.push(cn);
  if (!o.archive3) noArchive.push(cn);
  out[cn] = rec;
}
fs.writeFileSync(path.join('临时文件', 'M3_final.json'), JSON.stringify(out, null, 1));
console.log('final ops', Object.keys(out).length);
console.log('no EN talent:', noEnTalent.length, noEnTalent.join(','));
console.log('no EN leader/assistant voice:', noEnVoice.length, noEnVoice.join(','));
console.log('no zh voice at all:', noVoice.length, noVoice.join(','));
console.log('no archive3:', noArchive.length, noArchive.join(','));
