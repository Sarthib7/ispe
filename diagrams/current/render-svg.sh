#!/bin/bash
# usage: render-svg.sh scene-file.js output.svg
# Renders an Excalidraw scene JS file to SVG using Brave headless.
set -e
DIR="$(cd "$(dirname "$0")" && pwd)"
SCENE="$1"
OUT="$2"
BRAVE='/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
TMPHTML="$DIR/.render-tmp.html"
cat > "$TMPHTML" <<HTML
<!doctype html><html><head><meta charset="utf-8"><script src="./$(basename "$SCENE")"></script><script src="./renderer.bundle.js"></script></head><body><script>renderExcalidrawScene().catch(e => { document.body.textContent = 'ERR:'+String(e && e.stack || e); })</script></body></html>
HTML
cd "$DIR"
"$BRAVE" --headless --disable-gpu --no-sandbox --virtual-time-budget=8000 --dump-dom "file://$TMPHTML" 2>/dev/null > "$DIR/.render-dom.html" || true
python3 - "$DIR" "$OUT" <<'PY'
import sys, re
d, out = sys.argv[1], sys.argv[2]
html = open(d + '/.render-dom.html', encoding='utf-8').read()
m = re.search(r'<svg[^>]*>.*?</svg>', html, re.S)
if not m:
    err = re.search(r'ERR:(.{0,300})', html, re.S)
    print('NO SVG FOUND', err.group(1) if err else html[:300]); sys.exit(1)
open(out, 'w', encoding='utf-8').write(m.group(0))
print('rendered', out, len(m.group(0)))
PY
rm -f "$TMPHTML" "$DIR/.render-dom.html"
