#!/bin/bash
# 園の形を 作り直す： bash mkw.sh 作業場所 [部品,…] [nolight]
H=$(cd "$(dirname "$0")" && pwd);cd $H/blender;mkdir -p $H/../yuuen/w;python3 park.py $1 $2 || exit 1
[ "$3" = nolight ] || python3 light.py $1 $H/../yuuen/l || exit 1
cp $1/w.json $H/../yuuen/w/w.json;gzip -c -7 $1/w.bin > $H/../yuuen/w/w.bin.gz;ls -la $H/../yuuen/w | awk '{print $5,$9}' | tail -2
