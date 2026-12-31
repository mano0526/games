# 旋律（stem b）と 和音・低音が 強い拍で 半音で ぶつかる所：DRY=1 python3 butsu.py 曲…（ura.py）
import ura,sys
N='C C# D D# E F F# G G# A A# B'.split()
for k in sys.argv[1:]:
    s=getattr(ura,k)('/tmp'); L=[q for q in s.log]; o={}
    for (a,t,p,d,v) in L:
        if s.B[a]['stem']!='b' or d<.9 or a in('mb','bl'): continue
        for (c,t2,p2,d2,v2) in L:
            if s.B[c]['stem']=='b' and c==a: continue
            ov=min(t+d,t2+d2)-max(t,t2)
            if ov>=.7 and (p-p2)%12 in(1,11) : o.setdefault(int(t//s.bpb),set()).add(f'{a}{N[p%12]}×{c}{N[p2%12]}@{t%s.bpb:g}')
    print(k,len(o),{b:sorted(x)[:4] for b,x in sorted(o.items())})
