"""Package NAGI FM in a single HTML file using only the Python standard library."""
import argparse
import base64
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
MIME = {".webp": "image/webp", ".svg": "image/svg+xml", ".woff": "font/woff"}


def data_url(path):
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{MIME[path.suffix]};base64,{data}"


def bundle():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    html = re.sub(r'  <(?:meta property="og:image"|link rel="preload"|script defer)[^\n]*\n', "", html)
    css = (ROOT / "style.css").read_text(encoding="utf-8")
    html = re.sub(r"\?v=\d+", "", html)
    css = re.sub(r"\?v=\d+", "", css)
    html = html.replace('<link rel="stylesheet" href="./style.css">', f"<style>\n{css}</style>")
    for path in ASSETS.iterdir():
        if path.suffix in (".svg", ".woff"):
            html = html.replace("./assets/" + path.name, data_url(path))

    gallery = {path.stem: data_url(path) for path in sorted(ASSETS.glob("*.webp"))}
    js = "\n".join((ROOT / f"{file}.js").read_text(encoding="utf-8")
                   for file in ("audio", "weather", "constellation", "radio"))
    js, count = re.subn(r"  const picture = [^\n]+",
                        f"  const images = {json.dumps(gallery)};\n"
                        "  const picture = (id, small = false) => images[id + (small ? '-small' : '')];", js)
    if count != 1 or "./assets/" in js + html:
        raise ValueError("An asset was not embedded. Check relative paths.")
    license_text = (ASSETS / "DotGothic16-LICENSE.txt").read_text(encoding="utf-8")
    return html.replace("</body>", f'<script type="text/plain" id="font-license">\n{license_text}</script>\n'
                         f"<script>\n{js}</script>\n</body>")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("-o", "--output", type=Path, default=ROOT / "dist" / "index.html")
    output = parser.parse_args().output.resolve()
    if output == ROOT / "index.html":
        parser.error("Choose a separate file to preserve the source index.html.")
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(bundle(), encoding="utf-8")
    print(f"{output} ({output.stat().st_size:,} bytes)")
