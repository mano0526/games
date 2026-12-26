#!/bin/bash
# 作って 手順を 走らせ、撮った絵を 1まいに： S=置き場 bash t.sh 頭 "はば 高さ" 手順.js "名 名…" 列 [URLの後ろ]
cd "$(dirname "$0")";for n in $4;do [ -f "$S/$1$n.png" ] && mv "$S/$1$n.png" "$S/old_$1$n.png";done;timeout ${TO:-110} node play.js $S/$1 $2 "$3" "$6";python3 sheet.py $S m_$1 $5 $(for n in $4;do echo $1$n;done) 2>&1|tail -1
