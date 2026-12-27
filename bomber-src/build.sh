#!/bin/bash
# bash build.sh node_modulesのある場所（three 0.180・esbuild） [字の置き場] → bomber/ と bomber.html
set -e;cd "$(dirname "$0")";N=$1;O=${OUT:-..};mkdir -p $O/bomber/f
NODE_PATH=$N $N/.bin/esbuild web/main.js --bundle --minify --format=iife --target=es2021 --outfile=$O/bomber/game.js --log-level=warning
cp bomber.css $O/bomber/bomber.css
V=$(cat $O/bomber/game.js $O/bomber/bomber.css|md5sum|cut -c1-8);sed "s/VER/$V/g" page.html > $O/bomber.html
if [ -n "$2" ];then cat web/*.js page.html > /tmp/bb_txt;for f in d b;do pyftsubset $2/$f.ttf --text-file=/tmp/bb_txt --text="あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんぁぃぅぇぉっゃゅょがぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンァィゥェォッャュョガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポヴー0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz" --flavor=woff2 --layout-features='*' --output-file=$O/bomber/f/$f.woff2;done;fi
ls -la $O/bomber|awk '{s+=$5}END{printf "合計 %.1fMB\n",s/1e6}'
