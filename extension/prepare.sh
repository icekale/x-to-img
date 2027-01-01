#!/bin/sh
set -e
cd "$(dirname "$0")"
python3 ./make-icons.py
python3 - <<'PY'
import json
import re
from pathlib import Path

user = Path("../x-to-img.user.js")
marker = "/* Bundled from extension/translation.js, cache.js, summary.js, analysis.js, filter.js, reading.js, export.js and composer.js by extension/prepare.sh */"
script = user.read_text(encoding="utf-8").split("/* Bundled from extension/translation.js", 1)[0].rstrip() + "\n"
match = re.search(r"^// @version\s+(\d+(?:\.\d+){0,3})\s*$", script, re.MULTILINE)
if not match:
    raise SystemExit("Could not read a Chrome-compatible @version from x-to-img.user.js")

script, stamped = re.subn(r'^  const VERSION = "[^"]*";$', f'  const VERSION = "{match.group(1)}";', script, flags=re.MULTILINE)
if stamped != 1:
    raise SystemExit("Could not write VERSION in x-to-img.user.js")

# Keep the translator in the isolated world. Only the userscript needs it inline.
Path("x-to-img.user.js").write_text(script, encoding="utf-8")
parts = [Path(name).read_text(encoding="utf-8").rstrip() for name in ("translation.js", "cache.js", "summary.js", "analysis.js", "filter.js", "reading.js", "export.js", "composer.js")]
user.write_text(script + "\n" + marker + "\n(() => {\n" + "\n\n".join(parts) + "\n})();\n", encoding="utf-8")

path = Path("manifest.json")
manifest = json.loads(path.read_text(encoding="utf-8"))
manifest["version"] = match.group(1)
path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
PY
node --check ./shim.js
node --check ./media.js
node --check ./bridge.js
node --check ./popup.js
node --check ./background.js
node --check ./translation.js
node --check ./cache.js
node --check ./summary.js
node --check ./analysis.js
node --check ./filter.js
node --check ./reading.js
node --check ./export.js
node --check ./composer.js
node --check ./x-to-img.user.js
node --check ../x-to-img.user.js
echo "extension ready: $(pwd)"
