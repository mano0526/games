# ゆるす・たおす の 2とおりを 同時に 通す：two.sh 作業場所
S=${1:?作業場所を わたす};mkdir -p $S/d $S/k;rm -f $S/d/*.png $S/k/*.png;export NODE_PATH=$(npm root -g);cd "$(dirname "$0")/.."
(LOG=$S/logs.txt timeout 170 node test/run.js test/t2.js $S/d/ >$S/d.txt 2>&1)& (ST=kill LOG=$S/logk.txt timeout 170 node test/run.js test/t2.js $S/k/ >$S/k.txt 2>&1)& wait;echo "ゆるす";cut -c1-700 $S/d.txt|tail -${2:-14};echo "たおす";cut -c1-700 $S/k.txt|tail -${2:-14}
