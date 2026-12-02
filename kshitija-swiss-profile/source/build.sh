#!/bin/sh
# Rebuild: copy this folder into a Lemo-Opuscar clone as films/kc-swiss/, put Archivo-VF.ttf in fonts/
# (sh styles/swiss-motion/demo/tools/fonts.sh fetches it), then run this from anywhere.
set -e
D=$(cd "$(dirname "$0")" && pwd); cd "$D/../.."
node core/render/events.mjs "$D" --q f=h
.venv/bin/python "$D/mix.py"
node core/render/video.mjs "$D" --q f=h --fps 24 --workers 3 --out "$D/out/video-h.mp4"
node core/render/video.mjs "$D" --q f=v --size 1080x1920 --fps 24 --workers 2 --out "$D/out/video-v.mp4"
sh core/render/mux.sh "$D/out/video-h.mp4" "$D/mix.wav" "$D/out/kshitija-chavan-swiss-16x9.mp4" 24 0
sh core/render/mux.sh "$D/out/video-v.mp4" "$D/mix.wav" "$D/out/kshitija-chavan-swiss-9x16.mp4" 24 0
