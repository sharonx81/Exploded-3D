#!/bin/bash
# build several printers side by side and print one line for each: engine/all.sh <id> [id...]
cd "$(dirname "$0")/.."
for i in "$@"; do (node engine/build.mjs $i --qa > out/$i.log 2>&1; e=$(grep -m2 "Error" out/$i.log | tr '\n' ' '); echo "$i $e $(grep "bbox" out/$i.log) $(sed -n '/^{/,/^}/p' out/$i.log | head -9 | tr -d '\n {}') $(grep -c EXPLODED out/$i.log)") & done 2>/dev/null; wait
