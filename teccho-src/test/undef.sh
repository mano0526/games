#!/bin/bash
# つけ間違えた 名前（どこにも 無い 変数）さがし。bash undef.sh node_modulesの場所（typescript が いる）
cd "$(dirname "$0")/../web"; node "$1/typescript/bin/tsc" --noEmit --allowJs --checkJs --target es2022 --module esnext --moduleResolution bundler --lib es2022,dom,dom.iterable --skipLibCheck *.js 2>&1 | grep -E "TS2304|TS2552|TS2305|TS2724" 
