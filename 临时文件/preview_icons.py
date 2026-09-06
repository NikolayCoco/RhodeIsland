from PIL import Image
import os

dv = 'C:/Users/MicHB/Documents/Paradox Interactive/Europa Universalis V/mod/DiscoverTeyvat/main_menu/gfx/interface/icons'
out = '临时文件/preview'
os.makedirs(out, exist_ok=True)

# DvT trait icon
for f in ['traits/DvT_anemo_trait.dds', 'traits/DvT_Mondstadt_trait.dds', 'privileges/vision_estate_anemo.dds', 'international_organizations/DvT_adventurer_guild_IO.dds', 'international_organizations/action/AG_Pay_30.dds', 'character_interactions/DvT_CI_Ruler.dds', 'text/DvT_Mondstadt.dds']:
    try:
        im = Image.open(os.path.join(dv, f))
        im.load()
        name = os.path.basename(f).replace('.dds', '.png')
        im.save(os.path.join(out, 'dv_' + name))
        print('saved dv_' + name, im.size, im.mode)
    except Exception as e:
        print('ERR', f, e)

# our class big icons
import pathlib
ri = pathlib.Path('艺术资源_职业图标')
for d in ['近卫', '术师']:
    for f in os.listdir(ri / d):
        if '大图' in f:
            im = Image.open(ri / d / f)
            im.save(os.path.join(out, 'ri_' + d + '.png'))
            print('saved ri_' + d, im.size, im.mode)
