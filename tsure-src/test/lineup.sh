#!/bin/bash
# 6人を ならべて 撮る：lineup.sh 出力の頭 [向き] [顔=1]
. ~/.tsenv; A=${2:-0};F=${3:-0}
X $1.jpg 1500 640 2 "const K=['haru','sou','yuzu','gen','ritsu','nana'];const b=t.at(-14,20.6,0);const w=.9,sx=Math.cos(w),sz=-Math.sin(w);for(let i=0;i<6;i++){const c=await t.char(K[i]);const d=(i-2.5)*$([ $F = 1 ] && echo .42 || echo .66);c.rest(b[0]+sx*d,b[1]+($F?({gen:0}[K[i]]||0):0),b[2]+sz*d,w+$A);if($F>1)c.ex=t.EX[i+($F-2)*2]}const d=$F?3.0:4.4;const y=$F?1.40:.82;t.look([b[0]+Math.sin(w)*d,y,b[2]+Math.cos(w)*d],[b[0],y-.02,b[2]],$([ $F = 0 ] && echo 24 || echo 20));t.shot(b,8);await save('')" | grep -v ReadP
