#!/bin/bash
# 全試験を 3本ずつ まとめて走らせる： bash test/all.sh 記録フォルダ   （3〜5分。結果は 最後の行）
cd "$(dirname "$0")/.."; O=${1:-/tmp/fgtest}; mkdir -p $O; rm -f $O/*.log $O/sum.txt
L=("node test/sim.mjs" "node test/classic.mjs" "node test/x_motion.mjs" "node test/trial.mjs" "node test/bones.mjs" "node test/combo.mjs 0" "node test/combo.mjs 1" "node test/combo.mjs 2" "node test/combo.mjs 3" "node test/combo.mjs 4" "node test/combo.mjs 5" "node test/combo.mjs 6" "node test/lv.mjs 1 0 0" "node test/lv.mjs 2 1 1" "node test/lv.mjs 3 2 0 600" "node test/lv.mjs 3 2 1 600" "node test/lv.mjs 3 2 2 600" "node test/lv.mjs 3 2 3 600" "node test/lv.mjs 3 2 4 600" "node test/lv.mjs 3 2 5 600" "node test/lv.mjs 3 2 6 600" "node test/input.cjs" "node test/ui.cjs $O/u menu" "node test/ui.cjs $O/u tr" "node test/ui.cjs $O/p phone" "node test/play.cjs $O keys" "node test/play.cjs $O match" "node test/play.cjs $O phone" "node test/nan.cjs 0 x $O/nan.jpg")
for f in test/x_*.mjs test/x_*.cjs;do [ -f "$f" ]&&L+=("node $f $O");done; L+=("node test/x_net.cjs $O relay")
cp ../fight.html $O/fight.html; export FG=$O/fight.html   # 写しで試す（試験中に 作りなおしても まざらない）
N=$(node -e "import('./src/sim.js').then(s=>console.log(s.CH.length))"); for((c=0;c<N;c++));do L+=("node test/draw.cjs $c 0" "node test/draw.cjs $c 1");for k in 0 1 2 3;do L+=("node test/nan.cjs $c $k");done;done
for t in "${L[@]}";do n=$(echo $t|sed "s#$O##g;s/node test.//;s/[^a-zA-Z0-9]/_/g"); ( timeout 280 $t >$O/$n.log 2>&1; r=$?; echo "$r $n $(grep -c '^NG' $O/$n.log)" >>$O/sum.txt )& while [ $(jobs -r|wc -l) -ge 3 ];do wait -n;done;done;wait
echo "全 ${#L[@]} 本、失敗 $(awk '$1!=0||$3!=0' $O/sum.txt|wc -l)"; awk '$1!=0||$3!=0' $O/sum.txt
