from PIL import Image
import os
src = '/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.dTQYd9BCwO/app-composite.png'
im = Image.open(src)
print(im.size)
d = '/Users/rebui/work/strata-wt2/.vrcrop'
os.makedirs(d, exist_ok=True)
crops = {
    'eff': (1281, 60, 1600, 470),
    'ruler': (0, 595, 1600, 660),
    'rows': (0, 650, 900, 900),
    'toolbar': (0, 0, 1600, 70),
    'proj': (0, 70, 281, 600),
    'viewer': (470, 180, 1140, 600),
}
for k, b in crops.items():
    w = b[2] - b[0]
    h = b[3] - b[1]
    s = 3 if w < 500 else 2
    im.crop(b).resize((w * s, h * s), Image.LANCZOS).save(d + '/' + k + '.png')
print('ok')
