#!/bin/bash
# 部屋の 形を 縮める： W= OUT= bash pack.sh 部屋…（chair なら いす）
G="$W/nm/node_modules/.bin/gltf-transform"
for k in "$@"; do i=$W/r$k.glb; o=$OUT/r$k.glb; S=512; [ $k = chair ] && S=1024
$G resize $i $W/a$k.glb --width $S --height $S >/dev/null && $G webp $W/a$k.glb $W/b$k.glb --quality 82 >/dev/null && $G meshopt $W/b$k.glb $o --level medium --quantize-texcoord 14 >/dev/null; rm -f $W/a$k.glb $W/b$k.glb; ls -la $o | awk '{print $5/1048576" MB",$9}'; done
