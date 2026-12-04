import glob, os, sys
root = sys.argv[1]
files = sorted(glob.glob(os.path.join(root, 'frames', 'f*.jpg')))
items = "\n".join(
    '<figure><img src="frames/%s"><figcaption>%s</figcaption></figure>' % (os.path.basename(f), os.path.basename(f))
    for f in files)
html = """<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>مراجعة الإطارات</title>
<style>
body{background:#12100e;color:#f2e9dc;font-family:Tahoma,sans-serif;margin:0;padding:20px}
h1{font-size:20px;font-weight:600;margin:0 0 14px}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
figure{margin:0;background:#1c1916;border:1px solid #342e28;border-radius:10px;overflow:hidden}
img{width:100%%;display:block}
figcaption{padding:6px 8px;font-size:12px;color:#b7a996}
</style></head><body>
<h1>فيديو ٠١ — البركان (%d إطاراً)</h1>
<div class="g">%s</div></body></html>""" % (len(files), items)
out = os.path.join(root, '_gallery.html')
open(out, 'w', encoding='utf-8').write(html)
print(out)
