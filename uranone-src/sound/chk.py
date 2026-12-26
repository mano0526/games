import warnings; warnings.filterwarnings('ignore')
from ins import *
from ins import _D
for k in list(_D)[14:]:
    i=getattr(I,k)
    if isinstance(i,Samp):
        L=i.lay[-1]; ks=[q+i.o for q in sorted(L)]; c=ks[len(ks)//2]; y=i.note(c,1.5,.8); f=f0(y,hz(c)*.4,hz(c)*2.5); print(k,'o',i.o,'range',ks[0],ks[-1],'test',c,round(12*np.log2(max(f,1)/440)+69,2),'pk',round(float(np.abs(y).max()),2),'len',round(len(get(L[sorted(L)[len(L)//2]][0]))/SR,1))
    else: y=i.note(60,.5,.8); print(k,'syn pk',round(float(np.abs(y).max()),2),round(lufs(np.concatenate([y,y,y])),1))
