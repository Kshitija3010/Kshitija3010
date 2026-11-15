#!/bin/sh
# Kathaverse · प्राचीन रसोई · Ep 2 · 4,500 साल पुरानी करी (Tablet Sketch Explainer), Hindi, 16:9 + 9:16
# Needs: setup.sh deps voice music; tools/fetch.sh instruments vcsl freepats karoryfer; ffmpeg 7+; Ep 1 (films/kv-food) built first for the Kathaverse intro
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB
PY="$LIB/.venv/bin/python"; WORKERS=${WORKERS:-2}; cd "$LIB"; mkdir -p "$HERE/out"
for f in intro-h.mp4 intro-v.mp4 intro.wav; do [ -f "$HERE/out/$f" ] || cp "$HERE/../kv-food/out/$f" "$HERE/out/"; done
[ -f "$HERE/voice/L18.wav" ] || "$PY" core/tts/tts.py "$HERE/voice/lines.json" "$HERE/voice"
"$PY" "$HERE/tools/cues.py"
node core/render/events.mjs "$HERE" --q f=h
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --q f=h --fps 24 --workers "$WORKERS" --out "$HERE/out/video-h.mp4"
node core/render/video.mjs "$HERE" --q f=v --size 1080x1920 --fps 24 --workers "$WORKERS" --out "$HERE/out/video-v.mp4"
"$PY" "$HERE/assemble.py" h; "$PY" "$HERE/assemble.py" v
echo "done: $HERE/deliver/"
