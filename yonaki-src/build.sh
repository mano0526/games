#!/bin/bash
# 使い方: build.sh node_modulesのある所（three@0.180・esbuild） [入口=main]
E=${2:-main}; R=$(cd "$(dirname "$0")/.." && pwd); O=$([ $E = main ] && echo game || echo $E)
cd "$1" && NODE_PATH="$1/node_modules" npx esbuild $R/yonaki-src/web/$E.js --bundle --minify --format=esm --target=es2020 --outfile=$R/yonaki/$O.js --log-level=warning
# 縮めた形：中身が 変わった物だけ 作り直す（古い .gz が 残ると 古い形が 出る）
for f in $R/yonaki/*.glb $R/yonaki/p/*.glb $R/yonaki/d/*.glb; do [ -f "$f" ] || continue; [ -f "$f.gz" ] && gzip -dc "$f.gz" | cmp -s - "$f" || gzip -9nc "$f" > "$f.gz"; done
# 軽い画質用の 半分の絵
python3 $R/yonaki-src/blender/half.py $R/yonaki
