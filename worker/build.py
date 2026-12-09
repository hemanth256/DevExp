"""Embed the static export for Sites' single-module Worker deployment."""
from pathlib import Path
import base64
import json
import mimetypes

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
assets = {}
for path in sorted(dist.rglob("*")):
    key = path.relative_to(dist)
    if not path.is_file() or key.parts[0] in ("server", ".openai"):
        continue
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    assets[key.as_posix()] = [mime, base64.b64encode(path.read_bytes()).decode("ascii")]
target = dist / "server/index.js"
target.parent.mkdir(exist_ok=True)
target.write_text("const assets=" + json.dumps(assets, separators=(",", ":")) + ";\n" + (root / "worker/index.mjs").read_text())
