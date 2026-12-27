# 全ボード×3種で 10ターン：スターの数と のこりコイン
cd /tmp/claude-0/s/237935810361/scratchpad; mkdir -p w/st; rm -f w/st/*; run(){ for b in $1; do for s in 1 2 3; do timeout 60 node t/full.js $((b*100+s)) ${T:-10} $b > w/st/$b.$s 2>&1; done; done; }; run "0 4" & run "1 5" & run "2 6" & run "3 7" & wait
python3 - <<'P'
import re,glob,json,os
r={}
for f in sorted(glob.glob('w/st/*')):
    t=open(f).read();b=int(os.path.basename(f)[0]);m=re.search(r'"stars":(\[.*?\]),"coins":(\[.*?\])',t)
    if not m:print('だめ',f,t[:150]);continue
    r.setdefault(b,[]).append((json.loads(m[1]),json.loads(m[2]),'エラー 0' in t))
n='castle sea snow island space park desert sky'.split();A=[]
for b in r:print(n[b],[x[0] for x in r[b]],'コイン',[sum(x[1]) for x in r[b]],'エラーあり',[x[2] for x in r[b]].count(False));A+=[(sum(x[0]),sum(x[1])) for x in r[b]]
print('平均 スター',sum(a for a,_ in A)/len(A),'コイン',sum(b for _,b in A)/len(A),len(A),'試合')
P
python3 - <<'P'
import re,glob
c={}
for f in glob.glob('w/st/*'):
    t=open(f).read()
    for k in('ffa','1v3','2v2','battle','duel'):
        m=re.search('"%s":([0-9]+)'%k,t);c[k]=c.get(k,0)+(int(m[1]) if m else 0)
print('形式',c)
P
