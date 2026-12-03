"""Contact sheet + brightness stats for a project's rendered frames."""
import glob, os, sys
from PIL import Image, ImageStat

root = sys.argv[1] if len(sys.argv) > 1 else '.'
files = sorted(glob.glob(os.path.join(root, 'frames', 'f*.jpg')))
print(len(files), 'frames')
for fp in files:
    im = Image.open(fp).convert('RGB')
    st = ImageStat.Stat(im)
    print(os.path.basename(fp), im.size, 'mean', [round(x, 1) for x in st.mean], 'std', [round(x, 1) for x in st.stddev])
thumbs = []
for fp in files:
    im = Image.open(fp).convert('RGB')
    im.thumbnail((270, 480))
    thumbs.append(im)
cols = min(6, len(thumbs)) or 1
rows = (len(thumbs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * 270, rows * 480), (10, 10, 10))
for i, im in enumerate(thumbs):
    sheet.paste(im, ((i % cols) * 270, (i // cols) * 480))
out = os.path.join(root, 'frames', '_sheet.jpg')
sheet.save(out, quality=88)
print('sheet', out)
