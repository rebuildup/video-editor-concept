from PIL import Image
import os
d = '/Users/rebui/work/strata-wt2/.tmp-review'
os.makedirs(d, exist_ok=True)
p = '/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.BgzhML7NJf/app-animate.png'
im = Image.open(p)
print(im.size)
im.crop((0, 30, 470, 70)).resize((470 * 3, 40 * 3), Image.LANCZOS).save(d + '/tb.png')
im.crop((1280, 90, 1600, 250)).resize((320 * 3, 160 * 3), Image.LANCZOS).save(d + '/rt.png')
im.crop((120, 560, 900, 900)).resize((780 * 2, 340 * 2), Image.LANCZOS).save(d + '/gr.png')
im.crop((0, 530, 1600, 640)).save(d + '/rul.png')
