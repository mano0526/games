#!/bin/bash
# bash kagari-src/build.sh [字の置き場] → kagari.html・kagari/game.js・style.css・f/
cd "$(dirname "$0")";N=${NM:-/tmp/claude-0/s/999094213101/scratchpad/nm}/node_modules/.bin/esbuild
$N web/main.js --bundle --minify --format=esm --target=es2022 --charset=utf8 --outfile=../kagari/game.js --log-level=warning || exit 1
cp web/style.css ../kagari/style.css;V=$(cat ../kagari/game.js ../kagari/style.css|md5sum|cut -c1-8);sed "s/__V__/$V/g" web/page.html > ../kagari.html
[ -n "$1" ] && python3 fonts.py "$1";ls -la ../kagari/game.js|awk '{print $5}'
# GitHub Pages は「_」で始まる名前を 公開しない（店と 休憩所の絵が 404に なった）
B=$(find ../kagari -name '_*');[ -z "$B" ] || { echo "だめ：公開されない名前 $B";exit 1;}
