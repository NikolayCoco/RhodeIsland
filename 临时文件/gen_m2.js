// M2 生成器 v3：读取 v8 TSV → 产出 431 干员 traits/leader/builder/random/exist/loc
// 完全照搬 DvT 模式；年龄三档：儿童12/少年16/成年20（默认成年），长生种 age 24+immortal
// 阿米娅三形态(阿米娅/阿米娅(近卫)/阿米娅(医疗))按独立异格干员处理（code=amiya/amiya2/amiya3，ability 95）
const fs = require('fs');
const path = require('path');
const { BELONG, SURNAME } = require('./maps.js');
const { AGE_OVERRIDES } = require('./age_overrides.js');

const TMP = __dirname;
const MOD = path.join(__dirname, '..');

const lines = fs.readFileSync(path.join(TMP, '干员总表_v8_实装431.tsv'), 'utf8').split(/\r?\n/).filter(l => l.trim());
const header = lines[0].split('\t');
const idx = Object.fromEntries(header.map((h, i) => [h, i]));
const rows = lines.slice(1).map(l => l.split('\t')).map(r => Object.fromEntries(header.map((h, i) => [h, (r[i] || '').trim()])));

const PROF_EN = { '先锋': 'vanguard', '近卫': 'guard', '重装': 'defender', '狙击': 'sniper', '术师': 'caster', '医疗': 'medic', '辅助': 'supporter', '特种': 'specialist' };
function ageOf(cn) {
  const o = AGE_OVERRIDES[cn];
  if (o) return { age: o.age, immortal: o.immortal, note: o.note || '' };
  // 阿米娅三形态（阿米娅/阿米娅(近卫)/阿米娅(医疗)）均为 16 少年档（官方）
  if (cn.startsWith('阿米娅')) return { age: 16, immortal: false, note: '阿米娅(少年档)' };
  return { age: 20, immortal: false, note: '' }; // 默认成年档
}

const PROF_CAB_MOD = 'character_cabinet_efficiency = 0.02';
const PROF_LEAD_MOD = {
  'vanguard': 'land_morale_recovery = 0.05', 'guard': 'army_infantry_power = 0.1',
  'defender': 'army_maintenance_cost = -0.1', 'sniper': 'army_artillery_power = 0.1',
  'caster': 'army_artillery_power = 0.12', 'medic': 'regiment_reinforcement_speed = 0.15',
  'supporter': 'land_morale_modifier = 0.05', 'specialist': 'army_movement_speed = 0.1',
};

let traitBuf = '# ======== 干员身份特质（category = cabinet）——M2 生成 431 实装干员 ========\n';
let leaderBuf = '# ======== 干员将领特质（category = general）——M2 生成 ========\n';
let belongBuf = '# ======== 出身国/势力标签特质（category = ruler）——M2 生成 ========\n';
for (const [zh, m] of Object.entries(BELONG)) {
  belongBuf += `RI_belong_${m.code}_trait = {\n\tcategory = ruler\n\tallow = { always = yes }\n\tmodifier = {\n\t\tcharacter_cabinet_efficiency = 0.01\n\t}\n}\n`;
}
let builderBuf = '', randomBuf = '', existBuf = '', ageNoteBuf = '# cn\tcode\t档位\tage\timmortal\t注释\n';
let locZh = {}, locEn = {};

const keyZh = (k, v) => { if (locZh[k] !== undefined) { if (locZh[k] !== v) throw new Error('loc dup zh ' + k); } else locZh[k] = v; };
const keyEn = (k, v) => { if (locEn[k] !== undefined) { if (locEn[k] !== v) throw new Error('loc dup en ' + k); } else locEn[k] = v; };

for (const [zh, m] of Object.entries(SURNAME)) {
  keyZh('nameL_' + m.code, zh);
  keyEn('nameL_' + m.code, m.en);
}
for (const [zh, m] of Object.entries(BELONG)) {
  keyZh('RI_belong_' + m.code + '_trait', zh);
  keyZh('desc_RI_belong_' + m.code + '_trait', zh + '出身的干员。');
  keyEn('RI_belong_' + m.code + '_trait', m.en);
  keyEn('desc_RI_belong_' + m.code + '_trait', 'An Operator hailing from ' + m.en + '.');
}

const AGE_TAG = { 12: '儿童', 16: '少年', 20: '成年', 24: '长生' };
for (const r of rows) {
  const code = r.code, cn = r.cn, en = r.en || code;
  const profEn = PROF_EN[r.prof] || 'guard';
  const belongCode = (BELONG[r.belong] || {}).code;
  const { age, immortal, note } = ageOf(cn);
  const female = r.gender === '女';
  const star = Number(r.star) || 1;
  const ability = r.ability;
  const sur = SURNAME[r.surname];
  if (!sur) { console.log('!! surname 缺映射: ' + cn + ' 姓=' + r.surname); }
  const surnameCode = sur ? sur.code : 'RhodesIsland';

  traitBuf += `RI_${code}_01_trait = {\n\tcategory = cabinet\n\tallow = { always = yes }\n\tmodifier = {\n\t\t${PROF_CAB_MOD}\n\t}\n}\n`;
  leaderBuf += `RI_${code}_01_trait_leader = {\n\tcategory = general\n\tallow = { always = yes }\n\tmodifier = {\n\t\t${PROF_LEAD_MOD[profEn]}\n\t}\n}\n`;

  const ageLine = immortal ? `age = 24 # ${note || '未知'}` : `age = ${age}${note ? ' # ' + note : ''}`;
  ageNoteBuf += `${cn}\t${code}\t${immortal ? '长生' : AGE_TAG[age] || '成年'}\t${immortal ? 24 : age}\t${immortal ? 'yes' : 'no'}\t${note || ''}\n`;

  builderBuf += `RI_create_operator_${code} = {\n\tRI_create_operator = {\n\t\tcode = ${code}\n\t\tnameF = nameF_${code}\n\t\tnameL = nameL_${surnameCode}\n\t\t${ageLine}\n\t\timmortal = ${immortal ? 'yes' : 'no'}\n\t\tprofession = ${profEn}\n\t\tbelong = ${belongCode || 'none'}\n\t\tfemale_bool = ${female ? 'yes' : 'no'}\n\t\tability_level = ${ability}\n\t}\n}\n`;

  randomBuf += `\t\t\t1 = {\n\t\t\t\ttrigger = { NOT = { any_in_global_list = { variable = RI_operators_created_list has_trait = RI_${code}_01_trait_leader } } }\n\t\t\t\tRI_create_operator_${code} = yes\n\t\t\t}\n`;
  existBuf += `\t\t\tNOT = { any_in_global_list = { variable = RI_operators_created_list has_trait = RI_${code}_01_trait_leader } }\n`;

  const belNameEn = (SURNAME[r.belong] && SURNAME[r.belong].en) || r.belong || 'Rhodes Island';
  // en 代号清理: 去掉可能破坏 yml 的引号/异常字符（loc 中仍可显示简单标点）
  const enSafe = en.replace(/"/g, '').replace(/[\r\n\t]/g, ' ');
  keyZh('nameF_' + code, cn);
  keyEn('nameF_' + code, enSafe);
  keyZh('RI_' + code + '_01_trait', cn);
  keyZh('desc_RI_' + code + '_01_trait', `${cn}，${star}星${r.prof}干员，隶属${r.surname || r.belong}。`);
  keyEn('RI_' + code + '_01_trait', enSafe);
  keyEn('desc_RI_' + code + '_01_trait', `${enSafe}, a ${star}-star ${r.prof} Operator of ${(SURNAME[r.surname] && SURNAME[r.surname].en) || belNameEn}.`);
  keyZh('RI_' + code + '_01_trait_leader', cn);
  keyZh('desc_RI_' + code + '_01_trait_leader', `${cn}可作为将领统率军队。`);
  keyEn('RI_' + code + '_01_trait_leader', enSafe);
  keyEn('desc_RI_' + code + '_01_trait_leader', `${enSafe} may lead armies as a general.`);
}

const randomFull = `# ================= 随机抽取（M2：全量 ${rows.length} 名实装干员等权） =================
RI_create_operator_random = {
    custom_tooltip = {
        text = RI_create_operator_random_tooltip
        random_list = {
${randomBuf}
        }
    }
}
`;
const existFull = `# 存在尚未被招募的干员
RI_exist_operator = {
    custom_tooltip = {
        text = RI_exist_operator_tooltip
        OR = {
${existBuf}
        }
    }
}
`;

const BOM = Buffer.from([0xEF, 0xBB, 0xBF]);
// EU5 仅本地化 yml 需要 UTF-8 BOM；脚本 txt 必须无 BOM（否则首 token 解析失败）
const w = (p, s, isYml) => fs.writeFileSync(path.join(MOD, p), isYml ? Buffer.concat([BOM, Buffer.from(s, 'utf8')]) : Buffer.from(s, 'utf8'));
w('in_game/common/traits/RI_operator_traits.txt', traitBuf);
w('in_game/common/traits/RI_operator_traits_leader.txt', leaderBuf);
w('in_game/common/traits/RI_belong_traits.txt', belongBuf);
w('in_game/common/scripted_effects/RI_operators.txt', builderBuf + '\n' + randomFull);
w('in_game/common/scripted_triggers/RI_exist_operators.txt', existFull);
w('临时文件/年龄档位表.tsv', ageNoteBuf);

const sortZh = Object.keys(locZh).sort().map(k => ` ${k}: "${locZh[k]}"`).join('\n');
const sortEn = Object.keys(locEn).sort().map(k => ` ${k}: "${locEn[k]}"`).join('\n');
w('main_menu/localization/simp_chinese/RI_operators_l_simp_chinese.yml', 'l_simp_chinese:\n' + sortZh + '\n', true);
w('main_menu/localization/english/RI_operators_l_english.yml', 'l_english:\n' + sortEn + '\n', true);

console.log('干员数:', rows.length);
console.log('random 项:', (randomBuf.match(/RI_create_operator_/g) || []).length, ' exist OR 项:', (existBuf.match(/any_in_global_list/g) || []).length);
console.log('loc zh:', Object.keys(locZh).length, ' en:', Object.keys(locEn).length);
console.log('surname 缺映射:', rows.filter(r => !SURNAME[r.surname]).map(r => r.cn + '→' + r.surname).join(', ') || '无');
console.log('belong 缺映射:', rows.filter(r => !BELONG[r.belong]).map(r => r.cn).join(', ') || '无');
console.log('年龄 override:', Object.keys(AGE_OVERRIDES).length);
