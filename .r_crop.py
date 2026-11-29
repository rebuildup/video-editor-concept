from PIL import Image

SRC = "/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.PQv26PaxGg/app-composite.png"
im = Image.open(SRC)
print(im.size)
D = "/Users/rebui/work/strata-wt2/"
im.crop((0, 600, 900, 938)).resize((1800, 676)).save(D + ".r_tlleft.png")
im.crop((200, 600, 1600, 700)).resize((2100, 150)).save(D + ".r_ruler.png")
im.crop((1280, 90, 1600, 470)).resize((960, 1140)).save(D + ".r_eff.png")
im.crop((1400, 120, 1600, 250)).resize((1200, 780)).save(D + ".r_src.png")
im.crop((0, 60, 290, 600)).resize((580, 1080)).save(D + ".r_proj.png")
im.crop((0, 0, 1600, 100)).resize((2400, 150)).save(D + ".r_top.png")
print("ok")
