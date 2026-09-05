// 宽容解析 spills：每个页面块独立提取前部字段，容忍文件尾部截断
const fs = require('fs');
const path = require('path');

const SPILLS = 'C:/Users/MicHB/AppData/Local/Temp/dsh-spill-CVJpv0/session-ebfc5a9d7471';
const OUT = path.join(__dirname, 'fetched_pages.json');

function extractCharInfo(content) {
  // content 为 JSON.parse 后的 wikitext 文本（已还原换行）
  const r = { country: '', org: '', team: '', rarity: '', profession: '', branch: '', en: '', charId: '' };
  const m = content.match(/\{\{CharinfoV2\n([\s\S]*?)\n\}\}/);
  if (!m) return r;
  const b = m[1];
  const f = (k) => { const x = b.match(new RegExp('^\\|' + k + '=(.*)$', 'm')); return x ? x[1].trim() : ''; };
  r.country = f('所属国家'); r.org = f('所属组织'); r.team = f('所属团队');
  r.rarity = f('稀有度'); r.profession = f('职业'); r.branch = f('分支');
  r.en = f('干员外文名'); r.charId = f('干员id');
  return r;
}

function extractFaction(content) {
  const r = { faction: '', hiddenFaction: '' };
  const m = content.match(/\{\{属性\n([\s\S]*?)\n\}\}/);
  if (!m) return r;
  const b = m[1];
  const f = (k) => { const x = b.match(new RegExp('^\\|' + k + '=(.*)$', 'm')); return x ? x[1].trim() : ''; };
  r.faction = f('所属势力'); r.hiddenFaction = f('隐藏势力');
  return r;
}

function extractArchive(content) {
  const r = { gender: '', origin: '', race: '', birthday: '' };
  const m = content.match(/\{\{人员档案set\n([\s\S]*?)\n\}\}/);
  if (!m) return r;
  const b = m[1];
  const f = (k) => { const x = b.match(new RegExp('^\\|' + k + '=(.*)$', 'm')); return x ? x[1].trim() : ''; };
  r.gender = f('性别'); r.origin = f('出身地'); r.race = f('种族'); r.birthday = f('生日');
  return r;
}

const pages = new Map(); // title -> fields

for (const fn of fs.readdirSync(SPILLS)) {
  if (!fn.endsWith('-web_fetch.txt')) continue;
  const raw = fs.readFileSync(path.join(SPILLS, fn), 'utf8');
  const brace = raw.indexOf('{');
  if (brace < 0) continue;
  const body = raw.slice(brace);
  // 逐块切分: "title":"X" ... "content":"... "（含转义）
  let pos = 0;
  while (true) {
    const tm = body.slice(pos).match(/"title":"([^"]*)"/);
    if (!tm) break;
    const title = tm[1];
    const titlePos = pos + tm.index;
    // 找该块的 content 起点（title 之后第一个 "content":")
    const cm = body.slice(titlePos).match(/"content":"/);
    if (!cm) break;
    const contentStart = titlePos + cm.index + '"content":"'.length;
    // 扫描到未转义的双引号结束
    let i = contentStart, esc = false;
    while (i < body.length) {
      const ch = body[i];
      if (esc) { esc = false; i++; continue; }
      if (ch === '\\') { esc = true; i++; continue; }
      if (ch === '"') break;
      i++;
    }
    const contentJson = body.slice(contentStart, i);
    let content = null, complete = false;
    try { content = JSON.parse(contentJson); complete = true; }
    catch (e) {
      // 截断的 content：去掉尾部残缺（保留能解析的部分不现实，标记 incomplete 仍尽力提取）
      try {
        // 尝试在内容里找 CharinfoV2 闭合点之前的数据 —— 如果页面太靠后被截断, 前部字段也可能已丢失。
        // 我们仍尝试粗提取: 找到 CharinfoV2 起始
        const ci = contentJson.indexOf('{{CharinfoV2');
        if (ci >= 0) {
          const cut = contentJson.slice(0, ci + 4000); // 不精确, 交由下层正则处理原始串
          // 直接对转义串用正则（\| 前是字面 \n）
          const extractRaw = (src) => {
            const rr = {};
            const g = (k) => { const x = src.match(new RegExp('\\\\n\\|' + k + '=([^\\\\n|}]*)')); return x ? x[1] : ''; };
            rr.country = g('所属国家'); rr.org = g('所属组织'); rr.team = g('所属团队');
            rr.rarity = g('稀有度'); rr.profession = g('职业'); rr.branch = g('分支');
            rr.en = g('干员外文名'); rr.charId = g('干员id');
            rr.faction = g('所属势力'); rr.hiddenFaction = g('隐藏势力');
            rr.gender = g('性别'); rr.origin = g('出身地'); rr.race = g('种族'); rr.birthday = g('生日');
            return rr;
          };
          const prev = pages.get(title) || {};
          pages.set(title, { ...prev, ...extractRaw(contentJson), _complete: false });
        }
      } catch (e2) {}
    }
    if (content !== null) {
      const prev = pages.get(title) || {};
      const info = extractCharInfo(content);
      const fac = extractFaction(content);
      const arch = extractArchive(content);
      // 性别在 人员档案set 用 ||性别= 有时单独块。若 archive 空，尝试从 {{人员档案\n|档案1文本=【性别】... 提取
      if (!arch.gender) {
        const gm = content.match(/【性别】([^\n【]*)/);
        if (gm) arch.gender = gm[1].trim();
      }
      if (!arch.origin) {
        const om = content.match(/【出身地】([^\n【]*)/);
        if (om) arch.origin = om[1].trim();
      }
      if (!arch.race) {
        const rm = content.match(/【种族】([^\n【]*)/);
        if (rm) arch.race = rm[1].trim();
      }
      if (!arch.birthday) {
        const bm = content.match(/【生日】([^\n【]*)/);
        if (bm) arch.birthday = bm[1].trim();
      }
      pages.set(title, { ...info, ...fac, ...arch, _complete: complete });
    }
    // 移动到该 content 之后，继续找下一个页面块
    pos = Math.max(i + 1, titlePos + 10);
  }
}

const out = {};
for (const [t, v] of pages) out[t] = v;
fs.writeFileSync(OUT, JSON.stringify(out, null, 0));
console.log('fetched pages: ' + Object.keys(out).length);
let complete = 0;
for (const v of Object.values(out)) if (v._complete !== false) complete++;
console.log('complete-ish (JSON parsed fully): ' + complete);

// 覆盖率: 有 faction 或 country 的页数
let hasF = 0, hasC = 0;
for (const v of Object.values(out)) { if (v.faction || v.country) hasF++; if (v.gender || v.origin) hasC++; }
console.log('has country/org data: ' + hasF + ', has archive data: ' + hasC);
