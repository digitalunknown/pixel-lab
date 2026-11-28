# usage: python3 strips.py <outDir>  -> assembles strips/<id>.png from _kNN.png using bboxes.json
import json, sys, glob
from PIL import Image
d = sys.argv[1]; meta = json.load(open(d + "/bboxes.json")); dpr = meta["dpr"]
ks = sorted(glob.glob(d + "/strips/_k*.png")); imgs = [Image.open(k) for k in ks]
for it in meta["items"]:
    b = meta["boxes"][it["id"]]; box = tuple(int(v * dpr) for v in (b["x"], b["y"], b["x"] + b["w"], b["y"] + b["h"]))
    crops = [im.crop(box) for im in imgs]; w, h = crops[0].size
    s = Image.new("RGB", (w * len(crops), h)); [s.paste(c, (i * w, 0)) for i, c in enumerate(crops)]
    s.save(f"{d}/strips/{it['id']}.png")
