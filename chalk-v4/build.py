# Chalk v4 build: inlines rough.js + all sources into one index.html (fonts, three.js and images stay remote).
# Usage: python3 build.py   ->  ../chalk-v4/index.html   (and refreshes ../chalk-v4-source.zip)
import os, zipfile
root = os.path.dirname(os.path.abspath(__file__))
src = os.path.join(root, "src")
r = lambda f: open(os.path.join(src, f), encoding="utf-8").read()
JS = ["board.js", "canvas.js", "items.js", "figures.js", "media.js", "three3d.js", "demos.js", "speech.js", "judge.js", "pedagogy.js", "app.js", "features.js"]
head = """<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#f6f6f3" />
<title>Chalk — free AI whiteboard tutor</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
<script type="importmap">{"imports":{"three":"https://unpkg.com/three@0.164.1/build/three.module.js","three/addons/":"https://unpkg.com/three@0.164.1/examples/jsm/"}}</script>
"""
html = (head + "<script>\n" + r("rough.js") + "\n</script>\n<style>\n" + r("style.css") + "</style>\n</head>\n" + r("body.html")
        + "\n<script>\n" + "\n".join(r(f) for f in JS if os.path.exists(os.path.join(src, f))) + "\n</script>\n</body>\n</html>\n")
out = os.path.join(root, "index.html")
open(out, "w", encoding="utf-8").write(html)
print("wrote", out, len(html))
z = os.path.join(os.path.dirname(root), "chalk-v4-source.zip")
with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as zf:
    for base, _, files in os.walk(root):
        if "/shots" in base or "__pycache__" in base: continue
        for f in files:
            p = os.path.join(base, f)
            zf.write(p, os.path.relpath(p, os.path.dirname(root)))
print("zipped", z)
