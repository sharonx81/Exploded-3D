#!/bin/bash
# both.sh samples size view span target  (test renders of the two printers with one camera)
cd "$(dirname "$0")/.."
timeout 600 ~/w/venv/bin/python brand/half.py a1mini $1 $2 ${SA:-ams,feeder,spool,cable} " $3" $4 " ${TA:-$5}" 2>&1 | grep -E "bounds| s$|Error" &
timeout 600 ~/w/venv/bin/python brand/half.py mk4s $1 $2 ${SB:-mmu,buffer,spool,cable} " $3" ${SPB:-$4} " ${TB:-$5}" 2>&1 | grep -E "bounds| s$|Error" & wait
montage out/half-a1mini.png out/half-mk4s.png -background '#456' -tile 2x -geometry +2+2 /tmp/h.jpg
