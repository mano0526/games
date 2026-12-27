# ヒバリの 部品わけ（crease.py 32 の 番号 → 材質）と 塗り。V,F,comp,g,C,X,Y,Z,ax が ある所で exec する
M=['hair','skin','jacket','collar','rim','shirt','inner','band','strap','gold','belt','pouch','pants','legs','boot','shoe','sole','glove','eye','lash','brow','zip','metal']; I={m:i for i,m in enumerate(M)}
PX={'hair':('ec6f97','d1527c',.42,0,220,.15),'skin':('f0c3a6','e3b092',.5,0,500,.05),'jacket':('e9e6df','d6d2ca',.78,0,900,.22),'collar':('2c4f86','23406e',.8,0,900,.25),'rim':('f0ede6','dcd8cf',.8,0,900,.2),'shirt':('d9d6d0','c7c3bc',.88,0,1000,.2),'inner':('283350','1f2942',.85,0,1000,.2),'band':('2c4f86','23406e',.8,0,1000,.3),'strap':('22252d','2d313a',.8,0,1200,.3),
'gold':('e7b63f','c8942a',.35,.8,300,.05),'belt':('5a3a26','46301f',.62,0,700,.15),'pouch':('6a4830','553a27',.7,0,700,.2),'pants':('2a3a5e','212f4d',.84,0,800,.28),'legs':('23273a','1b1f2e',.86,0,900,.25),'boot':('30303a','25252e',.5,0,500,.12),'shoe':('2a2a33','202028',.5,0,500,.14),'sole':('d8607f','b84a68',.8,0,300,.1),'glove':('2b2d38','22242d',.8,0,1100,.25),
'eye':('f3f0f1','e8e4e6',.12,0,50,0),'lash':('2a121b','2a121b',.6,0,50,0),'brow':('a93e62','a93e62',.8,0,50,0),'zip':('9aa0a8','6b7078',.4,.8,1500,.4),'metal':('8b8f94','5d6166',.48,1,300,.06)}
WEAR=('boot','shoe','belt','pouch')
m=np.full(len(F),-1)
def S(n,*a): m[np.isin(g,a)]=I[n]
S('hair',69,102,120,123,221,233); S('jacket',35,278,365); S('collar',57,73,116,226); S('rim',38); S('shirt',62); S('band',65); S('inner',26,23,155,113,49,171); S('zip',33,34); S('gold',36,119,224,125,227,181,193,406,14,145,24,443,10,134,153); S('belt',267,331,332,148); S('pouch',150,22,158,360); S('strap',16,13,144); S('pants',20); S('legs',12,138); S('boot',2,135,11,136,218); S('shoe',1,140); S('sole',0,139)
S('eye',76,185,91,196,197); S('lash',75,74,182); S('brow',100,187)
m[np.isin(comp,[2,44])]=I['inner']; m[np.isin(comp,[1,46])]=I['jacket']; m[np.isin(comp,[0,47])]=I['glove']; m[(ax>.735)&~np.isin(comp,[0,47])]=I['gold']
_f=g==70; m[_f]=I['skin']; m[_f&(Z>1.553)&(((Y>.03)&(ax<.088))|(Y>.055)|((Z>1.71)&(Y>-.075))|(Z>1.732))]=I['hair']
_q=(m<0)&(Y<-.05)&(ax<.08); m[_q&(Z>1.61)&(Z<1.655)]=I['lash']; m[_q&(Z>=1.655)&(Z<1.685)]=I['brow']; m[(m<0)&(comp==15)&(Z<1.5)&(Z>1.46)&(ax<.05)]=I['shirt']
from scipy.spatial import cKDTree as _K
for u in np.unique(comp[m<0]):
    a=(comp==u); q=a&(m<0); k=a&(m>=0)
    if not k.any(): k=m>=0
    m[q]=m[k][_K(C[k]).query(C[q])[1]]
_ey=[(-.0316,1.6393),(.0454,1.6393)]; _mx=.0069
def HK(n,col,mix,mth,x,y,z,srgb,B):
    ab=mth('ABSOLUTE',mth('SUBTRACT',x,_mx)); lt=lambda v,c:mth('LESS_THAN',v,c); gt=lambda v,c:mth('GREATER_THAN',v,c); an=lambda a,b:mth('MULTIPLY',a,b); band=lambda v,c,h:lt(mth('ABSOLUTE',mth('SUBTRACT',v,c)),h)
    def ell(cx,cz,rx,rz): return mth('ADD',mth('POWER',mth('DIVIDE',mth('SUBTRACT',x,cx),rx),2.),mth('POWER',mth('DIVIDE',mth('SUBTRACT',z,cz),rz),2.))
    if n=='jacket':   # そで口の 紺と 金、すその 紺、手首の 折り返しの 紺
        col=mix(col,an(band(ab,.262,.008),gt(z,1.3)),srgb('2c4f86')); col=mix(col,band(ab,.249,.0025),srgb('d9a93a')); col=mix(col,an(lt(z,1.105),lt(ab,.2)),srgb('2c4f86')); col=mix(col,band(ab,.60,.012),srgb('2c4f86')); col=mix(col,band(ab,.582,.003),srgb('d9a93a'))
    if n=='skin':
        f=lt(y,-.045); soft=lambda cx,cz,rx,rz,k:an(an(mth('SUBTRACT',1.,mth('MINIMUM',1.,ell(cx,cz,rx,rz))),f),k)
        col=mix(col,soft(_mx,1.5705,.030,.0085,1.),srgb('c4606c')); col=mix(col,soft(_mx-.05,1.605,.026,.02,.3),srgb('ec8686')); col=mix(col,soft(_mx+.05,1.605,.026,.02,.3),srgb('ec8686')); B.inputs['Subsurface Weight'].default_value=.12; B.inputs['Subsurface Radius'].default_value=(.012,.005,.003)
    if n=='eye':
        for cx,cz in _ey: col=mix(col,lt(ell(cx,cz,.0112,.0120),1.),srgb('6e1838')); col=mix(col,lt(ell(cx,cz-.0006,.0096,.0104),1.),srgb('e0668a')); col=mix(col,lt(ell(cx,cz,.0045,.0052),1.),srgb('1c080f')); col=mix(col,lt(ell(cx-.004,cz+.0045,.0024,.0026),1.),srgb('ffffff'))
    return col
PRO=dict(eye=.12,lash=.6,brow=.8,glove=.82,gold=.35); PCL={k_:.5 for k_ in('jacket','collar','rim','shirt','inner','band','pants','legs','brow','glove')}; PCL.update(gold=1)
def MATFIX(m): return m
def RIGID(rn):   # 髪・顔・髪留めは 頭。ほかの 小物は 真下の 体と 同じ
    rn[:]=['','head','like']; r=np.zeros(len(F),int); n=np.bincount(comp)[comp]; r[n<700]=2; r[np.isin(comp,[0,1,2,5,22,35,44,46,47])]=0
    hd=[u for u in np.unique(comp) if u!=4 and V[F[comp==u]][...,2].min()>1.495 and abs(V[F[comp==u]][...,0]).max()<.21]; r[np.isin(comp,hd)]=1; r[(comp==4)&((Z>1.55)|((Z>1.515)&(Y<-.03)))]=1; return r
TONE=()
def REP(P,N,mt,g_,c_):   # 目・眉・まつげ・髪の 金具
    q=np.zeros(len(P)); isM=lambda *n:np.isin(mt,[I[a] for a in n]); q[isM('eye','brow','lash')]=1; q[isM('gold')&(P[:,2]>1.55)]=1; return q
