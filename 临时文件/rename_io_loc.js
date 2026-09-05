// 更新 IO loc：action 改名对齐 + 删 mine_30/198 + 显示名去括号
const fs = require('fs');
const BOM = Buffer.from([0xEF, 0xBB, 0xBF]);

function patch(pathZh, pathEn) {
  // 中文
  let z = fs.readFileSync(pathZh, 'utf8');
  if (z.charCodeAt(0) === 0xFEFF) z = z.slice(1);
  // 删除 mine_30 / mine_198 词条
  z = z.split('\n').filter(l => !/^ RI_mine_30:|^ RI_mine_198:|^ RI_mine_30_desc:|^ RI_mine_198_desc:|^ RI_mine_30_tooltip:|^ RI_mine_198_tooltip:/ .test(l)).join('\n');
  // 改名 + 去括号
  z = z
    .replace(' RI_mine_648: "源石开采（￥648）"', ' RI_Pay_648: "源石开采"')
    .replace(' RI_mine_648_desc:', ' RI_Pay_648_desc:')
    .replace(' RI_mine_648_tooltip:', ' RI_Pay_648_tooltip:')
    .replace(' RI_buy_monthcard: "购买月卡"', ' RI_Pay_30: "购买月卡"')
    .replace(' RI_buy_monthcard_desc:', ' RI_Pay_30_desc:')
    .replace(' RI_buy_monthcard_tooltip_1:', ' RI_Pay_30_tooltip_1:')
    .replace(' RI_buy_monthcard_tooltip_2:', ' RI_Pay_30_tooltip_2:')
    .replace(' RI_recruit_operator: "干员寻访"', ' RI_create_character: "干员寻访"')
    .replace(' RI_recruit_operator_desc:', ' RI_create_character_desc:')
    .replace(' RI_recruit_pop: "干员登记"', ' RI_create_pop: "干员登记"')
    .replace(' RI_recruit_pop_desc:', ' RI_create_pop_desc:')
    .replace(' RI_recruit_pop_tooltip:', ' RI_create_pop_tooltip:')
    .replace(' RI_back_to_gold: "合成玉兑换龙门币"', ' RI_Orundum_for_golden: "合成玉兑换龙门币"')
    .replace(' RI_back_to_gold_desc:', ' RI_Orundum_for_golden_desc:');
  fs.writeFileSync(pathZh, Buffer.concat([BOM, Buffer.from(z, 'utf8')]));

  // 英文
  let e = fs.readFileSync(pathEn, 'utf8');
  if (e.charCodeAt(0) === 0xFEFF) e = e.slice(1);
  e = e.split('\n').filter(l => !/^ RI_mine_30:|^ RI_mine_198:|^ RI_mine_30_desc:|^ RI_mine_198_desc:|^ RI_mine_30_tooltip:|^ RI_mine_198_tooltip:/ .test(l)).join('\n');
  e = e
    .replace(' RI_mine_648: "Originium Excavation (¥648)"', ' RI_Pay_648: "Originium Excavation"')
    .replace(' RI_mine_648_desc:', ' RI_Pay_648_desc:')
    .replace(' RI_mine_648_tooltip:', ' RI_Pay_648_tooltip:')
    .replace(' RI_buy_monthcard: "Buy Monthly Card"', ' RI_Pay_30: "Buy Monthly Card"')
    .replace(' RI_buy_monthcard_desc:', ' RI_Pay_30_desc:')
    .replace(' RI_buy_monthcard_tooltip_1:', ' RI_Pay_30_tooltip_1:')
    .replace(' RI_buy_monthcard_tooltip_2:', ' RI_Pay_30_tooltip_2:')
    .replace(' RI_recruit_operator: "Operator Headhunting"', ' RI_create_character: "Operator Headhunting"')
    .replace(' RI_recruit_operator_desc:', ' RI_create_character_desc:')
    .replace(' RI_recruit_pop: "Operator Registration"', ' RI_create_pop: "Operator Registration"')
    .replace(' RI_recruit_pop_desc:', ' RI_create_pop_desc:')
    .replace(' RI_recruit_pop_tooltip:', ' RI_create_pop_tooltip:')
    .replace(' RI_back_to_gold: "Orundum to LMD"', ' RI_Orundum_for_golden: "Orundum to LMD"')
    .replace(' RI_back_to_gold_desc:', ' RI_Orundum_for_golden_desc:');
  fs.writeFileSync(pathEn, Buffer.concat([BOM, Buffer.from(e, 'utf8')]));
  console.log('patched:', pathZh, pathEn);
}

patch('main_menu/localization/simp_chinese/RI_IO_l_simp_chinese.yml', 'main_menu/localization/english/RI_IO_l_english.yml');
console.log('done');
