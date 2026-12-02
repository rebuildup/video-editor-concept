from PIL import Image
src='/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.E6ppaQQB83/app-composite.png'
im = Image.open(src)
print(im.size)
regions = {
 'right_panel': (1280, 100, 1600, 440),
 'timeline_ruler': (200, 615, 1600, 730),
 'timeline_left': (0, 615, 700, 900),
 'toolbar': (0, 30, 520, 68),
 'viewer': (520, 190, 1040, 490),
 'project': (0, 100, 280, 360),
 'timeline_right': (1250, 615, 1600, 900),
}
for k,(a,b,c,d) in regions.items():
    im.crop((a,b,c,d)).resize(((c-a)*2,(d-b)*2), Image.LANCZOS).save('/Users/rebui/work/strata-wt/.review-crop-%s.png'%k)
print('ok')
