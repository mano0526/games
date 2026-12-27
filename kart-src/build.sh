#!/bin/bash
# bash kart-src/build.sh three・esbuildのある node_modules  → kart/game.js
cd "$(dirname "$0")"; NM=${1:-/tmp/claude-0/s/237236506202/scratchpad/nm/node_modules}
[ -z "$FAST" ]&&[ -d $NM/typescript ]&&bash test/undef.sh $NM | grep -v NetDB&&echo "× どこにも ない 名前"&&exit 1
NODE_PATH=$NM $NM/.bin/esbuild web/${2:-main}.js --bundle --minify --format=iife --target=es2020 --outfile=${3:-../kart/game.js} --log-level=warning
cd ..;[ "${2:-main}" = main ]&&cp kart-src/page.html kart.html&&cp kart-src/ui.css kart/ui.css&&sed -i "s#kart/game.js#kart/game.js?v=$(md5sum kart/game.js|cut -c1-8)#;s#kart/ui.css#kart/ui.css?v=$(md5sum kart/ui.css|cut -c1-8)#" kart.html||true
