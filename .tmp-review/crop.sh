#!/bin/sh
SRC=/var/folders/1l/fmlzfnk57zndv1pxwwkw6xrc0000gn/T/tmp.BgzhML7NJf/app-animate.png
D=/Users/rebui/work/strata-wt2/.tmp-review
cp "$SRC" "$D/full.png"
sips -c 40 470 --cropOffset 30 0 "$D/full.png" --out "$D/tb.png" >/dev/null
sips -c 160 320 --cropOffset 90 1280 "$D/full.png" --out "$D/rt.png" >/dev/null
sips -c 340 780 --cropOffset 560 120 "$D/full.png" --out "$D/gr.png" >/dev/null
sips -c 110 1600 --cropOffset 530 0 "$D/full.png" --out "$D/rul.png" >/dev/null
sips -c 120 320 --cropOffset 380 1280 "$D/full.png" --out "$D/rb.png" >/dev/null
sips -c 180 300 --cropOffset 90 0 "$D/full.png" --out "$D/proj.png" >/dev/null
echo done
