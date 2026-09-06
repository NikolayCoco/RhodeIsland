from PIL import Image
import os
pairs = [
    ('main_menu/gfx/interface/icons/international_organizations/RI_rhodes_IO.dds', 'prev_ioicon'),
    ('main_menu/gfx/interface/icons/traits/RI_belong_RhodesIsland_trait.dds', 'prev_nattrait'),
    ('main_menu/gfx/interface/illustrations/international_organization_types/RI_rhodes_IO.dds', 'prev_ioillu'),
    ('main_menu/gfx/event_pictures/RI_Yan.dds', 'prev_event_yan'),
    ('main_menu/gfx/interface/icons/privileges/ri_estate_guard.dds', 'prev_priv_guard'),
    ('main_menu/gfx/interface/icons/traits/RI_guard_trait.dds', 'prev_classtrait'),
]
os.makedirs('临时文件/preview', exist_ok=True)
for p, n in pairs:
    im = Image.open(p).convert('RGBA')
    # paste onto checkered/gray to see transparency
    bg = Image.new('RGBA', im.size, (90, 90, 90, 255))
    bg.alpha_composite(im)
    out = '临时文件/preview/' + n + '.png'
    if im.size[0] > 500:
        bg.thumbnail((540, 540))
    bg.save(out)
    print('saved', out, im.size)
