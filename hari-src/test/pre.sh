#!/bin/bash
# 試験・撮影の前に 必ず 通す：source test/pre.sh 作業場所 … 配信（8777番）が 止まっていれば 起こし、前の絵（v*.png）を 消す
cd /home/user/games/hari-src
curl -sf -o /dev/null http://127.0.0.1:8777/hari.html || { (cd .. && nohup python3 -m http.server 8777 --bind 127.0.0.1 >/dev/null 2>&1 &); for i in 1 2 3 4 5 6; do sleep .5; curl -sf -o /dev/null http://127.0.0.1:8777/hari.html && break; done; }
curl -sf -o /dev/null http://127.0.0.1:8777/hari.html && echo '配信 OK' || echo '配信 NG'
[ -n "$1" ] && rm -f "$1"/v.png "$1"/v[0-9].png
