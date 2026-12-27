# 使い方：bash uranone-src/build.sh esbuildのある node_modules
cd "$(dirname "$0")" && "$1/.bin/esbuild" web/main.js --bundle --minify --charset=utf8 --target=es2022 --format=iife --outfile=../uranone/game.js --log-level=warning && V=$(md5sum ../uranone/game.js|cut -c1-8) && sed "s/game.js?v=1/game.js?v=$V/" page.html > ../uranone.html && ls -la ../uranone/game.js
