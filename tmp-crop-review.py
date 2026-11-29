from PIL import Image
im = Image.open('/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.bozkAZMWES/app-review.png')
print(im.size)
im.crop((1320, 80, 1600, 520)).resize((280*3, 440*3), Image.LANCZOS).save('/tmp/right_panel.png')
im.crop((700, 690, 1100, 870)).resize((400*3, 180*3), Image.LANCZOS).save('/tmp/playhead.png')
im.crop((478, 200, 1130, 580)).resize((652*2, 380*2), Image.LANCZOS).save('/tmp/viewer.png')
