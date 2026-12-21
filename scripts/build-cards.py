"""Draw one share card per project (public/cards/<slug>.png, 1200x630) with headless Chrome.

Reads each case study's front matter and the demo crop in public/shots. Run after changing a
project's title, one-liner or metrics:

    python3 scripts/build-cards.py
"""

from __future__ import annotations

import html
import os
import subprocess
import tempfile
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")
FONT = ROOT / "node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2"
OUT = ROOT / "public/cards"


def front_matter(path: Path) -> dict:
    text = path.read_text()
    return yaml.safe_load(text.split("---", 2)[1])


def card(slug: str, d: dict, n: int, total: int) -> str:
    e = html.escape
    metrics = "".join(
        f'<div><b{" class=r" if i == 0 else ""}>{e(str(m["value"]))}</b><span>{e(m["label"])}</span></div>'
        for i, m in enumerate(d["metrics"][:3])
    )
    shot = (ROOT / f"public/shots/{slug}-crop.webp").as_uri()
    return f"""<!doctype html><meta charset=utf-8><style>
@font-face{{font-family:A;src:url({FONT.as_uri()}) format('woff2');font-weight:100 900;font-stretch:62% 125%}}
*{{box-sizing:border-box}}
html,body{{margin:0;width:1200px;height:630px;background:#fff;color:#111;font-family:A,Arial,sans-serif;overflow:hidden}}
.p{{height:100%;border-top:14px solid #e4002b;padding:46px 56px 48px;display:grid;grid-template-columns:1fr 470px;gap:44px}}
.k{{font-size:20px;color:#6a6a6a;display:flex;gap:12px;align-items:center}}
.k:before{{content:'';width:16px;height:16px;background:#e4002b}}
h1{{font-weight:800;font-stretch:112%;font-size:64px;letter-spacing:-.03em;line-height:.98;margin:22px 0 10px}}
.c{{font-size:19px;color:#6a6a6a;margin:0 0 16px}}
.o{{font-size:23px;line-height:1.3;margin:0}}
.m{{grid-column:1/-1;display:flex;gap:32px;border-top:6px solid #111;padding-top:14px;align-self:end}}
.m div{{flex:1}}.m b{{display:block;font-weight:800;font-stretch:112%;font-size:46px;letter-spacing:-.02em;line-height:1}}
.m b.r{{color:#e4002b}}.m span{{font-size:17px;color:#555}}
.s{{align-self:start;margin-top:40px}}
.s img{{width:470px;border:2px solid #111;box-shadow:12px 12px 0 #e4002b;display:block}}
</style><div class=p><div><div class=k>Keneth Ruiz · project {n} of {total}</div><h1>{e(d["short"])}</h1>
<p class=c>{e(d["client"])}</p><p class=o>{e(d["oneLiner"])}</p></div>
<div class=s><img src="{shot}"></div><div class=m>{metrics}</div></div>"""


def main() -> None:
    OUT.mkdir(exist_ok=True)
    projects = sorted(
        ((p.stem, front_matter(p)) for p in (ROOT / "src/content/work").glob("*.md")), key=lambda x: x[1]["order"]
    )
    with tempfile.TemporaryDirectory() as tmp:
        for n, (slug, d) in enumerate(projects, 1):
            page = Path(tmp) / f"{slug}.html"
            page.write_text(card(slug, d, n, len(projects)))
            subprocess.run(
                [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
                 "--window-size=1200,630", f"--screenshot={OUT / (slug + '.png')}", page.as_uri()],
                check=True, capture_output=True,
            )
            print("wrote", f"public/cards/{slug}.png")


if __name__ == "__main__":
    main()
