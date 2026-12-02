from PIL import Image
src = '/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.E6ppaQQB83/app-finish.png'
im = Image.open(src)
print(im.size)
regions = {
    'toolbar': (0, 30, 560, 68),
    'bottom': (0, 690, 1600, 900),
    'right': (1290, 60, 1600, 240),
    'project': (0, 90, 290, 340),
    'viewer': (500, 90, 1040, 560),
}
for k, box in regions.items():
    a, b, c, d = box
    im.crop((a, b, c, d)).resize((int((c - a) * 2.2), int((d - b) * 2.2)), Image.LANCZOS).save('/Users/rebui/work/strata-wt/.r2-' + k + '.png')
print('ok')
