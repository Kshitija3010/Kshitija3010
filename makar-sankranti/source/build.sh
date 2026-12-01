#!/bin/sh
# Kathaverse · मकर संक्रांति (Silkscreen Travel Poster), Hindi, 16:9 + 9:16, 45 bars at 84 BPM
# Needs: setup.sh deps voice music; tools/fetch.sh instruments vcsl; ffmpeg 7+; the Kathaverse intro in out/ (films/kv-food/intro.py)
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB
PY="$LIB/.venv/bin/python"; WORKERS=${WORKERS:-3}; cd "$LIB"; mkdir -p "$HERE/out"
[ -f "$HERE/voice/L18.wav" ] || "$PY" core/tts/tts.py "$HERE/voice/lines.json" "$HERE/voice"
"$PY" "$HERE/tools/cues.py"
node core/render/events.mjs "$HERE" --q f=h
"$PY" "$HERE/audio.py"
node core/render/video.mjs "$HERE" --q f=h --fps 24 --workers "$WORKERS" --out "$HERE/out/video-h.mp4"
node core/render/video.mjs "$HERE" --q f=v --size 1080x1920 --fps 24 --workers "$WORKERS" --out "$HERE/out/video-v.mp4"
"$PY" "$HERE/assemble.py" h; "$PY" "$HERE/assemble.py" v
echo "done: $HERE/deliver/"
