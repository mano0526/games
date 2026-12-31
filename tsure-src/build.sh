#!/bin/bash
# 作る： bash tsure-src/build.sh node_modulesのある所（three@0.188・esbuild） [字の置き場]
H=$(cd "$(dirname "$0")"&&pwd);O=$H/../tsure;mkdir -p $O
NODE_PATH="$1" "$1/.bin/esbuild" $H/web/main.js --bundle --minify --format=esm --target=es2022 --outfile=$O/game.js --log-level=warning||exit 1
cp $H/ui.css $O/ui.css;V=$(cat $O/game.js $O/ui.css|md5sum|cut -c1-8);sed "s#tsure/game.js#tsure/game.js?v=$V#;s#tsure/ui.css#tsure/ui.css?v=$V#" $H/page.html > $H/../tsure.html
[ -n "$2" ]&&python3 $H/fonts.py "$2" $O/f
exit 0
