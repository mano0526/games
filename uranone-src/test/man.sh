# 難しさを 4とおり 同時に：はじめての人／ふつうの人／うまい人（きびしい）／ふつうの人が たおす
S=$1;cd "$(dirname "$0")/..";export NODE_PATH=$(npm root -g);r(){ timeout 150 node test/run.js test/man.js $S/o/ >$S/m$1.txt 2>&1;}
(LAG=22 ERR=.25 RQ=.4 r 1)& (LAG=14 ERR=.1 RQ=.65 r 2)& (LAG=9 ERR=.04 RQ=.9 DF=2 r 3)& (LAG=14 ERR=.1 RQ=.65 ST=kill r 4)& wait
for i in 1 2 3 4;do echo "== $(echo はじめて ふつう うまい・きびしい ふつう・たおす|cut -d' ' -f$i)";cat $S/m$i.txt;done
