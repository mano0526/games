#!/bin/bash
# 確認用：pv.sh "cam1" "cam2" ... → work/s.jpg に縦にならべる
. /tmp/claude-0/s/856406335250/scratchpad/venv/bin/activate; W=/tmp/claude-0/s/856406335250/scratchpad/work; cd /home/user/games/salvage-src
python shot.py $W/s ${RW:-960} ${RH:-540} ${SPP:-16} "$@" 2>&1 | grep -E 'rror' | grep -v CUEW
python - $# <<'P'
from PIL import Image;import sys
W='/tmp/claude-0/s/856406335250/scratchpad/work/'
a=[Image.open(f'{W}s_{i}.jpg') for i in range(int(sys.argv[1]))];w,h=a[0].size;im=Image.new('RGB',(w,h*len(a)));[im.paste(x,(0,h*i)) for i,x in enumerate(a)];im.save(W+'s.jpg',quality=85)
P
