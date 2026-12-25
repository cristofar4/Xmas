#!/bin/bash
# roll.sh worker "shot[:from:to:step] ..." : shoot at full size, skip what is complete
cd "$(dirname "$0")"
for s in $2; do n=${s%%:*}; r=${s#*:}; [ "$r" = "$s" ] && r=-; [ -e cap/$n/.done ] && continue; node shoot.js $n $r 1 2>&1 | tee -a cap/roll_$1.txt | grep -q "pictures" && touch cap/$n/.done; done; echo "WORKER $1 DONE" >> cap/roll_$1.txt
