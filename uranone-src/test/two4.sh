# 第2章を ゆるす・たおす で 同時に：two4.sh 作業場所 [行数]
S=${1:?作業場所を わたす};mkdir -p $S/x $S/y;rm -f $S/x/*.png $S/y/*.png;export NODE_PATH=$(npm root -g);cd "$(dirname "$0")/.."
(LOG=$S/lx.txt timeout 280 node test/run.js test/t4.js $S/x/ > $S/x.txt 2>&1)& (ST=kill LOG=$S/ly.txt timeout 280 node test/run.js test/t4.js $S/y/ > $S/y.txt 2>&1)& wait;echo ゆるす;cut -c1-700 $S/x.txt|tail -${2:-14};echo たおす;cut -c1-700 $S/y.txt|tail -${2:-14}
