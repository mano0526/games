# 文法の確認（.js のままだと 見のがすので .mjs に写す）
d=$(mktemp -d);r=0;for f in "$@";do cp "$f" $d/x.mjs;node --check $d/x.mjs 2>&1|sed -n 1,4p|sed "s#^#$f #";done;rm -r $d
