#!/bin/bash
# checks printers that other sessions delivered: engine/merge.sh <build position> <ids...>  -> builds, fades home pictures, one sheet out/merge.jpg
cd "$(dirname "$0")/.."; t=$1; shift
for i in "$@"; do (node engine/build.mjs $i --qa >out/$i.q 2>&1; echo $i $(grep -E "bbox|^  items|^  screws:|drawn:|mb:|screws_size|rror" out/$i.q)) & done; wait
~/w/venv/bin/python engine/fade.py "$@"
for i in "$@"; do convert page/thumbs/$i.webp -background '#4a4a50' -flatten -resize 440x out/shots/$i-th.png; done
