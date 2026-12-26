#!/bin/bash
# 使い方: build.sh 作業フォルダ（esbuild と three の入った node_modules がある所）
cd "$1" && npx esbuild /home/user/games/hari-src/web/main.js --bundle --minify --format=esm --target=es2020 --outfile=/home/user/games/hari/game.js --log-level=warning
