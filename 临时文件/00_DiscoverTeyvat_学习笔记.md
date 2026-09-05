# DiscoverTeyvat（【原神】探索提瓦特）学习笔记 —— 为复刻【明日方舟】罗德岛做准备

> 目标：在 `RhodeIsland` 目录构建一个与 DiscoverTeyvat「玩法逻辑、结构一模一样」的明日方舟 EU5 mod。
> 本笔记随研究进度更新。信息来源：DiscoverTeyvat mod 源码（只读）、EU5 本体脚本（只读）、二向箔框架、PRTS wiki。

---

## 0. EU5 mod 装载机制（关键背景）

- 游戏本体：`E:\Steam\steamapps\common\Europa Universalis V`；当前补丁 **1.3.11**（log: `u26q2/release/1.3.11`）。
- 本体内容根：`game/` 下分 **`in_game/`（机制）、`main_menu/`（localization、通用 common、gui/shared）、`loading_screen/`（加载图）** 三大内容区；官方 DLC 在 `game/dlc/<id>/`。
- mod = 一个**文件夹**（如 DiscoverTeyvat / RhodeIsland），顶层内容区与 game 同名目录**逐文件按 key 合并**，无需 replace_path；mod 文件夹放 `Documents\Paradox Interactive\Europa Universalis V\mod\<名>\`。
- mod 元数据：`<mod>/.metadata/metadata.json`（name=显示名, id, version, supported_game_version, tags, relationships[依赖 mod]…）。
- 启用方式：EU5 用 **playset**（`...\Europa Universalis V\playsets.json` 记录 mod 绝对路径与启停），在启动器里选择/勾选；**该文件在工作区外，由用户手动在启动器启用本 mod**。
- 依赖：DiscoverTeyvat 依赖创意工坊「二向箔 / 2D Portrait Framework」（id `2DPortraitFramework`，workshop id 3599699279），metadata relationships 声明 `rel_type=dependency`。**明日方舟版同样依赖它**。
- 文件命名/编码惯例：`.txt` Paradox 脚本（缩进 tab、`#` 注释）；`.yml` localization（键: 值, UTF-8）；`.gui` 界面；`.dds` 贴图；前缀防冲突（DvT → 我方拟用 RI/Arknights 前缀）。

## 1. 玩法逻辑总览（来自 intro.txt 与事件 DvT_events.1 说明）

玩家=EU5 任意国家（AI 也会参与）。玩法核心循环：

1. **建建筑【冒险家协会】**（总部必须在首都；之后可在地方建分部；可帮附庸建）。
   雇佣「神之眼」持有者 pop（自定义 pop type `vision_pop`）才运作；提供 `local_max_control`/`global_max_control`/控制力等修正。
2. **自动加入国际组织【冒险家协会】**（IO）：首都拥有该建筑 → IO monthly_effect 自动拉人入会/踢出。
   IO 每月给成员发 **原石**（60/月），空月祝福 +90/月，每个「原神领」附庸成员 +10/月。
3. **充值**（把 EU5 金币换成原石，风味=氪金）：
   - 月卡 30 元：花 300 金 → 300 原石 + 「空月祝福」（连续 30 个月每月再 +90）；
   - 直购 648：花 6480 金 → 12960 原石（双倍）；另有「原石换金币」应急出口。
4. **招募**：花 **1600 原石**：
   - 随机招募 1 名「原神角色」（117 人随机池，未招募者等权抽取，见 §3）；
   - 或补充 1 个「神之眼」pop（当建筑未满编）。
5. **角色**：全部从属自定义阶层「『神之眼』持有者」`vision_estate`（estate pop 同名）。角色属性 adm/dip/mil=随机0~5+能力值；初始禁止结婚（modifier `blocked_from_marriage`），可通过角色互动「准许结婚」开关；可被授予特权后：
   - 当内阁成员 / 当将领（特权 `..._advisor`/`..._leader`）；
   - 当国家统治者（`DvT_CI_Ruler`，1600 原石 + 特权）；
   - 派遣去统治任意附庸（原神领免费，其他附庸 1600）；
   - 建立特殊附庸「**原神领**」：选角色 + 选省 → `create_location_country_from_province`（统治者=该角色，subject_type 原神领）；原神领控制力更高、给宗主 +10 原石/月；可**无条件收回**（country_interaction 吞并）。
6. **吞并获得角色**：IO 成员国吞并他国时，其全部角色（宫廷）自动转会宗主（on_annex）。
7. **宗教（魔神信仰）**：任命「神明」（七执政/龙王/月神/旅行者）为内阁总管后，可花 1600 原石让国家皈依其信仰；再花 8000 + 1 年内阁行动让某省全部 pop 皈依。→ **用户已指示可整体舍弃**。
8. 附庸会自己建协会、自己攒原石、自己招募角色（AI 也会抽卡：generic action `ai_will_do = 1`）。
9. UI：国际组织面板自定义 GUI（原石栏、充值/抽卡按钮、教程卡）、角色到达演出事件（背景图按出身国家切换）。

## 2. 文件清单与角色（mod 全部内容 = 我方要复刻的全集）

按内容区/子系统归类（均在 `DiscoverTeyvat/` 内）：

| 子系统 | 文件（in_game/common/…） | 说明 |
|---|---|---|
| 建筑 | `building_types/DvT_building_type.txt` | 冒险家协会；pop_type=vision_pop；category=government_category；max 1 级；雇佣量 `AG_vision_employment=0.1`(script value, main_menu/common/script_values)；首都限定+分部规则；remove_if 清理 |
| 国际组织 | `international_organizations/DvT_adventurer_guild_IO.txt` | 无目标/无首领、不能主动加入；monthly_effect 拉人、发原石；on_joined 建号+事件 |
| 开局 | `main_menu/setup/start/DvT_IO.txt` | IO 空壳 + seat 变量 |
| 阶层 | `estates/DvT_vision_estate.txt`、`pop_types/DvT_pop_type.txt`(grow=no 不增长)、`goods_demand/DvT_demand.txt`(隐藏需求) | power_per_pop/tax_per_pop；satisfaction 修正 |
| 特权 | `estate_privileges/DvT_vision_estate_privileges.txt` | base→ 7 元素×N、leader(军事)、advisor(内阁)、Genshin_Land(执政/建附庸)；元素特权 allow=拥有该元素角色；拥有 Archon(执政神) 时修饰翻倍 |
| 角色行动 | `character_interactions/DvT_CI.txt` | 准许/禁止结婚、换装(1600)、成为统治者(1600)、派遣统治属国、创建原神领(选省,1600) |
| 附庸 | `subject_types/DvT_genshin_subject.txt`、`prices/DvT_genshin_pays.txt` | level3、无外交、宗主代建建筑/招募；称呼 rank/custom loc 定制 |
| 附庸收回 | `country_interactions/DvT_recover_genshin_land.txt` | 无条件吞并 |
| 充值/招募 | `generic_actions/DvT_adventurer_guild_action.txt`、`scripted_effects/DvT_scripted_effects.txt`(AG_Pay_1600) | IO 类型 action：月卡/648/抽角色/抽pop/原石换金/皈依(舍弃)；AI 也会用 |
| 角色生成 | `scripted_effects/DvT_create_character.txt` | 通用建造器 + 117 角色 17 行块 + 随机池（见 §3） |
| 触发器 | `scripted_triggers/DvT_scripted_triggers.txt` | 2D 角色判断、换装允许、Archon 身份、`DvT_exist_character`(还有未招角色) |
| on_action | `on_action/DvT_on_action.txt` | 开局全局变量+说明事件；角色死亡移出全局列表；吞并获得角色 |
| 事件 | `events/DvT_events.txt`(开局引导)、`DvT_character_events.txt`(抽到角色演出) | 带 illustration/scene 标签 |
| 宗教(舍弃) | `religions/Archonism.txt`、`religion_groups/`、`cabinet_actions/DvT_cabinet_actions.txt`、GUI 相关 | 9 信仰+转教+省份皈依行动 |
| 文化 | `cultures/*.txt`(地名文化)、`culture_groups/DvT_culture_groups.txt` | 角色 culture 字段用（Teyvat 地名文化，挂 vanilla 语言/gfx tag） |
| 修饰符基建 | `main_menu/common/`：`modifier_type_definitions/`(estate power/satisfaction/allow 布尔)、`static_modifiers/`(角色基底/婚姻/immortal、DvT_start)、`named_colors/`、`script_values/`、`customizable_localization/` | 定义自定义 modifier 类型与静态修饰 |
| 事件背景 | `in_game/gfx/images/*.txt`(按角色国家 trait 切背景)、`scenes/`、`graphical_culture_types/` | 抽卡演出 |
| 2D 立绘 | `in_game/common/genes/DvT_genes_special_accessories_misc.txt`、`gfx/portraits/accessories/DvT_props.txt`、`gfx/portraits/portrait_modifiers/DvT_portrait.txt`、`gfx/models/props/DvT/00_DvT.asset`+`*_diffuse.dds`、`DvT_2DFoil.py`(生成器) | 见 §4 |
| GUI | `main_menu/gui/shared/DvT_icons.gui`(texticon)、`in_game/gui/panels/organization/DvT_adventurer_guild_IO.gui`(IO 面板 blockoverride) | 原石栏/按钮/教程卡 |
| 图标/图 | `main_menu/gfx/…`（icons: IO/action/特权/estate/pop/CI/subject/religion/特质；event_pictures） | 每按钮每概念一张 DDS |
| 文案 | `main_menu/localization/{english,simp_chinese}/DvT_*.yml`（character/culture/estate/event/IO/religion/subject/building/situation） | 简中+英文双份 |

命名前缀：内容 key 用 `DvT_`（建筑/IO/角色 trait/event id `DvT_events.N`/`DvT_character_events.N`…）；国际组织功能名用 `AG_`（冒险家协会冒险家协会缩写）；文化 key 无前缀（mondstadt_culture 等直接裸名，风险自担）。

## 3. 角色数据管线（S1 报告要点）

- 文件 `scripted_effects/DvT_create_character.txt`：2738 行。含通用建造器 `DvT_create_character`（1–58 行）、换装 effect `DvT_CI_Outfit_effect`（59–79）、118 个角色 effect（`DvT_create_character_<code>`，除测试角色 Katheryne 外每名恰好 17 行）、随机池 `DvT_create_character_random`（117 条 `1 = { trigger = NOT 在已建列表; 调用 }`）。
- 通用建造器干的事（都要复刻）：
  `create_character{ first_name=$nameF$ last_name=$nameL$ religion=culture=? age estate=vision_estate adm/dip/mil={0..5}+ability_level female=$female_bool$ }`
  → 若 immortal=yes 加 `DvT_character_base_modifier_immortal` 否则加普通基底修饰（都含 blocked_from_marriage、ignore_gender_block_cabinet/leader、cabinet_efficiency 0.2）
  → `remove_traits_of_category = ruler`
  → `add_trait` ×4：`DvT_<code>_01_trait`（身份/名）、`DvT_<code>_01_trait_leader`（哨兵）、`DvT_<element>_trait`、`DvT_<belong>_trait`（国家）
  → 无王朝则以 nameL 建王朝
  → save_scope_as=target_character
  → 首都加 0.001 vision_pop
  → `trigger_event_non_silently DvT_character_events.1`（抽到演出）
  → `add_to_global_variable_list DvT_characters_created_list`
- 换装：拥有 `_01_trait_leader` 的角色在 `_01`/`_02` trait 间互斥切换（皮肤 = 另一张立绘）。
- 角色**没有在脚本里写基因/立绘**；外观=文化+性别+年龄（游戏默认脸），2D 立绘由「特质→portrait modifier→gene 配件→贴图」另一条管线提供（§4）。**但**：换装/皮肤 = 不同 DDS + `_02_trait`。
- 规模估算：照搬本模式，300 干员 ≈ 300×22 行（本文件内）；配套每干员 3 特质 + nameF/nameL loc + 立绘 DDS（生成器产出 4 个文件）。

## 4. 2D 立绘管线（DvT_2DFoil.py + gfx，S3 待补细节）

`DvT_2DFoil.py`（作者 Saltfish）是一个**生成器**：扫描 `in_game/gfx/models/props/DvT/*_diffuse.dds`（每角色 1 张 `shortname_diffuse.dds`，如 `lisha_01_diffuse.dds`），自动重写：
1. `00_DvT.asset`：每张图一条 `pdxmesh{ name=shortname_mesh file="hm_prophet.mesh" scale=0.8 shader=portrait_attachment_alpha_to_coverage …texture_diffuse=该图 }` + `entity{ name=shortname_entity }`；
2. `DvT_props.txt`（portraits/accessories）：`shortname = { entity = { required_tags="" shared_pose_entity=head entity="shortname_entity" } }`；
3. `DvT_genes_special_accessories_misc.txt`：`accessory_genes{ DvTprops_<slice> { gene 空槽 + 每图一条 gene{index} male/female…=shortname } }`（255 图一片）；
4. `DvT_portrait.txt`（portrait_modifiers）：`shortname = { dna_modifiers{ accessory replace gene=… template=shortname value=0.5 } weight{ base=0 modifier{ add=255 DvT_2D_portrait_trigger=yes has_trait=DvT_<shortname>_trait } } }`（仅 `_NN`(NN≤50) 后缀名生成，即皮肤 01/02…）。
→ 结论：**作者只需提供 N 张透明背景全身 DDS**，跑一遍脚本即生成全部 4 个引用文件；trait 名 ↔ 图名前缀必须一致。贴图命名 `hm_prophet.mesh` 基底 + alpha shader → 2D 纸片人。
（二向箔框架内部细节、mesh/shader 来源、贴图规格、DDS 转换工具待 S3 报告补全。）

## 5. 角色特质体系（S2 待补细节）

- `traits/DvT_trait.txt`：7 元素 trait（anemo…cryo）+ `DvT_all_trait` + 国家 trait（Mondstadt/Liyue/…/Other）等，带图标与风味文本（loc）。
- `traits/DvT_trait_leader.txt`：每角色 `DvT_<code>_01_trait_leader`（哨兵/称号），皮肤角色另有 `_02` 系 trait。
- `static_modifiers/DvT_character_modifier.txt`：角色基底/婚姻/immortal 修饰 + `vision_estate_tax_impact`。
- 图标：`main_menu/gfx/interface/icons/traits/DvT_*.dds`、`icons/text/DvT_*.dds`。
（每特质具体字段/数值：S2 报告中。）

## 6. 与明日方舟的映射草案（待用户确认后定稿）

| DiscoverTeyvat | 明日方舟版建议 | 备注 |
|---|---|---|
| 建筑「冒险家协会」 | 「罗德岛办事处 / 干员招募处」 | 需决定名字与图标 |
| IO「冒险家协会」 | 「罗德岛」？ | |
| 原石/月卡/648/抽卡 | 合成玉/（每月寻访？）… | 数值照搬或自定，问用户 |
| 「神之眼」持有者阶层 | 「干员」？「感染者」？ | 全员共同标签 |
| 7 元素 | 8 职业（先锋/近卫/重装/狙击/术师/医疗/辅助/特种） | 每个角色唯一职业 |
| 国家（地区）trait | 出身地/阵营 trait？ | 粒度待定 |
| 魔神信仰（宗教） | **舍弃**（用户指示） | 含转教行动/内阁行动/宗教 GUI/宗教 loc |
| 原神领附庸 | 干员统治的附庸，命名待定 | |
| 角色 religion 字段 | 舍宗教后需处理（见开放问题） | |
| 5★ 异格/皮肤 | 换装=皮肤管线（02 立绘），可复用 | |

## 7. S2 结论补录（特质体系细节）

- `DvT_trait.txt`（1708 行/166 条）：7 元素 + `DvT_all_trait` + 9 国家 trait（Mondstadt…Snezhnaya+Other）共 17 条**标签特质**（category=ruler，modifier 仅 character_cabinet_efficiency 0.01/0.02 标 #TODO——纯 has_trait 标签用途）；120 名角色内阁特质 `DvT_<code>_01_trait` + 29 条皮肤 `_02`（category=cabinet，带每角色风味数值 modifier，如 lisha=research_speed_modifier 0.2）。
- `DvT_trait_leader.txt`（1175 行/120 条）：每角色一条 `DvT_<code>_01_trait_leader`（category=general 116 / admiral 4：beidou/wanye/feimini/kaqina），无 02 版；其 modifier=角色风味将领数值。
- 全部条目只有 `category/allow/modifier` 三键；allow 恒为 `DvT_2D_portrait_trigger = yes`。无 icon/sprite/ai_value 等字段 → **每干员只需 2 个 trait（01 cabinet+01 general/admiral）+ 皮肤时加 02 cabinet**。
- 图标 dds 仅 16 个（7 元素+9 国家）；全部角色/将领特质无图标文件 → 明日方舟版同理可不做逐干员图标。
- 基底 modifier 在 `main_menu/common/static_modifiers/DvT_character_modifier.txt`（4 变体：base/immortal/marriage/marriage_immortal）。

## 8. S3 结论补录（二向箔框架 + 立绘管线全貌）

- 框架职责：① 屏蔽原版 3D 模型（no_portrait 修饰组 priority 255 + blendshape 塌陷 mesh）② 提供纸片平面 mesh `hm_prophet.mesh`(503B) 与 shader `gfx/hmportrait.shader`(alpha-to-coverage)；**立绘贴图与绑定由各 mod 自己做**。
- 总开关 trigger `2d_portrait_trigger`（框架 000_2d_portrait_triggers.txt 聚合各 mod 的 `xxx_portrait_trigger`，占位符防错；新 mod 要么把 trigger 名并入框架，要么走**角色变量 `portrait_locked = flag:xxx`** 通道）。DiscoverTeyvat 走前者（自己的 `DvT_2D_portrait_trigger` + on_game_start 全局变量门槛）。
- 每"角色·外观"最小文件集：① `in_game/gfx/models/props/<前缀>/<code>_NN_diffuse.dds`（**512×512 DXT5 带 alpha**，实测每张 349,680B，149 张=120 基础+29 皮肤）② 同目录放 `hm_prophet.mesh` 副本 + `00_<前缀>.asset`（pdxmesh+entity，贴图路径唯一引用点）③ `common/genes/…_special_accessories_misc.txt`（accessory_genes，每基因族 255 index 上限，6 个 age/gender 槽=该模板）④ `gfx/portraits/accessories/<前缀>_props.txt`（模板→entity，挂 head）⑤ `gfx/portraits/portrait_modifiers/<前缀>_portrait.txt`（dna_modifiers replace gene=模板，weight add=255 & 总 trigger & has_trait=<code>_NN_trait）。
- 生成器 `DvT_2DFoil.py`：扫目录里全部 `*_diffuse.dds` 自动重写上述 ②③④⑤ 四件套（asset/genes/accessories/modifiers），重跑会重排 index → 必须整组重生成。
- 绑定条件用 trait（每外观一个 trait，建角色时 add_trait）。角色本身不需要任何基因 → 与 S1/S2 结论闭合。
- 常见坑：模板叠加勿多图同挂；不要 replace/覆盖框架文件；兼容铁律走框架 API 或上报 trigger。
