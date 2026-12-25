#!/bin/bash
# 使い方: build.sh node_modulesのある所 [入口 出力]
cd "$1" && NODE_PATH="$1/node_modules" npx esbuild ${2:-/home/user/games/teccho-src/web/main.js} --bundle --minify --format=esm --target=es2022 --outfile=${3:-/home/user/games/teccho/game.js} --log-level=warning
