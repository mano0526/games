#!/bin/bash
# 使い方：bash party-src/build.sh node_modulesのある所
cd "$(dirname "$0")"; N=$1; export NODE_PATH=$N
[ -f web/main.js ] && $N/.bin/esbuild web/main.js --bundle --minify --target=es2021 --format=iife --outfile=../party/g3d.js --log-level=warning
$N/.bin/esbuild web/sheet.js --bundle --target=es2021 --format=iife --outfile=/tmp/claude-0/s/237935810361/scratchpad/w/sheet.js --log-level=warning
