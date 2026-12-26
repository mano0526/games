#!/bin/bash
# 作る： bash yofuda-src/build.sh node_modulesのある所（three@0.188・esbuild） [字体ttfの置き場]
H=$(cd "$(dirname "$0")" && pwd);O=$H/../yofuda;mkdir -p $O/f
NODE_PATH="$1" "$1/.bin/esbuild" $H/web/main.js --bundle --minify --format=esm --target=es2020 --outfile=$O/game.js --log-level=warning || exit 1
V=$(md5sum $O/game.js | cut -c1-8);sed "s#yofuda/game.js#yofuda/game.js?v=$V#" $H/page.html > $H/../yofuda.html
[ -n "$2" ] && python3 $H/fonts.py "$2" $O/f
exit 0
