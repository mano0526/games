#!/bin/bash
# 絵を まとめて 撮る： bash shots.sh 出力先 はば 高さ 名=URLの後ろ …   （先に 前の絵を 消す）
O=$1;w=$2;h=$3;shift 3;cd "$(dirname "$0")";for a in "$@";do rm -f "$O/${a%%=*}.png";(node pg.js "$O/${a%%=*}.png" $w $h "yofuda-src/test/${PG:-scene}.html?${a#*=}")& while [ $(jobs -r|wc -l) -ge 3 ];do sleep .3;done;done;wait
