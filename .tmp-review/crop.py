import sys
from PIL import Image

src = "/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.SiGflObeeT/app-composite.png"
out = "/Users/rebui/work/strata-wt2/.tmp-review/"
im = Image.open(src)
print("size", im.size)

regions = {
    "right-panel": (1270, 95, 1615, 600),
    "timeline": (0, 600, 1615, 920),
    "viewer": (280, 95, 1280, 600),
    "toolbar": (0, 0, 1615, 100),
    "project": (0, 95, 285, 600),
}
for name, box in regions.items():
    c = im.crop(box)
    scale = 2 if max(c.size) < 800 else 1
    c = c.resize((c.width * scale, c.height * scale), Image.LANCZOS)
    c.save(out + name + ".png")
    print(name, box, c.size)
