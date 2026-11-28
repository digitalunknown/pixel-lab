# usage: python3 videos.py <framesDir> <outDir>  : side-by-side before|after MP4 per loader with captions
import os, sys, glob, subprocess
from PIL import Image, ImageDraw
fd, od = sys.argv[1], sys.argv[2]; os.makedirs(od, exist_ok=True)
for lid in sorted(os.listdir(fd)):
    bf = sorted(glob.glob(f"{fd}/{lid}/before/*.png")); af = sorted(glob.glob(f"{fd}/{lid}/after/*.png")); tmp = f"{fd}/{lid}/side"; os.makedirs(tmp, exist_ok=True)
    for i, (x, y) in enumerate(zip(bf, af)):
        a, b = Image.open(x).convert("RGB"), Image.open(y).convert("RGB"); w, h = a.size; s = Image.new("RGB", (w * 2 + 8, h + 28), (24, 24, 27)); s.paste(a, (0, 28)); s.paste(b, (w + 8, 28))
        d = ImageDraw.Draw(s); d.text((8, 8), "BEFORE (v1.1)", fill=(250, 150, 150)); d.text((w + 16, 8), "AFTER (v1.2)", fill=(150, 250, 170)); s.save(f"{tmp}/{i:04d}.png")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{tmp}/%04d.png", "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", f"{od}/{lid}.mp4"], check=True)
    print(lid, len(bf), "frames")
