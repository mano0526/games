# イワトの 部品わけ（crease.py 32 の 番号 → 材質）と 塗り。V,F,comp,g,C,X,Y,Z,ax が ある所で exec する
M=['skin','shirt','vest','pad','plate','pouch','flap','strap','metal','hat','belt','pants','pantp','shoe','cuff','sole','watch','glove','led']; I={m:i for i,m in enumerate(M)}
PX={'skin':('8a5638','764630',.5,0,500,.05),'shirt':('2b3230','222826',.9,0,1000,.22),'band':('e0ac2c','c3921f',.78,0,900,.25),'vest':('3b4a42','2f3c36',.86,0,900,.3),'pad':('e3ae2e','c08e1f',.55,0,500,.1),'plate':('454c4b','383e3e',.6,0,400,.12),'pouch':('5a5f45','4a4e39',.86,0,900,.3),'flap':('4c513b','3f4331',.86,0,900,.3),'strap':('1e2221','2a2f2d',.8,0,1200,.3),
'metal':('8b8f94','5d6166',.48,1,300,.06),'hat':('e9b52c','d39c1d',.42,0,300,.05),'belt':('6b4a2c','553920',.65,0,700,.15),'pants':('4d463a','3f392f',.88,0,800,.3),'pantp':('5f5646','4e4739',.88,0,800,.3),'shoe':('6a4526','52351c',.55,0,500,.14),'cuff':('5a3a20','472d18',.6,0,500,.14),'sole':('1c1c1d','272728',.85,0,300,.1),'watch':('17191a','232627',.45,0,300,.06),'glove':('7a5a34','664a2a',.75,0,900,.2),'led':('ffc23c','ffc23c',.3,0,50,0)}
WEAR=('shoe','cuff','pad','strap','hat')
# 盛り上がりの 谷だけで もう一度 分ける（肩当て・ポケット・靴底が 本体と つながっていたため）
def _sub(q,TH=15):
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    f=np.unique(np.round(V*2e4).astype(int),axis=0,return_inverse=True)[1].ravel()[F]; n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
    E=np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1); fi=np.tile(np.arange(len(F)),3); k=np.lexsort((E[:,1],E[:,0])); E,fi=E[k],fi[k]; s=(E[1:]==E[:-1]).all(1); a,b=fi[:-1][s],fi[1:][s]
    an=np.degrees(np.arccos(np.clip((n[a]*n[b]).sum(1),-1,1))); ok=(~(((n[a]*(C[b]-C[a])).sum(1)>0)&(an>=TH)))&(g[a]==g[b])&np.isin(g[a],q)
    return connected_components(coo_matrix((np.ones(ok.sum()),(a[ok],b[ok])),shape=(len(F),)*2),directed=False)[1]
_h=_sub([0,12,86]); _HT=lambda q:[u for u in np.unique(_h[g==q]) if (_h==u).sum()>60]
_z=lambda u:(C[_h==u].min(0),C[_h==u].max(0),(_h==u).sum())
m=np.full(len(F),-1)
def S(n,*a): m[np.isin(g,a)]=I[n]
S('hat',43); S('skin',42,148); S('shirt',7,120); S('shirt',13,163,72); S('pants',2,235); S('pantp',4,5,6,90,91,154); S('belt',23); S('pouch',14,92,69,158,80,77,156,16,103); S('flap',31,114,357,246,34,117,300,110,27); S('led',193,301,39); S('metal',35,116,15,94,108); S('strap',187,292,191,302,180,178,177,174,17,273,271,29,112,294)
S('plate',38,282); S('pad',37,26); S('sole',87); m[np.isin(comp,[1,26])]=I['watch']
m[g==12]=I['vest']
for u in _HT(12):
    a,b,n=_z(u); w=_h==u
    if n>600 and a[2]>1.35: m[w]=I['pad']
    elif n<400 and b[2]<1.23 and np.abs([a[0],b[0]]).max()>.17: m[w]=I['pouch']
    elif n<200 and -.13<a[0] and b[0]<.13 and b[1]<-.15: m[w]=I['pad']
for q in (0,86):
    m[g==q]=I['shoe']
    for u in _HT(q):
        a,b,n=_z(u)
        if b[2]<.075: m[_h==u]=I['sole']
        elif b[2]>.4: m[_h==u]=I['cuff']
m[(comp==0)&(ax>.745)]=I['glove']
from scipy.spatial import cKDTree as _K
for u in np.unique(comp[m<0]):
    a=(comp==u); q=a&(m<0); k=a&(m>=0)
    if not k.any(): k=m>=0
    m[q]=m[k][_K(C[k]).query(C[q])[1]]
_mx=-.002; _ey=[(-.037,1.6055),(.0335,1.607)]
def HK(n,col,mix,mth,x,y,z,srgb,B):
    ab=mth('ABSOLUTE',mth('SUBTRACT',x,_mx)); lt=lambda v,c:mth('LESS_THAN',v,c); gt=lambda v,c:mth('GREATER_THAN',v,c); an=lambda a,b:mth('MULTIPLY',a,b); band=lambda v,c,h:lt(mth('ABSOLUTE',mth('SUBTRACT',v,c)),h)
    def ell(cx,cz,rx,rz): return mth('ADD',mth('POWER',mth('DIVIDE',mth('SUBTRACT',x,cx),rx),2.),mth('POWER',mth('DIVIDE',mth('SUBTRACT',z,cz),rz),2.))
    if n=='shirt': col=mix(col,band(ab,.365,.014),srgb('e0ac2c')); col=mix(col,gt(ab,.40),srgb('6c4836'))   # 半そで。腕の 帯から 先は 肌
    if n=='vest':   # 光を はね返す 帯：黄と 銀
        k=gt(y,.06); col=mix(col,an(band(z,1.13,.026),gt(ab,.13)),srgb('e0ac2c')); col=mix(col,an(band(z,1.13,.012),gt(ab,.13)),srgb('c9cdd0'))
    if n=='pants': col=mix(col,band(z,.60,.014),srgb('c9cdd0')); col=mix(col,mth('ADD',band(z,.618,.0045),band(z,.582,.0045)),srgb('e0ac2c'))
    if n=='skin':
        f=lt(y,-.045); soft=lambda cx,cz,rx,rz,k:an(an(mth('SUBTRACT',1.,mth('MINIMUM',1.,ell(cx,cz,rx,rz))),f),k)
        cl=lambda v:mth('MINIMUM',1.,mth('MAXIMUM',0.,v)); ft=lambda e,k:cl(mth('MULTIPLY',mth('SUBTRACT',1.,e),k))   # 形の ふちを ぼかす
        def e3(cy,cz,rx,ry,rz): return mth('ADD',ell(_mx,cz,rx,rz),mth('POWER',mth('DIVIDE',mth('SUBTRACT',y,cy),ry),2.))
        col=mix(col,an(ft(e3(-.085,1.503,.062,.058,.044),2.2),.93),srgb('33221a')); col=mix(col,an(ft(ell(_mx,1.5455,.037,.0085),1.6),an(lt(y,-.06),.85)),srgb('33221a'))
        col=mix(col,an(ft(ell(_mx,1.527,.031,.013),2.5),an(lt(y,-.06),.9)),srgb('7d4238'))
        for i,(cx,cz) in enumerate(_ey):
            col=mix(col,an(lt(ell(cx,cz+.0165,.022,.0045),1.),f),srgb('241712')); col=mix(col,an(lt(ell(cx,cz,.0145,.0055),1.),f),srgb('1a100c')); col=mix(col,an(lt(ell(cx,cz-.0003,.0125,.0040),1.),f),srgb('e6e0d8')); col=mix(col,an(lt(ell(cx,cz,.0048,.0044),1.),f),srgb('6b4416')); col=mix(col,an(lt(ell(cx,cz,.0022,.0022),1.),f),srgb('0c0806'))
        B.inputs['Subsurface Weight'].default_value=.1; B.inputs['Subsurface Radius'].default_value=(.012,.005,.003)
    return col
PRO=dict(led=.3,glove=.75,watch=.45,hat=.42,pad=.55,skin=.55); PCL={k_:.5 for k_ in('shirt','vest','pouch','flap','pants','pantp','glove')}
def MATFIX(m): return m
def RIGID(rn):   # ヘルメットと 顔は 頭、時計は 手首の 前。ほかの 小物は 真下の 体と 同じ
    rn[:]=['','head','like']; r=np.zeros(len(F),int); n=np.bincount(comp)[comp]; r[n<1100]=2; r[np.isin(comp,[0,2,4,11])]=0; r[comp==13]=1; r[(comp==11)&((Z>1.54)|((Z>1.475)&(Y<-.05)))]=1; return r
TONE=()
def REP(P,N,mt,g_,c_):   # そでと 腕の 帯・目と 眉・後ろの 反射の 帯・長靴の 後ろ
    q=np.zeros(len(P)); ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1)); isM=lambda *n:np.isin(mt,[I[a] for a in n]); ab=abs(P[:,0]-_mx)
    j=isM('shirt'); q[j]=np.maximum(1-ss(.042,.058,abs(ab[j]-.372)),np.where(ab[j]<.33,1,.8*(ab[j]>.40))); s=isM('skin'); q[s]=np.where((abs(P[s,2]-1.611)<.02)&(P[s,1]<-.05)&(ab[s]<.062),1,0)
    v=isM('vest'); q[v]=(1-ss(.03,.04,abs(P[v,2]-1.13)))*(ab[v]>.11); h=isM('shoe','cuff'); q[h]=ss(-.5,-.1,N[h,1]); return q
def ARMOFF():   # 防弾着は 胴とだけ 動く。下の シャツも、着の 下に かくれる所は いっしょに
    a=np.zeros(len(F)); a[comp==4]=1; q=comp==0; u=np.clip((.245-ax[q])/.10,0,1); a[q]=u*u*(3-2*u); return a
