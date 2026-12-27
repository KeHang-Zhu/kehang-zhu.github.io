#!/bin/sh
# ./build.sh              builds the pages from pages.py
# ./build.sh all          renders every video, then builds the pages
# ./build.sh <slug> ...   renders these videos, then builds the pages
# Needs Google Chrome, ffmpeg, node 22 or later, and python 3.
set -e
cd "$(dirname "$0")"
[ "$1" = all ] && set -- $(ls scenes | sed 's/\.js$//')
for v in "$@"; do
  mkdir -p "../$v"
  node render.mjs "$v" --out "../$v/video.mp4" --workers 6 | tail -1 | python3 -c "
import json, sys
info, path = json.load(sys.stdin), 'durations.json'
try: times = json.load(open(path))
except FileNotFoundError: times = {}
times['$v'] = {'duration': info['duration'], 'chapters': info['chapters']}
json.dump(times, open(path, 'w'), indent=1, sort_keys=True)"
done
python3 pages.py
