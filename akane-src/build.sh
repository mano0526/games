#!/bin/bash
# 使い方: build.sh node_modulesのある場所 [入口 出力]
D="$(cd "$(dirname "$BASH_SOURCE")" && pwd)"; cd "$1" && NODE_PATH="$1/node_modules" npx esbuild "$D/web/${2:-main.js}" --bundle --minify --format=esm --target=es2022 --outfile="$D/../akane/${3:-game.js}" --log-level=warning
