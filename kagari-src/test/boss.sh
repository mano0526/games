#!/bin/bash
# 主ごとの 倒れた割合： bash boss.sh 回数 種（6組を 同時に。約15秒）
cd "$(dirname "$0")"; T=$(mktemp -d); for c in igusa shikimi tobari iwane igusa+shikimi tobari+iwane; do timeout 100 node bal.mjs $c ${1:-50} ${2:-1} acts=3 | grep "勝ち\|b " > $T/$c & done; wait; cat $T/* | grep 勝ち; cat $T/* | awk '/b /{n[$2]+=$3;d[$2]+=$NF}END{for(k in n)print k,n[k],"倒れた",d[k],int(100*d[k]/n[k])"%"}'
