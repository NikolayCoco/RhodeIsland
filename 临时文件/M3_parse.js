// M3 parse: extract from raw JSON batches -> combined TSV/data
// main: talent1 (第一天赋名) + archive3 (客观履历)
// voice: 任命助理(标题1) + 干员报到(标题11) + 任命队长(标题18) 中文台词
const fs = require('fs');
const path = require('path');

const RAW = path.join('临时文件', 'M3_raw');

function walk() {
  const out = [];
  for (const f of fs.readdirSync(RAW)) {
    const m = f.match(/^(main|voice)_(\d+)\.json$/);
    if (!m) continue;
    const j = JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8'));
    for (const p of j.query.pages) {
      if (p.missing || !p.revisions || !p.revisions[0].slots.main.content) {
        out.push({ kind: m[1], title: p.title, missing: true });
        continue;
      }
      out.push({ kind: m[1], title: p.title, content: p.revisions[0].slots.main.content });
    }
  }
  return out;
}

// ---------- main page parse ----------
function parseMain(content) {
  const r = { talent1: null, talent1_effect: null, archive3: null };
  // talent block: 天赋列表3 with |天赋1=... (fallback: 新模板 天赋列表 with |第一天赋1=)
  const tb = content.indexOf('{{天赋列表3');
  if (tb >= 0) {
    const seg = content.slice(tb, tb + 20000);
    const m1 = seg.match(/^\|天赋1=([^\n|]+)/m);
    if (m1) {
      r.talent1 = m1[1].trim();
      const m1e = seg.match(/^\|天赋1效果=([^\n]*)/m);
      if (m1e) r.talent1_effect = m1e[1].trim();
      // 天赋1条件 may hold "精英2"/"初始"
      const m1c = seg.match(/^\|天赋1条件=([^\n|]+)/m);
      if (m1c) r.talent1_cond = m1c[1].trim();
    }
  } else {
    const tb2 = content.indexOf('{{天赋列表');
    if (tb2 >= 0) {
      const seg = content.slice(tb2, tb2 + 20000);
      const m1 = seg.match(/^\|第一天赋1=([^\n|]+)/m);
      if (m1) {
        r.talent1 = m1[1].trim().replace(/·[IVX]+$/u, '');
        const m1e = seg.match(/^\|第一天赋1效果=([^\n]*)/m);
        if (m1e) r.talent1_effect = m1e[1].trim();
        const m1c = seg.match(/^\|第一天赋1条件=([^\n|]+)/m);
        if (m1c) r.talent1_cond = m1c[1].trim();
      }
    }
  }
  // archive: |档案3=<任意标题> ... |档案3文本=... (PRTS 个别页面参数名被损坏如 档\uFFFD\uFFFD3文本，宽松匹配 档..3文本)
  const a3t = content.match(/^\|档案3=([^\n|]+)/m);
  if (a3t) r.archive3_title = a3t[1].trim();
  const a3 = content.match(/^\|档[^\n]{0,2}3文本=([\s\S]*?)(?=\n\|档案4=|\n\}\}|\n== |\Z)/m);
  if (a3) {
    r.archive3 = a3[1].replace(/\n{3,}/g, '\n\n').trim();
  }
  return r;
}

// ---------- voice parse ----------
// balanced extraction: find {{VoiceData/word|中...| then scan braces to balanced close
function extractWord(block, langPrefix) {
  const start = block.indexOf('{{VoiceData/word|' + langPrefix);
  if (start < 0) return null;
  const afterLabel = block.indexOf('|', start + ('{{VoiceData/word|' + langPrefix).length);
  if (afterLabel < 0) return null;
  let depth = 1, i = afterLabel + 1; // the outer {{VoiceData/word already open
  for (; i < block.length; i++) {
    if (block.startsWith('{{', i)) { depth++; i += 1; }
    else if (block.startsWith('}}', i)) { depth--; i += 1; if (depth <= 0) break; }
  }
  return block.slice(afterLabel + 1, depth <= 0 ? i - 1 : block.length).trim();
}

function parseVoice(content) {
  // VoiceTable params per index: 标题N / 台词N ({{VoiceData/word|中文|...}})
  const r = { assistant: null, report: null, leader: null }; // 任命助理 / 干员报到 / 任命队长
  const rEn = { assistant_en: null, report_en: null, leader_en: null };
  const labels = { 1: 'assistant', 11: 'report', 18: 'leader' };
  for (const [n, key] of Object.entries(labels)) {
    const t = content.match(new RegExp('\\|标题' + n + '=([^\\n|]+)'));
    const s = content.match(new RegExp('\\|台词' + n + '='));
    if (s) {
      // capture from |台词N= to next newline-pipe
      const seg = content.slice(s.index);
      const end = seg.search(/\n\|/);
      const block = seg.slice(0, end < 0 ? seg.length : end);
      const zh = extractWord(block, '中'); // Chinese first, label may be damaged (含U+FFFD)
      if (zh) r[key] = zh;
      // English official line (label 英文)
      const en = extractWord(block, '英文');
      if (en) rEn[key + '_en'] = en;
    }
    if (t) r[key + '_label'] = t[1].trim();
  }
  return Object.assign(r, rEn);
}

const pages = walk();
const mains = pages.filter(p => p.kind === 'main' && !p.missing);
const voices = pages.filter(p => p.kind === 'voice' && !p.missing);
console.log('main pages', mains.length, 'missing', pages.filter(p => p.kind === 'main' && p.missing).map(p => p.title));
console.log('voice pages', voices.length, 'missing', pages.filter(p => p.kind === 'voice' && p.missing).map(p => p.title));

const lines = [];
for (const p of mains) {
  const r = parseMain(p.content);
  lines.push(['MAIN', p.title, r.talent1 || '', r.talent1_cond || '', (r.talent1_effect || '').replace(/\n/g, '␤'), r.archive3_title || '', (r.archive3 || '').replace(/\n/g, '␤')].join('\t'));
}
for (const p of voices) {
  const r = parseVoice(p.content);
  const zh = v => (v || '').replace(/\n/g, ' ');
  const en = v => (v || '').replace(/\n/g, ' ');
  lines.push(['VOICE', p.title.replace(/\/语音记录$/, ''), zh(r.assistant), zh(r.report), zh(r.leader), en(r.assistant_en), en(r.report_en), en(r.leader_en)].join('\t'));
}
fs.writeFileSync(path.join('临时文件', 'M3_parsed.tsv'), lines.join('\n'), 'utf8');
console.log('written 临时文件/M3_parsed.tsv lines', lines.length);

// summary counts
const noTalent = mains.filter(p => !parseMain(p.content).talent1).map(p => p.title);
const noArchive = mains.filter(p => !parseMain(p.content).archive3).map(p => p.title);
const vNoLeader = voices.filter(p => !parseVoice(p.content).leader).map(p => p.title.replace(/\/语音记录$/, ''));
const vNoAssist = voices.filter(p => !parseVoice(p.content).assistant).map(p => p.title.replace(/\/语音记录$/, ''));
const vNoReport = voices.filter(p => !parseVoice(p.content).report).map(p => p.title.replace(/\/语音记录$/, ''));
console.log('no talent1:', noTalent.length, noTalent.join(','));
console.log('no archive3:', noArchive.length, noArchive.join(','));
console.log('no leader voice:', vNoLeader.length, vNoLeader.join(','));
console.log('no assistant voice:', vNoAssist.length, vNoAssist.join(','));
console.log('no report voice:', vNoReport.length, vNoReport.join(','));
