# 描いた EXR を 読む。 rd(道) → {層名: 配列}
import OpenEXR,numpy as np
def rd(p):
    f=OpenEXR.File(p,separate_channels=True);o={}
    for q in f.parts:
        nm=(q.name() or '').split('.')[-1] if len(f.parts)>1 else ''
        for k,c in q.channels.items():o[k if '.' in k else (nm or 'Combined')+'.'+k]=np.asarray(c.pixels,np.float32)
    g={}
    for k in o:
        b,ch=k.rsplit('.',1);n=b.split('.')[-1];g.setdefault(n,{})[ch]=o[k]
    r={}
    for n,c in g.items():
        ks=[q for q in('R','G','B') if q in c] or [q for q in('X','Y','Z') if q in c] or list(c);r[n]=np.stack([c[q] for q in ks],-1)
    return r
def show(x,g=2.2):
    """見る用：かるい 仕上げ"""
    x=np.maximum(x,0)*1.0;a=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);return (np.clip(a,0,1)**(1/g)*255).astype(np.uint8)
if __name__=='__main__':
    import sys,cv2;r=rd(sys.argv[1]);print({k:v.shape for k,v in r.items()});cv2.imwrite(sys.argv[2],show(r['Combined'])[...,::-1])
