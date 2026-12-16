"""Build the clickable prototype pages from the design canvas source files.

    python3 prototype/build.py

Reads the design/*.dc.html files and writes home.html, dashboard.html, review-phone.html and
review-desktop.html at the repo root (served by GitHub Pages). Re-run after updating a design file.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent

# name, page title, width in px (None = fills the window)
BOARDS = [
    ("home", "Nelva portal: home (placeholder)", None),
    ("dashboard", "5 Star Nelva: practice dashboard", None),
    ("review-phone", "5 Star Nelva: patient review page (phone)", 390),
    ("review-desktop", "5 Star Nelva: patient review page (desktop)", 1280),
]

# Links between canvas artboards become links between prototype pages.
LINKS = {
    "Main.dc.html": "review-phone.html",
    "Desktop.dc.html": "review-desktop.html",
    "Dashboard.dc.html": "dashboard.html",
    "Home.dc.html": "home.html",
}
# Pictures uploaded to the canvas, and their copies in this repo.
ASSETS = {
    "/_blob/268b03cd93c919ced21bb368ae85883b": "assets/nelva-logo-dark.png",
}

NAV = [("./", "Start"), ("home.html", "Portal"), ("dashboard.html", "Dashboard"),
       ("review-phone.html", "Review page: phone"), ("review-desktop.html", "Review page: desktop")]

PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
{helmet}
<style>
html,body{{margin:0;background:#E9EFED}}
body{{padding-top:var(--bar,40px)}}
.proto-bar{{position:fixed;top:0;left:0;right:0;z-index:50;display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;justify-content:space-between;
  padding:10px 20px;background:#0C2E31;color:#fff;font:600 14px 'Source Sans 3',system-ui,sans-serif}}
.proto-bar a{{color:#9FDCC3;text-decoration:none;margin-left:14px}}
.proto-bar a:hover{{color:#fff}}
.proto-bar a[aria-current]{{color:#fff;text-decoration:underline;text-underline-offset:3px}}
.proto-note{{font-weight:400;color:#C9DCD9}}
.proto-board{{{board_css}}}
@media (max-width:800px){{.proto-note{{display:none}}}}
</style>
</head>
<body>
<div class="proto-bar">
  <span>5 Star Nelva <span class="proto-note">· prototype with made-up patients, "today" is 12/16/2026</span></span>
  <nav>{nav}</nav>
</div>
<div class="proto-board" id="board"></div>
<script type="text/x-template" id="tpl">
{template}
</script>
<script src="prototype/runtime.js"></script>
<script>
{script}
(function () {{
  var bar = document.querySelector('.proto-bar');
  var setBar = function () {{ document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px'); }};
  setBar(); window.addEventListener('resize', setBar);
}})();
var props = {{}};
if (/[?&]offices=2/.test(location.search)) props.multiOffice = true;
var m = /[?&]providers=(\\d+)/.exec(location.search); if (m) props.providers = m[1];
mountBoard(Component, document.getElementById('tpl'), document.getElementById('board'), props);
</script>
</body>
</html>
"""


def build(name, title, width):
    src = (ROOT / "design" / f"{name}.dc.html").read_text(encoding="utf-8")
    for a, b in list(LINKS.items()) + list(ASSETS.items()):
        src = src.replace(a, b)
    body = re.search(r"<x-dc>(.*)</x-dc>", src, re.S).group(1)
    helmet = re.search(r"<helmet>(.*?)</helmet>", body, re.S).group(1).strip()
    template = re.sub(r"<helmet>.*?</helmet>", "", body, flags=re.S).strip()
    script = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', src, re.S).group(1).strip()
    if "</script" in template:
        raise SystemExit(f"{name}: template contains a script tag")
    board_css = (f"width:{width}px;max-width:100%;margin:0 auto;box-shadow:0 0 0 1px #DCE6E4" if width
                 else "width:100%")
    nav = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == name + ".html" else ""}>{t}</a>' for h, t in NAV)
    html = PAGE.format(title=title, helmet=helmet, board_css=board_css, nav=nav, template=template, script=script)
    (ROOT / f"{name}.html").write_text(html, encoding="utf-8")
    print("wrote", f"{name}.html")


for b in BOARDS:
    build(*b)
