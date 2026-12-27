#!/bin/bash
# 作業場所 S の 部品・絵・空・遠い山を tsure/ へ： S=作業場所 bash assets.sh
H=$(cd "$(dirname "$0")"&&pwd);O=$H/../tsure;mkdir -p $O/t $O/k $O/sky
cp $S/tx/*.webp $O/t/;cp $S/out/sky/* $O/sky/;cp $S/out/far_n.webp $S/out/far.json $O/;gzip -9nc $S/out/far.bin > $O/far.bin.gz
for f in $S/kit/*.glb;do n=$(basename $f .glb);[ $O/k/$n.glb -nt $f ]&&continue;($S/nm/node_modules/.bin/gltf-transform meshopt $f $O/k/$n.glb --level medium >/dev/null&&echo $n $(stat -c%s $O/k/$n.glb))& done;wait
python3 - <<P
import cv2,numpy as np
a=cv2.imread('$S/ph/t/aerial_grass_rock/diff.jpg').astype('f4')/255;g=a.mean(2,keepdims=True)
gr=np.clip((a[...,1]-a[...,0]-.10)/.22,0,1)[...,None];c=a*np.array([1.25,.86,.62])*.92;c=c*gr+(g*np.array([.62,.80,.72]))*(1-gr)
cv2.imwrite('$O/t/moss_d.webp',cv2.resize((np.clip(c,0,1)*255).astype('u1'),(1024,1024),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,85])
P
