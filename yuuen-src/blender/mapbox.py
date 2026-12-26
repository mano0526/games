# 耳切りで 多角形を 三角に（穴なし・時計と反対まわり）
import numpy as np
def tri(p):
    p=np.asarray(p,float);I=list(range(len(p)));T=[]
    cr=lambda a,b,c:(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
    g=0
    while len(I)>3 and g<9999:
        g+=1;ok=0;best=None
        for k in range(len(I)):
            a,b,c=I[k-1],I[k],I[(k+1)%len(I)];A,B,C=p[a],p[b],p[c];z=cr(A,B,C)
            if z<=1e-12: continue
            if any(cr(A,B,p[j])>=-1e-12 and cr(B,C,p[j])>=-1e-12 and cr(C,A,p[j])>=-1e-12 for j in I if j not in (a,b,c)): continue
            q=z/max(((A-B)**2).sum(),((B-C)**2).sum(),((C-A)**2).sum())
            if best is None or q>best[0]: best=(q,k,(a,b,c))
        if best is None: T.append((I[0],I[1],I[2]));I.pop(1);continue
        T.append(best[2]);I.pop(best[1])
    T.append(tuple(I));return np.array(T)
