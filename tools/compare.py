# usage: python3 compare.py <reviewDir> <engine> -> compare-<engine>/<id>.png (before row-pair over after row-pair) + all-loaders sheet
import json, os, sys
from PIL import Image, ImageDraw
d, eng = sys.argv[1], sys.argv[2]
meta = json.load(open(f"{d}/before-{eng}/bboxes.json")); out = f"{d}/compare-{eng}"; os.makedirs(out, exist_ok=True)
def strip(which, id, cols=6, px=150):
    im = Image.open(f"{d}/{which}-{eng}/strips/{id}.png"); n = 12; w = im.width // n
    frames = [im.crop((i * w, 0, (i + 1) * w, im.height)).resize((px, int(px * im.height / w)), Image.LANCZOS) for i in range(n)]
    fh = frames[0].height; s = Image.new("RGB", (cols * px, 2 * fh)); [s.paste(f, ((i % cols) * px, (i // cols) * fh)) for i, f in enumerate(frames)]; return s
for it in meta["items"]:
    a, b = strip("before", it["id"]), strip("after", it["id"]); pad = 26
    img = Image.new("RGB", (a.width, a.height * 2 + pad * 2), (24, 24, 27)); dr = ImageDraw.Draw(img)
    dr.text((6, 6), f"{it['name']} - BEFORE (v1.1)  [{eng}, 12 frames over one {it['dur']}s loop]", fill=(250, 150, 150)); img.paste(a, (0, pad))
    dr.text((6, pad + a.height + 6), f"{it['name']} - AFTER (v1.2)", fill=(150, 250, 170)); img.paste(b, (0, pad * 2 + a.height)); img.save(f"{out}/{it['id']}.png")
