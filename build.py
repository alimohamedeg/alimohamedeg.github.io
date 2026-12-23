#!/usr/bin/env python3
"""بصمة الملفات: ينسخ كل أصل باسم فيه هاش ويحدّث الروابط، عشان الكاش مايخدعش."""
import hashlib, re, pathlib, shutil

ROOT = pathlib.Path(__file__).parent
ASSETS = ["assets/styles.css", "assets/fonts/fonts.css",
          "assets/app.js", "assets/store.js", "assets/admin.js",
          "assets/data.js", "assets/config.js"]

def h(p):
    return hashlib.md5(p.read_bytes()).hexdigest()[:8]

pairs = {}
for rel in ASSETS:
    p = ROOT / rel
    digest = h(p)
    out = p.with_name(f"{p.stem}.{digest}{p.suffix}")
    shutil.copyfile(p, out)
    pairs[rel] = out.relative_to(ROOT).as_posix()

def rewrite(text):
    for src, dst in pairs.items():
        text = re.sub(re.escape("./" + src) + r"(\?v=\d+)?", "./" + dst, text)
        text = re.sub(re.escape(src) + r"(\?v=\d+)?", dst, text)
    return text

for name in ["index.html", "404.html"]:
    p = ROOT / name
    if p.exists():
        p.write_text(rewrite(p.read_text(encoding="utf-8")), encoding="utf-8")

sw = ROOT / "sw.js"
s = sw.read_text(encoding="utf-8")
s = rewrite(s)
# نسخة كاش جديدة مبنية على بصمة الأصول
digest = hashlib.md5("".join(sorted(pairs.values())).encode()).hexdigest()[:6]
s = re.sub(r'const VERSION = "[^"]*";', f'const VERSION = "am-{digest}";', s)
sw.write_text(s, encoding="utf-8")

print("fingerprinted:", ", ".join(pairs.values()))
