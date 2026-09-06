# -*- coding: utf-8 -*-
# 泰拉种族 -> culture 完整生成器
import csv, os, re, collections

R = r'C:\Users\MicHB\Documents\Paradox Interactive\Europa Universalis V\mod\RhodeIsland'
TSV = os.path.join(R, '临时文件', '干员总表_v8_实装431.tsv')

RACE = {  # 种族 -> (kye后缀, 中文名, 英文名, 简述)
 '菲林': ('feline','菲林','Feline','感官敏锐、多生尖耳长尾，泰拉分布最广的种族之一。'),
 '黎博利': ('liberi','黎博利','Liberi','源于鸟类的种族，常散居各地，以敏锐与迁徙著称。'),
 '萨卡兹': ('sarkaz','萨卡兹','Sarkaz','古老而多分支的种族，背负漫长沉重的历史。'),
 '沃尔珀': ('vulpo','沃尔珀','Vulpo','反应与柔韧俱佳，善于侦察与感知危险。'),
 '鲁珀': ('lupo','鲁珀','Lupo','源于犬类的种族，多为群居，嗅觉与警觉出众。'),
 '库兰塔': ('kuranta','库兰塔','Kuranta','源于马类的种族，体格健壮，素有习武传统。'),
 '佩洛': ('perro','佩洛','Perro','源于犬类的种族，忠诚热诚，遍布泰拉各地。'),
 '阿戈尔': ('aegir','阿戈尔','Aegir','亲近水体的种族，拥有领先泰拉的科技文化。'),
 '札拉克': ('zalak','札拉克','Zalak','源于鼠类的种族，听觉灵敏，常任信使。'),
 '卡特斯': ('cautus','卡特斯','Cautus','源于兔类的种族，长耳善听，多聚居于雷姆必拓。'),
 '乌萨斯': ('ursus','乌萨斯','Ursus','源于熊类的种族，身形高大，体格强健。'),
 '卡普里尼': ('caprinae','卡普里尼','Caprinae','源于羊类的种族，擅长源石技艺。'),
 '萨科塔': ('sankta','萨科塔','Sankta','头顶光环、拥有共感能力的种族。'),
 '丰蹄': ('fortuna','丰蹄','Fortuna','源于牛类的种族，多居平原，勤劳坚韧。'),
 '埃拉菲亚': ('elafia','埃拉菲亚','Elafia','源于鹿类的种族，多分布林地与极北。'),
 '斐迪亚': ('fedia','斐迪亚','Fedia','具鳞尾尖耳的种族，身形高挑。'),
 '瓦伊凡': ('vouivre','瓦伊凡','Vouivre','源于飞龙的种族，外貌与德拉克相似。'),
 '萨弗拉': ('savra','萨弗拉','Savra','源于爬行类的种族，多以族群聚居。'),
 '鬼': ('oni','鬼','Oni','源于鬼族的种族，多居东国，体魄强健。'),
 '阿纳缇': ('anaty','阿纳缇','Anaty','善走山地，多居山区。'),
 '杜林': ('dulin','杜林','Dulin','体型矮小，拥有先进的地下城邦科技。'),
 '阿达克利斯': ('archosauria','阿达克利斯','Archosauria','多居雨林，善水中行动。'),
 '龙': ('dragon','龙','Dragon','源自东方神话的龙族血脉。'),
 '瑞柏巴': ('rebbah','瑞柏巴','Rebbah','来源于鬣狗的种族，常以族群聚居。'),
 '德拉克': ('draco','德拉克','Draco','源自西方巨龙的种族，华丽而有角。'),
 '麒麟': ('qilin','麒麟','Qilin','源自东方神兽的种族。'),
 '精灵': ('elf','精灵','Elf','容貌不易衰老、体质对源石敏感的特殊种族。'),
 '阿斯兰': ('aslan','阿斯兰','Aslan','源于狮类的种族，多居高位的贵族。'),
 '阿纳萨': ('anasa','阿纳萨','Anasa','东行的萨卡兹分支，游荡于荒野。'),
 '安努拉': ('anura','安努拉','Anura','源于蛙类的种族，多居潮湿之地。'),
 '塞拉托': ('cerato','塞拉托','Cerato','源于角龙的种族，体格强健。'),
 '匹特拉姆': ('petram','匹特拉姆','Petram','源于岩龟的种族，坚韧沉稳。'),
 '曼提柯': ('manticore','曼提柯','Manticore','出于荒漠的种族，身形精悍。'),
 '皮洛萨': ('pilosa','皮洛萨','Pilosa','源于食蚁目的种族。'),
 '依特拉': ('itra','依特拉','Itra','多居寒冷高原，外表与羊鹿马相似。'),
}
KEY2RACE = {v[0]: k for k, v in RACE.items()}
UNKNOWN = {'未公开','未知','机械','未录入','不明','未知（疑似黎博利）','佩洛兽亲（据称）','因经纪公司要求不公开','长身人（自称）','半身人（自称）','矮人（自称）','卡特斯/奇美拉'}

# 读 code->race
code_race = {}
with open(TSV, encoding='utf-8') as f:
    for row in csv.DictReader(f, delimiter='\t'):
        c = (row.get('code') or '').strip()
        if c: code_race[c] = (row.get('race') or '').strip()

# 用到的种族
used = collections.Counter()
for c, r in code_race.items():
    if r in RACE: used[r] += 1
print('用到的种族数:', len(used))

# 1) 文化定义（只写用到的）
defs = []
for r in used:
    key = RACE[r][0]
    defs.append('terra_%s = {\n\tlanguage = common_language\n\tcolor = RI_main_color\n\ttags = { terra_gfx }\n\tculture_groups = { terra_group }\n}' % key)
defp = os.path.join(R,'in_game','common','cultures','RI_race_cultures.txt')
open(defp,'w',encoding='utf-8').write('\n\n'.join(defs)+'\n')
print('wrote defs:', defp, len(defs))

# 2) 本地化（BOM）
zh = ['l_simp_chinese:']; en = ['l_english:']
for r in used:
    key, cnname, enname, desc = RACE[r]
    zh.append(' terra_%s: "%s"' % (key, cnname))
    zh.append(' terra_%s_desc: "%s"' % (key, desc))
    en.append(' terra_%s: "%s"' % (key, enname))
    en.append(' terra_%s_desc: "%s"' % (key, desc))
open(os.path.join(R,'main_menu','localization','simp_chinese','RI_race_l_simp_chinese.yml'),'w',encoding='utf-8-sig').write('\n'.join(zh)+'\n')
open(os.path.join(R,'main_menu','localization','english','RI_race_l_english.yml'),'w',encoding='utf-8-sig').write('\n'.join(en)+'\n')
print('wrote loc zh/en')

# 3) 给每个 per-operator 插入 culture = terra_<key>
opp = os.path.join(R,'in_game','common','scripted_effects','RI_operators.txt')
t = open(opp, encoding='utf-8').read()
orig = t
n_ins = 0
for c, r in code_race.items():
    key = RACE[r][0] if r in RACE else None
    cult = ('terra_'+key) if key else 'terra_culture'
    pat = re.compile(r'([ \t]*)code\s*=\s*%s\n' % re.escape(c))
    m = pat.search(t)
    if m:
        indent = m.group(1)
        t = t[:m.end()] + indent + 'culture = ' + cult + '\n' + t[m.end():]
        n_ins += 1
    else:
        print('MISS insert for code', c)
open(opp,'w',encoding='utf-8').write(t)
print('inserted culture lines:', n_ins)

# 4) 改 create_operator: culture = culture:$culture$
cp = os.path.join(R,'in_game','common','scripted_effects','RI_create_character.txt')
ct = open(cp, encoding='utf-8').read()
ct = ct.replace('culture = culture:terra_culture', 'culture = culture:$culture$', 1)
open(cp,'w',encoding='utf-8').write(ct)
print('create_operator culture -> $culture$')
print('DONE')
