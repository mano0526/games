#!/bin/bash
# multi.sh "名前|js" ... → t.jpg に ならべる（2まいずつ同時）
S=/tmp/claude-0/s/794541488261/scratchpad; cd $S; W=${W:-960}; H=${H:-540}; Q=${Q:-1}; i=0; fs=""
for a in "$@"; do n=m$i; fs="$fs $S/$n.png"; rm -f $n.png; (echo "[$i] $(timeout 110 node shot.js $S/$n.png $W $H $Q "$a" 2>&1 | tr '\n' ' ' | cut -c1-1500)") & i=$((i+1)); [ $((i%3)) = 0 ] && wait; done; wait
$S/v/bin/python - $fs <<'P'
import sys
from PIL import Image
I=[Image.open(f).convert('RGB') for f in sys.argv[1:]];w,h=I[0].size;c=int(__import__('os').environ.get('C','1'));W=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)));[W.paste(im,(i%c*w,i//c*h)) for i,im in enumerate(I)];W.save('/tmp/claude-0/s/794541488261/scratchpad/t.jpg',quality=90)
P
