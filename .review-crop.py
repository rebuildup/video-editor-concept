from PIL import Image

src = "/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.anxIQ2z6mx/app-review.png"
im = Image.open(src)
print(im.size)
out = "/Users/rebui/work/strata-wt2/.review-c1.png"
im.crop((600, 690, 1000, 860)).resize((1600, 680)).save(out)
im.crop((1320, 60, 1600, 520)).resize((840, 1380)).save(
    "/Users/rebui/work/strata-wt2/.review-c2.png"
)
im.crop((0, 60, 300, 680)).resize((900, 1860)).save(
    "/Users/rebui/work/strata-wt2/.review-c3.png"
)
print("ok")
