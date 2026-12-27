#!/bin/bash
# contact sheet of every assembly alone, exploded: engine/insp.sh <id> <n assemblies>
cd "$(dirname "$0")/.."; id=$1; n=$2; k=$(( (n+2)/3 ))
job(){ s="["; for ((i=$1;i<$2&&i<n;i++)); do s+="[\"f$i\",\"viewer.mode('explode');viewer.set({focus:$i,e:${3:-1}})\"],"; done; echo "${s%,}]"; }
for g in 0 1 2; do ( STILLS=5 timeout 100 node engine/shot.mjs $id "$(job $((g*k)) $(((g+1)*k)) $3)" 412x915 1.6 | grep -v 404 ) & done; wait
montage $(for ((i=0;i<n;i++)); do echo out/shots/$id-f$i.png; done) -crop 100%x58%+0+90 +repage -tile 5x -geometry 520x+3+3 -background '#888' out/shots/$id-asm.jpg
