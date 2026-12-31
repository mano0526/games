#!/bin/bash
# 作る： bash yuuen-src/build.sh node_modulesのある所（three@0.188・esbuild）
H=$(cd "$(dirname "$0")" && pwd);O=$H/../yuuen;mkdir -p $O
NODE_PATH="$1" "$1/.bin/esbuild" $H/web/main.js --bundle --minify --format=esm --target=es2022 --outfile=$O/game.js --log-level=warning || exit 1
cp $H/web/ui.css $O/ui.css;V=$(cat $O/game.js $O/ui.css | md5sum | cut -c1-8);sed "s#yuuen/game.js#yuuen/game.js?v=$V#;s#yuuen/ui.css#yuuen/ui.css?v=$V#" $H/page.html > $H/../yuuen.html
