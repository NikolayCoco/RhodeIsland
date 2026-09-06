# 《从零做一个 DvT 框架二游 mod》实操手册（可照着做）

> 用法：按步骤走。每步 =「**在哪个路径建什么文件** → **填哪段模板** → **把占位符替换成你新游戏的内容** → **进游戏验证什么**」。
> 模板里 `<<ALL_CAPS>>` 是占位符；`[RI]` 标注罗德岛实例（可参照/直接抄改）。所有路径相对 mod 根目录。
> 前提：复制一份 DvT 作骨架；依赖「二向箔 / 2D Portrait Framework」。

---

## 第〇步：先定一组全局变量（全文统一）

| 占位符 | 含义 | 罗德岛实例 |
|---|---|---|
| `<<PREFIX>>` | 所有文件/id 前缀 | `RI` (`RI_rhodes`, `RI_create_operator`) |
| `<<GAME>>` | 游戏名 | `罗德岛` (Arknights) |
| `<<GFX_TAG>>` | 文化/gfx 标签 | `terra` (`terra_gfx`) |
| `<<IO_TAG>>` | 国际组织 id | `RI_rhodes_IO` |
| `<<ESTATE>>` | 阶层 id | `ri_estate` |
| `<<POP>>` | pop 类型 id | `ri_pop` |
| `<<BUILDING>>` | 建筑 id | `RI_rhodes_building` |
| `<<MAIN_COLOR>>` | 主色 | `RI_main_color` |

---

## 第壹步：抓角色名单 → 主表 TSV

采集列（罗德岛字段）：
```
idx code cn en charId rarity star ability prof(职业) branch(分支) belong(国家/阵营) surname nation org team gender origin race bday
```
- **要分清**：`belong`（国家大类）/ `org`（组织）/ `team`（队）。**王朝 id 用 `org`/`team` 的 English 名**
  （如 `nameL_SWEEP`），不是 `belong`（`nameL` 值 ≠ `belong` 值）。
- 每个角色分配：`code`、`nameF`(名)、`nameL`(王朝/姓)、`culture_key`、`profession`、`belong`、
  `female_bool`、`ability_level`、`age`、`immortal`。
- 顺带整理 logo：阵营/国家 logo、职业图标、干员立绘。

---

## 第贰步：文化组 + 种族

**2a.** `in_game/common/culture_groups/<<PREFIX>>_culture_groups.txt`
```
<<GFX_TAG>>_group = { }
```
> [RI] `terra_group = { }`

**2b.** `in_game/common/cultures/<<PREFIX>>_race_cultures.txt` —— 每个种族一个块
```
<<GFX_TAG>>_<race>_culture = {
	language = common_language
	color = <<MAIN_COLOR>>
	tags = { <<GFX_TAG>>_gfx european_gfx }
	culture_groups = { <<GFX_TAG>>_group }
	opinions = { }
}
```
> ⚠️ **key 必须带 `<name>_culture` 后缀**。描述写在文化**组**的 `_group_desc`，文化本身**没有** desc。
> [RI] `terra_savra_culture`、`terra_sarkaz_culture` …

---

## 第叁步：角色构建器 + 每个角色块（单文件）

`in_game/common/scripted_effects/<<PREFIX>>_create_character.txt`（**构建器 + 所有 `_<code>` 块，一个文件，对齐 DvT**）

**3a. 构建器** `<<PREFIX>>_create_operator`：
```
<<PREFIX>>_create_operator = {
	create_character = {
		first_name = $nameF$
		last_name  = $nameL$
		culture = culture:$culture_key$          # 必须 $culture_key$！$culture$ 是保留字会崩
		age = $age$
		estate = estate_type:<<ESTATE>>
		adm = { value = { 0 5 } add = $ability_level$ }
		dip = { value = { 0 5 } add = $ability_level$ }
		mil = { value = { 0 5 } add = $ability_level$ }
		female = $female_bool$
		if = { limit = { $immortal$ = yes }
			add_character_modifier = { modifier = <<PREFIX>>_character_base_modifier_immortal years = -1 mode = add_and_extend } }
		else = { add_character_modifier = { modifier = <<PREFIX>>_character_base_modifier years = -1 mode = add_and_extend } }
		remove_traits_of_category = ruler
		add_trait = trait:<<PREFIX>>_$code$_01_trait
		add_trait = trait:<<PREFIX>>_$code$_01_trait_leader
		add_trait = trait:<<PREFIX>>_$profession$_trait
		if = { limit = { NOT = { $belong$ = none } } add_trait = trait:<<PREFIX>>_belong_$belong$_trait }
		if = { limit = { has_dynasty = no }
			if   = { limit = { exists = dynasty:$nameL$ } change_dynasty = dynasty:$nameL$ }
			else = { found_dynasty = $nameL$ }   # 否则同名→角色无王朝
		}
		save_scope_as = target_character
	}
	random_owned_location = { limit = { is_capital = yes }
		add_pop = { type = pop_type:<<POP>> size = 0.001 religion = scope:actor.religion culture = culture:$culture_key$ } }
	scope:actor.ruler = { save_scope_as = target_second_character }   # ★必须在 trigger 之前决定第二立绘框
	trigger_event_non_silently = { id = <<PREFIX>>_character_events.1 }
	add_to_global_variable_list = { name = <<PREFIX>>_operators_created_list target = scope:target_character }
}
```

**3b. 每角色一块**（把 `code/nameF/nameL/culture_key/...` 换成该角色值）：
```
<<PREFIX>>_create_operator_<code> = {
	<<PREFIX>>_create_operator = {
		code = <code>
		culture_key = <<GFX_TAG>>_<race>_culture
		nameF = nameF_<code>
		nameL = nameL_<belong>
		age = <n>
		estate = estate_type:<<ESTATE>>
		profession = <profession>
		belong = <belong>
		female_bool = yes/no
		ability_level = <n>
	}
}
```
> [RI] `RI_create_operator_c12fce`（431 个 + 1 个 `random` 随机块）。**不要拆成 `operators` 独立文件**，就放这一个文件里。

---

## 第肆步：阶层 + 特权

**4a.** `in_game/common/estates/<<PREFIX>>_estate.txt`
```
<<ESTATE>> = {
	color = <<MAIN_COLOR>>
	power_per_pop = 68
	tax_per_pop = 648
	rival = 0
	alliance = 0
	revolt_court_language = common_language
	characters_have_dynasty = never
	bank = yes
	satisfaction = { ... }        # 效果 = 名义值 × (满意度-0.5)。不满(<0.5)会反向！
	high_power = { }
	low_power = { }
	power = { ... }               # 按势力份额缩放
}
```
> [RI] `power = { global_disease_resistance = 0.1 }`；`satisfaction = { monthly_rebel_growth = -0.1 }`。
> 减叛乱键 = `monthly_rebel_growth`（country 范畴）；vanilla 最强 `-0.05`。病抗键 = `global_disease_resistance`。

**4b.** `in_game/common/estate_privileges/<<PREFIX>>_estate_privileges.txt`
```
<<PREFIX>>_estate_base = {
	estate = <<ESTATE>>
	potential = { }  allow = { }  can_revoke = { }
	country_modifier = {
		<<PREFIX>>_estate_target_satisfaction = 0.2
		global_<<PREFIX>>_estate_power = 1.0
		<通用国家加成…>
	}
}
# 每职业一个
<<PREFIX>>_estate_<class> = {
	estate = <<ESTATE>>
	potential = { has_estate_privilege = estate_privilege:<<PREFIX>>_estate_base }
	allow = { any_character = { has_trait = <<PREFIX>>_<class>_trait } }
	can_revoke = { }
	country_modifier = { <该职业加成…> }
}
```
> modifier 定义的配套文件 `main_menu/common/modifier_type_definitions/<<PREFIX>>_estate_modifier_types.txt`：
> `<<PREFIX>>_estate_target_satisfaction` / `global_<<PREFIX>>_estate_power` / `local_<<PREFIX>>_estate_power`（category=country）。

---

## 第伍步：特质 + 静态修正

**5a.** `in_game/common/traits/`：
`<<PREFIX>>_<code>_trait`、`<<PREFIX>>_<code>_trait_leader`、`<<PREFIX>>_<profession>_trait`、`<<PREFIX>>_belong_<belong>_trait`。

**5b.** `main_menu/common/static_modifiers/<<PREFIX>>_character_modifier.txt`：
```
<<PREFIX>>_character_base_modifier = {
	game_data = { category = character }
	ignore_gender_block_cabinet = yes
	ignore_gender_block_leader = yes
	blocked_from_marriage = yes
	character_cabinet_efficiency = 0.2
}
<<PREFIX>>_character_base_modifier_immortal = { ... is_immortal = yes ... }
<<PREFIX>>_character_base_modifier_marriage = { ... }
<<PREFIX>>_character_base_modifier_marriage_immortal = { ... }
```

---

## 第陆步：建筑 + 国际组织

**6a.** `in_game/common/building_types/<<PREFIX>>_building_type.txt`
```
<<BUILDING>> = {
	pop_type = <<POP>>
	category = government_category
	max_levels = 1
	employment_size = <<PREFIX>>_employment
	location_potential = { }  country_potential = { is_ai = no }
	allow = { OR = { is_capital = yes  owner = { any_owned_location = { is_capital = yes has_building = building_type:<<BUILDING>> } } } }
	modifier = { local_disease_resistance = 0.35 local_monthly_prosperity = 0.001 local_devastation_recovery = 0.01 local_<<PREFIX>>_estate_power = 0.5 }
	capital_country_modifier = { <<PREFIX>>_estate_target_satisfaction = 0.05 global_<<PREFIX>>_estate_power = 0.5
		global_disease_resistance = 0.1 global_monthly_prosperity = 0.001 global_devastation_recovery = 0.005 }
	unique_production_methods = { <<PREFIX>>_maintenance = { tools = 0.01 category = building_maintenance } }
}
```

**6b.** `in_game/common/international_organizations/<<PREFIX>>_IO.txt`
```
<<IO_TAG>> = {
	has_target = no  unique = yes  has_leader_country = no
	create_visible_trigger = { always = no }   invite_visible_trigger = { always = no }
	auto_disband_trigger = { always = no }
	join_defensive_wars_always = { always = no }  join_offensive_wars_always = { always = no }
	can_join_trigger = { always = no }
	modifier = { <<PREFIX>>_estate_target_satisfaction = 0.05 global_<<PREFIX>>_estate_power = 0.5
		global_disease_resistance = 0.15 global_monthly_prosperity = 0.001 global_devastation_recovery = 0.005 }
	monthly_effect = { <自动把建了首都建筑的国家纳入组织…> }
}
```

---

## 第柒步：事件

`in_game/events/<<PREFIX>>_character_events.txt`（建号事件）：
```
namespace = <<PREFIX>>_character_events
<<PREFIX>>_character_events.1 = {
	type = country_event
	title = <<PREFIX>>_character_events.1.title
	desc = {
		first_valid = {
			triggered_desc = { desc = <<PREFIX>>_character_events.1.desc
				trigger = { scope:target_character = { age_in_years >= 16 has_character_modifier = <<PREFIX>>_character_base_modifier } } }
			triggered_desc = { desc = <<PREFIX>>_character_events.1.desc_immortal
				trigger = { scope:target_character = { age_in_years >= 16 has_character_modifier = <<PREFIX>>_character_base_modifier_immortal } } }
			triggered_desc = { desc = <<PREFIX>>_character_events.1.desc_child
				trigger = { scope:target_character = { age_in_years < 16 } } }
		}
	}
	trigger = { }
	# 事件窗口立绘（二向箔）：
	immediate = {
		event_illustration_poptype_effect = { foreground = pop_type:<<POP>> background = pop_type:<<POP>> }
	}
	<option 们…>
}
```
> [RI] desc 按成年/长生/未成年分别给 `target_character`（第一框）+ `target_second_character`（第二框）。

---

## 第捌步：图文化类型 + pop 图标 + 图标

**8a.** `in_game/gfx/graphical_culture_types/<<PREFIX>>_gfx.txt`
```
<<GFX_TAG>>_gfx = { priority = 1000 culture_tag = <<GFX_TAG>>_gfx }
```

**8b. ★ pop 图标（默认图标根源）**：建
`loading_screen/gfx/interface/graphical_cultures/<<GFX_TAG>>_gfx/pops/<<POP>>.dds`
（罗德岛把 `ri_pop.dds` 放 `terra_gfx/pops/` 和 `european_gfx/pops/` 各一份）。**不要只放通用 `icons/pops/`。**
> DDS：显示图标**带 mip 链**（128²→m8、256²→m9），否则退回默认。

**8c.** 图标：阶层 `ri_estate.dds`、行动的寻访/招聘图标、8 职业图标、文图标 → `main_menu/gfx/interface/icons/` + `gui/shared/<<PREFIX>>_icons.gui` 的 texticon 绑定。

---

## 第玖步：王朝 COA（指定 logo）

**9a.** `main_menu/common/coat_of_arms/coat_of_arms/<<PREFIX>>_pre_scripted_dynasties.txt`
```
nameL_<id> = {
	pattern = "pattern_solid.dds"
	color1 = "black"  color2 = "black"       # 兜底场；特殊logo改色（DKZ=white, SEES=red）
	textured_emblem = { texture = "te_coa_<id>.dds" }
}
```
> **`nameL_<id>` 必须精确等于建号时 `found_dynasty = nameL_<id>` 的王朝 id**（从 loc 的 `nameL_<id>` 读，不是 belong）。
> 无王朝引用的孤儿 logo 也可先建 def（无害），王朝 id 自己起英文名（`nameL_KazdelMC`）。

**9b.** 徽章贴图 `main_menu/gfx/coat_of_arms/textured_emblems/te_coa_<id>.dds`：**384×256，DXT5 可被接受**。
- 白 logo（透明底）→ **黑底** contain 居中。
- 彩色/多色 logo → 用衬托它的底色（DKZ 用白底，SEES 红底黑标整张 cover 铺满）。
- 宽 logo 会被宽度限制；`<id>` 用小写（`nameL_RhodesIsland` → `te_coa_rhodesisland.dds`）。

---

## 第拾步：本地化（按语义分类，BOM）

`main_menu/localization/{english,simp_chinese}/<<PREFIX>>_<category>_l_<lang>.yml`
- 类别：`character` / `culture` / `trait` / `estate` / `IO` / `building` / `event`。
- **映射**：角色名+传记+王朝名→`character`；种族→`culture`；特质→`trait`。**别堆进一个大文件**。
```
l_simp_chinese:
 <<GFX_TAG>>_group: "<<游戏世界名>>"
 <<GFX_TAG>>_group_desc: "…"
 <<GFX_TAG>>_<race>_culture: "<<种名>>"
 <<GFX_TAG>>_<race>_culture_desc: "…"
 nameL_<id>: "<<王朝名>>"
```
> **必须 UTF-8 BOM**（`EF BB BF`）。`edit` 工具会剥 BOM → 用 python `utf-8-sig` 重写补回。

---

## 第拾壹步：打包发布

- `.metadata/intro.txt`（简介）+ `metadata.json`：`name/id/version/…/tags`，`"picture": "thumbnail.png"` 字段，
  配套 `thumbnail.png` + 截图（可选）。
- 依赖声明：`2DPortraitFramework`。

---

## 附：踩坑速查

| 现象 | 原因 / 修法 |
|---|---|
| loc 中文乱码 | 没 BOM → python `utf-8-sig` 补 BOM |
| `Invalid culture` / `culture was null` | `culture` 保留字 → `culture_key` |
| 文化无效 | key 必须 `_culture` 后缀 |
| 角色无王朝 | `found_dynasty` 同名失败 → 加 `exists=dynasty:$nameL$` 分支 |
| 事件两立绘框没生效 | `target_second_character` 要在 trigger **前**设 |
| 建筑 pop 图标白板 | 缺 `graphical_cultures/<gfx>/pops/<pop>.dds` |
| 小图标默认 | DDS 要 mip + 128²/256² |
| COA 不显示 | def key≠王朝id；或贴图未 384×256 |
| 显示名≠王朝id | `nameL_YanSui`显示「岁」但 logo 是「炎-岁」→ override 映射 |
| 王朝归属 | 用 `org/team`（`nameL_SWEEP`），不是 `belong` |

---

## 快速核验清单（每做完一块打勾）

- [ ] 文化组/种族名+描述在游戏能看
- [ ] 建角色→王朝正确（新建/同名加入）
- [ ] 事件窗口显示两个立绘框
- [ ] 建筑 pop 图标不是默认
- [ ] 阶层修正（势力/满意）生效
- [ ] 王朝 COA 是指定 logo
- [ ] IO 名称正确
