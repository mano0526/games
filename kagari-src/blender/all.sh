#!/bin/bash
# 残りの場面を 本番の大きさで（1つずつ）。筆の処理で ならすので 標本は少なくてよい
cd "$(dirname "$0")"
for j in "2 " "3 " "3 b" "2 b"; do set -- $j; n=a$1$2; [ -s $OUT/${n}_dep_hi.exr ] && continue; for k in fire env dep; do [ -s $OUT/${n}_${k}_hi.exr ] || V=$2 ONLY=$k Q=hi SPP=${SPP:-44} python3 act$1.py > $OUT/$n$k.log 2>&1; done; Q=hi python3 packbg.py $n; done
