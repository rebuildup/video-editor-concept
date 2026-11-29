from PIL import Image

p = '/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.NxkCwrX2xs/app-review.png'
im = Image.open(p)
print(im.size)
im.crop((0, 25, 520, 70)).resize((1560, 135)).save('/Users/rebui/work/strata-wt2/.tmp_toolbar.png')
im.crop((0, 700, 1600, 860)).resize((1600, 160)).save('/Users/rebui/work/strata-wt2/.tmp_timeline.png')
im.crop((1320, 60, 1600, 540)).resize((840, 1440)).save('/Users/rebui/work/strata-wt2/.tmp_right.png')
im.crop((280, 70, 1320, 690)).resize((1300, 775)).save('/Users/rebui/work/strata-wt2/.tmp_viewer.png')
print('ok')
