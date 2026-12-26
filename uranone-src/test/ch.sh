# えらぶ所を べつの 答えで（2番目・3番目）始めから 結末まで
S=$1;cd "$(dirname "$0")/..";export NODE_PATH=$(npm root -g);mkdir -p $S/c1 $S/c2
(DEF=1 LOG=$S/log1.txt timeout 170 node test/run.js test/t2.js $S/c1/ >$S/c1.txt 2>&1)& (DEF=2 ST=kill LOG=$S/log2.txt timeout 170 node test/run.js test/t2.js $S/c2/ >$S/c2.txt 2>&1)& wait;for i in 1 2;do echo "答え$((i+1))";cut -c1-600 $S/c$i.txt|tail -4;done
