#!/bin/bash
# 使い方: build.sh node_modulesのある所（three@0.180・esbuild） [入口=main]
E=${2:-main}; R=$(cd "$(dirname "$0")/.." && pwd); O=$([ $E = main ] && echo game || echo $E)
cd "$1" && NODE_PATH="$1/node_modules" npx esbuild $R/yonaki-src/web/$E.js --bundle --minify --format=esm --target=es2020 --outfile=$R/yonaki/$O.js --log-level=warning
