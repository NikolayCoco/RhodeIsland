# Generate RI art dds assets matching DvT specs
# DvT format refs: estate/pop 128x128 DXT5; privilege 64x90 DXT5(icon) or DXT1; CI 128x128 DXT5;
# IO icon 112x112 DXT5; IO coa 750x750 DXT5; action 128x128 DXT5; trait 128x128 DXT5;
# text 256x256 DXT5; IO illustration 1080x440 DXT5; event 1080x444 DXT1/DXT5
import os
from PIL import Image

OUT = 'main_menu/gfx'
LOGO = '艺术资源_阵营LOGO'
CLASS = '艺术资源_职业图标'

def save_dds(im, path, fmt='DXT5'):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    # convert to RGBA if needed
    im = im.convert('RGBA')
    im.save(path, format='DDS', pixel_format=fmt)

def contain(src, size, scale=None):
    """fit src into size canvas (transparent), no distortion"""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    im = Image.open(src).convert('RGBA')
    if scale:
        im = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    else:
        im.thumbnail((size[0], size[1]), Image.LANCZOS)
    canvas.paste(im, ((size[0] - im.width) // 2, (size[1] - im.height) // 2), im)
    return canvas

def logo(name, sub='国家'):
    return os.path.join(LOGO, sub, name)

def class_logo(prof):
    d = os.path.join(CLASS, prof)
    for f in os.listdir(d):
        if '大图' in f and f.endswith('.png'):
            return os.path.join(d, f)
    return None

PROF_MAP = {  # Chinese profession -> RI trait suffix used in files
    '先锋': 'vanguard', '近卫': 'guard', '重装': 'defender', '狙击': 'sniper',
    '术师': 'caster', '医疗': 'medic', '辅助': 'supporter', '特种': 'specialist'
}
# nation: file name in 国家 folder
NATIONS = ['东', '乌萨斯', '伊比利亚', '卡西米尔', '叙拉古', '哥伦比亚', '拉特兰', '炎',
           '玻利瓦尔', '米诺斯', '维多利亚', '莱塔尼亚', '萨尔贡', '萨米', '谢拉格', '阿戈尔',
           '雷姆必拓', '罗德岛', '卡兹戴尔']
# belong trait code names (maps.js BELONG keys)
NATION_CODE = {
    '东': 'Higashi', '乌萨斯': 'Ursus', '伊比利亚': 'Iberia', '卡西米尔': 'Kazimierz',
    '叙拉古': 'Siracusa', '哥伦比亚': 'Columbia', '拉特兰': 'Laterano', '炎': 'Yan',
    '玻利瓦尔': 'Bolivar', '米诺斯': 'Minos', '维多利亚': 'Victoria', '莱塔尼亚': 'Leithanien',
    '萨尔贡': 'Sargon', '萨米': 'Sami', '谢拉格': 'Kjerag', '阿戈尔': 'Aegir',
    '雷姆必拓': 'RimBilliton', '罗德岛': 'RhodesIsland', '卡兹戴尔': 'Kazdel'
}

made = []

# ============ 1. IO icon + coa (Rhodes Island logo) ============
io_src = logo('Logo_罗德岛.png')
save_dds(contain(io_src, (112, 112)), os.path.join(OUT, 'interface/icons/international_organizations/RI_rhodes_IO.dds'))
made.append('IO icon 112x112')
save_dds(contain(io_src, (750, 750)), os.path.join(OUT, 'interface/icons/international_organizations/RI_rhodes_IO_coa.dds'))
made.append('IO coa 750x750')

# ============ 2. CI icons: copy DvT files ============
dv_ci = 'C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/DiscoverTeyvat/main_menu/gfx/interface/icons/character_interactions'
import shutil
ci_map = {
    'DvT_CI_can_marry.dds': 'RI_CI_can_marry.dds',
    'DvT_CI_cannot_marry.dds': 'RI_CI_cannot_marry.dds',
    'DvT_CI_Ruler.dds': 'RI_CI_Ruler.dds',
    'DvT_CI_Subject_Ruler.dds': 'RI_CI_Subject_Ruler.dds'
}
for s, d in ci_map.items():
    src = os.path.join(dv_ci, s)
    dst = os.path.join(OUT, 'interface/icons/character_interactions', d)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copyfile(src, dst)
    made.append('CI ' + d)

# ============ 3. privilege icons 64x90 (8 classes) ============
for prof_cn, key in PROF_MAP.items():
    src = class_logo(prof_cn)
    if not src:
        print('!! no class logo', prof_cn); continue
    im = Image.open(src).convert('RGBA')
    # privilege is 64x90 vertical; put logo ~60px tall centered
    canvas = Image.new('RGBA', (64, 90), (0, 0, 0, 0))
    im.thumbnail((60, 60), Image.LANCZOS)
    canvas.paste(im, ((64 - im.width) // 2, (90 - im.height) // 2), im)
    save_dds(canvas, os.path.join(OUT, 'interface/icons/privileges/ri_estate_' + key + '.dds'))
    made.append('privilege ' + key)

# ============ 4. trait icons 128x128: 8 classes ============
for prof_cn, key in PROF_MAP.items():
    src = class_logo(prof_cn)
    if not src: continue
    save_dds(contain(src, (128, 128)), os.path.join(OUT, 'interface/icons/traits/RI_' + key + '_trait.dds'))
    made.append('class trait ' + key)

# ============ 5. belong nation trait icons 128x128 ============
for n in NATIONS:
    src = logo('Logo_' + n + '.png')
    code = NATION_CODE[n]
    if not os.path.exists(src):
        print('!! no nation logo', n); continue
    save_dds(contain(src, (128, 128)), os.path.join(OUT, 'interface/icons/traits/RI_belong_' + code + '_trait.dds'))
    made.append('nation trait ' + n)

# ============ 6. IO illustration 1080x440 (logo on black) ============
def on_black(src, size, logo_scale):
    canvas = Image.new('RGB', size, (0, 0, 0))
    im = Image.open(src).convert('RGBA')
    im.thumbnail((int(size[0] * logo_scale), int(size[1] * logo_scale)), Image.LANCZOS)
    canvas.paste(im, ((size[0] - im.width) // 2, (size[1] - im.height) // 2), im)
    return canvas

save_dds(on_black(io_src, (1080, 440), 0.62),
         os.path.join(OUT, 'interface/illustrations/international_organization_types/RI_rhodes_IO.dds'))
made.append('IO illustration 1080x440')

# ============ 7. event pictures 1080x444 per nation ============
for n in NATIONS:
    src = logo('Logo_' + n + '.png')
    if not os.path.exists(src): continue
    save_dds(on_black(src, (1080, 444), 0.55), os.path.join(OUT, 'event_pictures/RI_' + NATION_CODE[n] + '.dds'))
    made.append('event pic ' + n)

print('MADE:', len(made))
for m in made:
    print(' ', m)
