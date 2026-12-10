"""Build the offline HTML archive with esbuild 0.25.12 on PATH."""
import base64
import hashlib
from pathlib import Path
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parents[1] / "dist"
archive = Path(sys.argv[1] if len(sys.argv) > 1 else "plano-ygeias.zip")
script = subprocess.check_output(["esbuild", str(root / "app.mjs"), "--bundle", "--minify", "--format=iife", "--charset=utf8"]).decode().strip()
photo = base64.b64encode((root / "hero.webp").read_bytes()).decode()
script = script.replace("./hero.webp", "data:image/webp;base64," + photo)
digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
html = (root / "index.html").read_text()
html = html.replace("script-src 'self'", f"script-src 'sha256-{digest}'")
html = html.replace('<link rel="stylesheet" href="./style.css">', '<style>' + (root / "style.css").read_text() + '</style>')
html = html.replace('<script type="module" src="./app.mjs"></script>', '')
html = html.replace("</body>", "<script>" + script + "</script></body>")
with zipfile.ZipFile(archive, "w", zipfile.ZIP_DEFLATED) as package:
    package.writestr("index.html", html)
