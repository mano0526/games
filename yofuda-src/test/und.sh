#!/bin/bash
# どこにも ない 名前さがし：W=置き場 bash und.sh
cd "$(dirname "$0")/../web";$W/nm/node_modules/.bin/tsc --allowJs --checkJs --noEmit --target es2022 --module esnext --moduleResolution bundler --skipLibCheck --noImplicitAny false *.js 2>&1|grep -E "TS2304|TS2552|TS2305|TS2451"
