#!/bin/bash
# six quick phone pictures of one printer: engine/six.sh <id> [build position]; sheet in out/shots/<id>-six.jpg. Run nothing heavy beside it.
cd "$(dirname "$0")/.."; id=$1; b=${2:-420}; rm -f out/shots/$id-s[1-6].png
J=('[["s1","viewer.mode(\"explode\");viewer.set({dir:[-0.35,0.25,1]})"],["s2","viewer.set({dir:[0.8,0.45,-1]})"],["s3","viewer.mode(\"section\");viewer.set({ax:2,enter:0})"]]' "[[\"s4\",\"viewer.mode('section');viewer.set({ax:0,enter:0})\"],[\"s5\",\"viewer.mode('explode');viewer.set({e:1})\"],[\"s6\",\"viewer.mode('build');viewer.set({t:$b})\"]]")
for j in "${J[@]}"; do STILLS=${STILLS:-1} timeout 85 node engine/shot.mjs $id "$j" 340x700 1.3 2>&1 | grep -v "404\|ERR_F\|sheet\|^ " & done; wait
montage out/shots/$id-s[1-6].png -crop 100%x70%+0+70 +repage -tile 6x -geometry 440x+3+3 out/shots/$id-six.jpg
