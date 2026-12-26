# 旋律が 和音と 半音で ぶつかる所（長く のびる 強い拍だけ）を さがす。DRY=1 python3 clash.py
import songs,collections
NN='C C# D D# E F F# G G# A A# B'.split()
for k in songs.ALL:
    s=getattr(songs,k)('/tmp')
    if not hasattr(s,'log'): continue
    L=s.log; out=[]
    if not L: continue
    for (b,t,p,d,v) in L:
        if d<1 or t%1: continue
        for (b2,t2,p2,d2,v2) in L:
            if b2==b or p2>p and (p2-p)!=1: continue
            ov=min(t+d,t2+d2)-max(t,t2)
            if ov>=.9 and (p-p2)%12==1 : out.append((t,f'{b}:{NN[p%12]}{p//12-1} x {b2}:{NN[p2%12]}{p2//12-1}'))
    c=collections.OrderedDict()
    for t,x in sorted(out): c.setdefault((int(t)//4+1,t%4),[]).append(x)
    print(k,len(c)); 
    for q,x in list(c.items())[:14]: print('   小節',q[0],'拍',q[1]+1,'|',' , '.join(sorted(set(x)))[:150])
