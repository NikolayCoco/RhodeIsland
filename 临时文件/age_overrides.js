// AK 干员年龄覆盖表（用户/维护者可在此调整）
// 档位照 DvT：age 12=儿童 16=少年 20=成年(默认)；长生种 age 24 + immortal=yes
// key = 干员中文名（v7 表 cn 列）
const AGE_OVERRIDES = {
  // —— 官方/剧情明确年龄 ——
  '阿米娅': { age: 16, immortal: false, note: '官方16岁(少年档)' },
  '凯尔希': { age: 24, immortal: true, note: '活过数百年的罗德岛元老' },
  '凯尔希·思衡托': { age: 24, immortal: true, note: '凯尔希异格' },
  // —— 岁兽（长生）——
  '年': { age: 24, immortal: true, note: '岁兽' },
  '夕': { age: 24, immortal: true, note: '岁兽' },
  '令': { age: 24, immortal: true, note: '岁兽' },
  '黍': { age: 24, immortal: true, note: '岁兽' },
  '重岳': { age: 24, immortal: true, note: '岁兽' },
  '余': { age: 24, immortal: true, note: '岁兽' },
  '望': { age: 24, immortal: true, note: '岁兽' },
  // —— 血魔（长生）——
  '华法琳': { age: 24, immortal: true, note: '血魔' },
  '可露希尔': { age: 24, immortal: true, note: '血魔后裔' },
  // —— 形象幼年（儿童档 12，未公布精确年龄，可校对）——
  '泡泡': { age: 12, immortal: false, note: '幼年形象' },
  '桃金娘': { age: 12, immortal: false, note: '幼年形象' },
  '铃兰': { age: 12, immortal: false, note: '幼年形象' },
  // —— 中年/老年形象（仍按成年 20 处理，外观不随年龄变化）——
  '赫拉格': { age: 20, immortal: false, note: '老将(成年档)' },
  '巡林者': { age: 20, immortal: false, note: '老干员(成年档)' },
};
module.exports = { AGE_OVERRIDES };
