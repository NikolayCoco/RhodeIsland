# 【明日方舟】罗德岛 —— 命名规范与 DvT 对照表（可复用模板）

> 目的：本 mod 一切命名以 **DiscoverTeyvat（DvT）为骨架照搬**，只改前缀与必要语义。
> 此后"批发二游 mod"时：复制本表 → 换 `RI_`/内容词 → 得到一套命名对齐的新 mod。

## 0. 前缀约定

| 前缀 | 用途 | 例 |
|---|---|---|
| `RI_` | 本 mod 通用前缀（对应 DvT 的 `DvT_` + 冒险家协会动作的 `AG_` 合并为 `RI_`） | `RI_create_operator` |
| `RI_<干员code>_01_trait` | 干员身份 trait（cabinet） | `RI_amiya_01_trait` |
| `RI_<干员code>_01_trait_leader` | 干员将领 trait（general） | `RI_amiya_01_trait_leader` |
| `RI_belong_<国code>_trait` | 出身国/势力标签 trait | `RI_belong_Yan_trait` |
| `nameF_<code>` / `nameL_<code>` | 干员 first/last 名 loc key | `nameF_amiya` |
| `RI_create_operator_<code>` | 每名干员的 builder effect | `RI_create_operator_amiya` |
| `RI_character_events` | 干员事件 namespace | `RI_character_events.1` |
| `on_RI_*` | 自定义 on_action | `on_RI_annex` |
| `RI_<type>_key` 小写 key | 内容类型：`ri_estate`、`ri_pop`、`terra_culture` | — |

**关键规则**：动作(action)与脚本函数(effect)统一 `RI_` 前缀（DvT 用 AG_/DvT_ 两套，我们合并为一套；若为将来分 IP 批发，可保留前缀区分，如行动 `RI_<动作>`、函数 `RI_<功能>`）。

## 1. IO 行动（generic_actions）——DvT 对照

| DvT 行动 | 罗德岛版（RI_） | 显示名（zh/en） | 数值 |
|---|---|---|---|
| AG_Pay_30 | `RI_Pay_30` | 购买月卡 / Buy Monthly Card | 300金 → 立即+1080 玉，此后 30 个月每月 +200 |
| AG_Pay_648 | `RI_Pay_648` | 源石开采 / Originium Excavation | 6480金 → 46800 玉（恒首充双倍）|
| AG_create_character | `RI_create_character` | 干员寻访 / Operator Headhunting | 3000 玉 → 随机 1 名干员 |
| AG_create_pop | `RI_create_pop` | 干员登记 / Operator Registration | 3000 玉 → 首都罗德岛 +0.01 pop |
| AG_Primogem_for_golden | `RI_Orundum_for_golden` | 合成玉兑换龙门币 / Orundum to LMD | 3000 玉 → 300 金 |

> 说明：DvT 只保留 30/648 两档（月卡+单档氪金），罗德岛同样只保留 `RI_Pay_30` + `RI_Pay_648`，**不要做多档位**（原先 30/198/648 三档已删除，避免重复代码）。

## 2. 货币与全局变量

| 变量 | 含义 |
|---|---|
| `RI_Orundum`（国家变量） | 合成玉（IO 月入 +420，行动消耗 3000）|
| `RI_MonthCard_months`（国家变量） | 月卡剩余月数（0–30），>=30 删除 |
| `RI_start_end`（全局变量） | 开局引导只触发一次的标记 |
| `RI_2D_portrait_enabled`（全局变量） | 2D 立绘总开关（M4 前不设置）|
| `RI_operators_created_list`（全局变量 list） | 已招募干员登记表 |

## 3. scripted effects / triggers

### effects（`in_game/common/scripted_effects/`）
| 名 | 用途 |
|---|---|
| `RI_create_operator` | 通用干员建造器（create_character + trait + pop + 事件 + 登记）|
| `RI_create_operator_<code>` | 每干员参数化 builder（code/nameF/nameL/age/immortal/profession/belong/female/ability）|
| `RI_create_operator_random` | 随机抽取池（431 项等权 random_list，带已招募过滤）|
| `RI_Pay_3000` | 通用扣费：-3000 玉（对应 pay_3000，DvT 为 AG_Pay_1600）|

### triggers（`in_game/common/scripted_triggers/`）
| 名 | 用途 |
|---|---|
| `RI_operator_trigger` | 是否是一名干员（基底修饰 或 8 职业 trait）|
| `RI_2D_portrait_trigger` | 2D 开关 + 干员 |
| `RI_exist_operator` | 尚存在未招募干员（431 项 OR：任一 NOT in created list）|

## 4. 特质（traits）

| 文件 | 内容 |
|---|---|
| `RI_trait.txt` | 8 职业标签（ruler 类）：`RI_vanguard_trait`…`RI_specialist_trait` |
| `RI_operator_traits.txt` | 431 × `RI_<code>_01_trait`（cabinet）——生成 |
| `RI_operator_traits_leader.txt` | 431 × `RI_<code>_01_trait_leader`（general）——生成 |
| `RI_belong_traits.txt` | 19 × `RI_belong_<国>_trait`（ruler）——生成 |
| `RI_trait_leader.txt` | （占位，正式内容在生成文件）|

**职业→trait 后缀**：先锋 vanguard / 近卫 guard / 重装 defender / 狙击 sniper / 术师 caster / 医疗 medic / 辅助 supporter / 特种 specialist
**职业→将领修正**（01_trait_leader modifier）：先锋 land_morale_recovery=0.05、近卫 army_infantry_power=0.1、重装 army_maintenance_cost=-0.1、狙击 army_artillery_power=0.1、术师 army_artillery_power=0.12、医疗 regiment_reinforcement_speed=0.15、辅助 land_morale_modifier=0.05、特种 army_movement_speed=0.1

## 5. 国度（belong）对照（19 国）

| zh | code | en | | zh | code | en |
|---|---|---|---|---|---|---|
| 罗德岛 | RhodesIsland | Rhodes Island | | 乌萨斯 | Ursus | Ursus |
| 哥伦比亚 | Columbia | Columbia | | 卡西米尔 | Kazimierz | Kazimierz |
| 炎 | Yan | Yan | | 东 | Higashi | Higashi |
| 维多利亚 | Victoria | Victoria | | 谢拉格 | Kjerag | Kjerag |
| 萨尔贡 | Sargon | Sargon | | 莱塔尼亚 | Leithanien | Leithanien |
| 叙拉古 | Siracusa | Siracusa | | 伊比利亚 | Iberia | Iberia |
| 拉特兰 | Laterano | Laterano | | 阿戈尔 | Aegir | Ægir |
| 雷姆必拓 | RimBilliton | Rim Billiton | | 玻利瓦尔 | Bolivar | Bolívar |
| — | | | | 米诺斯 | Minos | Minos |
| 卡兹戴尔 | Kazdel | Kazdel | | 萨米 | Sami | Sami |

**belong 归国规则**：`炎-龙门`→国家=炎（龙门不入 belong）；无国组织（巴别塔/使徒/联动）→罗德岛或出身国，见"特殊处理记录.txt"。

## 6. 姓（surname，nameL）映射要点（45 值，映射表见 maps.js）
- 姓=组织→团队→国家兜底；`炎-龙门`且无组织者姓=龙门（城市群）
- 组织 code 例：龙门近卫局 LungmenGuard / 企鹅物流 PenguinLogistics / 莱茵生命 RhineLab / 黑钢国际 Blacksteel / 乌萨斯学生自治团 USSG / 罗德岛-精英干员 RhodesElite

## 7. 文化 / pop / 阶层 / 建筑 / IO
| 类型 | key | 显示（zh/en）|
|---|---|---|
| 文化 | `terra_culture`（terra_group）| 泰拉 |
| pop | `ri_pop` | 罗德岛干员 |
| 阶层 | `ri_estate` | 罗德岛干员 |
| 建筑 | `RI_rhodes_building` | 罗德岛 |
| IO | `RI_rhodes_IO` | 罗德岛 |
| 主色 | `RI_main_color` | rgb { 58 108 132 }（罗德岛蓝灰）|

## 8. 年龄三档
12 儿童 / 16 少年 / 20 成年（默认成年）；长生种 `age = 24 # 注释` + `immortal = yes`。覆盖表 `age_overrides.js`。

## 9. 生产脚本
| 脚本 | 作用 |
|---|---|
| `gen_m2.js` | 从 `干员总表_v8_实装431.tsv` 生成 traits/builder/random/exist/loc（txt 无 BOM、yml 带 BOM）|
| `maps.js` | belong/surname 中英 code 表 |
| `age_overrides.js` | 年龄/长生覆盖 |

## 10. 文件编码铁律
- **yml（本地化）必须 UTF-8 BOM**；无 BOM → 本地化整包失效（已踩坑）。
- **txt（脚本）禁止 BOM**；带 BOM → 首 token（如 `RI_rhodes_IO`）解析失败（已踩坑：建筑不入 IO）。
- GUI `.gui` 无 BOM；`metadata.json` 无 BOM。

## 11. 文件名对齐 DvT（2026-09 整理）

> 改名不破坏游戏：EU5 按目录读取全部 .txt，文件名不影响加载；.gui 需与 IO key 同名（RI_rhodes_IO.gui ✓）。

### A. 已对齐（含主体词）
| 目录 | 文件名 | 说明 |
|---|---|---|
| in_game/common/building_types | RI_building_type.txt | 内容 key RI_rhodes_building（DvT: DvT_building_type.txt）|
| in_game/common/international_organizations | RI_rhodes_IO.txt | 内容 key RI_rhodes_IO（DvT: DvT_adventurer_guild_IO.txt）|
| in_game/common/estate_privileges | RI_estate_privileges.txt | 阶层 key ri_estate（DvT: DvT_vision_estate_privileges.txt）|
| main_menu/common/modifier_type_definitions | RI_estate_modifier_types.txt | 对应 ri_estate 系列 modifier type（DvT: DvT_vision_estate_modifier_types.txt）|

### B. 与 DvT 同名同构（无需改）
- character_interactions/RI_CI.txt · culture_groups/RI_culture_groups.txt · goods_demand/RI_demand.txt · on_action/RI_on_action.txt · pop_types/RI_pop_type.txt · named_colors/RI_named_colors.txt · script_values/RI_script_values.txt · static_modifiers/RI_character_modifier.txt + RI_modifier.txt · events/RI_events.txt + RI_character_events.txt · main_menu/setup/start/RI_IO.txt · gui/panels/organization/RI_rhodes_IO.gui
- estates/RI_estate.txt（DvT 词干=阶层名；我们 ri_estate → RI_estate.txt 已含主体）· cultures/terra.txt（单文化决策）

### C. 拆分文件（431 体量，DvT 角色少可单文件；命名仍 RI_ 前缀+下划线语义）
- scripted_effects: RI_create_character.txt(通用 builder) + RI_operators.txt(431 builder) + RI_effects.txt(通用效果) ↔ DvT: DvT_create_character.txt + DvT_scripted_effects.txt
- scripted_triggers: RI_triggers.txt + RI_exist_operators.txt(431 exist) ↔ DvT: DvT_scripted_triggers.txt
- traits: RI_trait.txt(8职业) + RI_operator_traits.txt(431 cabinet) + RI_operator_traits_leader.txt(431 general) + RI_belong_traits.txt(19 国) ↔ DvT: DvT_trait.txt + DvT_trait_leader.txt
- generic_actions: RI_actions.txt(5 IO 动作) ↔ DvT: DvT_adventurer_guild_action.txt + DvT_create_province_subject.txt

### D. DvT 有、本 mod 无（被砍内容对应文件一并删除，正常）
cabinet_actions · country_interactions · genes · prices · religion_groups · religions · situation · subject_types · DvT_2DFoil.py(M4 再建 RI_2DFoil.py) · main_menu/gui/shared/DvT_icons.gui

## 12. 本地化（loc）文件对照 DvT（2026-09 整理）

> loc 文件名规则：`<前缀>_l_<语言>.yml`（必须 BOM）。前缀可读、与内容域对应即可。
> DvT 把「建筑」独立成 `DvT_buliding_l`（其拼写即 buliding，本 mod 用正确拼写 building）；角色 bulk loc 全在 `DvT_character_l`。

### 已对齐（同构）
| DvT loc 文件 | RI loc 文件 | 内容 |
|---|---|---|
| DvT_buliding_l | **RI_building_l**（新建）| 建筑名/desc/维护（RI_rhodes_building、RI_rhodes_building_desc、RI_rhodes_maintenance）|
| DvT_character_l | RI_character_l | CI / 基底 STATIC_MODIFIER / 干员事件（bulk 拆分见下）|
| DvT_culture_l | RI_culture_l | 泰拉文化（terra_group/culture）|
| DvT_estate_l | RI_estate_l | 阶层 ri_estate + pop ri_pop + MODIFIER_TYPE_* |
| DvT_event_l | RI_event_l | 开局引导事件（RI_events.1.*）+ RI_start 静态 |
| DvT_IO_l | RI_IO_l | IO RI_rhodes_IO + 货币/动作/提示（建筑 key 已移出，勿放回）|

### C2. loc 拆分文件（对应 DvT_character_l 的 bulk 部分；431 体量需拆分，命名仍 RI_ 语义）
- `RI_operators_l_*.yml`：431 干员 trait name/desc/leader + belong trait + nameF_*/nameL_*（≈2238 keys）
- `RI_trait_l_*.yml`：8 职业标签 trait（RI_vanguard_trait 等）
- ↔ DvT: `DvT_character_l` 单文件承载全部（百人量级可单文件，千级不行）

