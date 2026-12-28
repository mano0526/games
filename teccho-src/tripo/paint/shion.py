# シオンの 部品わけ（crease.py 32 の 番号 → 材質）と 塗り。V,F,comp,g,X,Y,Z,ax が ある所で exec する
M=['hair','skin','jacket','trim','shirt','pants','rubber','strap','metal','pack','packd','shoe','sole','lace','eye','lash','brow','cup','led','glove']; I={m:i for i,m in enumerate(M)}
PX={'hair':('5b3a94','7a55bb',.42,0,220,.15),'skin':('e8bd9f','dba98a',.5,0,500,.05),'jacket':('6a4a9c','573b84',.74,0,900,.25),'trim':('33264c','291e3d',.8,0,900,.25),'shirt':('1d1e26','16171d',.88,0,1000,.2),'pants':('2b2e38','23252e',.82,0,800,.28),'rubber':('1d1f22','2b2e33',.5,0,400,.12),'strap':('24262b','2e3036',.8,0,1200,.3),
'pack':('3b3550','312c43',.85,0,800,.3),'packd':('2a2c33','22242a',.8,0,800,.3),'shoe':('2a272e','201e24',.5,0,500,.14),'sole':('6b4aa0','5a3d88',.8,0,300,.1),'lace':('8a66c4','7552ad',.8,0,1200,.3),'eye':('f0efee','e4e3e6',.12,0,50,0),'lash':('17121f','17121f',.6,0,50,0),'brow':('3f2a68','3f2a68',.8,0,50,0),'cup':('d6d3dc','c2bfca',.4,0,300,.05),'led':('49e0e6','49e0e6',.3,0,50,0),'glove':('2a2636','221f2c',.82,0,1100,.25)}
WEAR=('rubber','shoe','strap')
m=np.full(len(F),-1)
def S(n,*a): m[np.isin(g,a)]=I[n]
S('hair',75,83,85,106,76,240); S('skin',61); S('jacket',21); S('trim',359,356,56,417,237,183,278,23,219,150,215,20); S('strap',53,242,39,235,399,222,347,348,14,591,592,590,594,593,217,95,265); S('metal',543,679,66,420,438,631,239,284,82,496,497)
S('rubber',118,74,73,243,275,238,9); S('pack',55); S('packd',7,342,517); S('cup',267,80); S('led',186,189); S('trim',392); S('pants',6,353,600,672,671,539,537,585,584,588); S('shoe',3,194,1,193); S('sole',0,192); S('lace',137,130,126,5,125,205,202,198,196,511,213)
m[comp==42]=I['brow']; S('eye',104,257); S('lash',250); S('brow',252,259); m[(m<0)&np.isin(comp,[0,84])]=I['glove']; m[np.isin(comp,[0,84])]=I['glove']
_f=(m<0)&(Y<-.03)&(ax<.075); m[_f&(Z>1.634)&(Z<1.662)&np.isin(comp,[32,33,40,41])]=I['lash']; _n=np.bincount(g)[g]; _b=(Y<-.05)&(ax<.07)&(ax>.012)&(Z>=1.660)&(Z<1.685)&(_n<90)&~np.isin(g,[104,257,250]); m[_b&((m<0)|(m==I['skin']))]=I['brow']; m[(m<0)&(Z<.28)&~np.isin(comp,[10,19,54])]=I['metal']
from scipy.spatial import cKDTree as _K
for u in np.unique(comp[m<0]):
    a=(comp==u); q=a&(m<0); k=a&(m>=0)
    if not k.any(): k=m>=0
    m[q]=m[k][_K(C[k]).query(C[q])[1]]
_e=[C[g==104].mean(0),C[g==257].mean(0)]; _mx=(_e[0][0]+_e[1][0])/2
def HK(n,col,mix,mth,x,y,z,srgb,B):
    ab=mth('ABSOLUTE',mth('SUBTRACT',x,_mx)); lt=lambda v,c:mth('LESS_THAN',v,c); gt=lambda v,c:mth('GREATER_THAN',v,c); an=lambda a,b:mth('MULTIPLY',a,b); band=lambda v,c,h:lt(mth('ABSOLUTE',mth('SUBTRACT',v,c)),h)
    def ell(cx,cz,rx,rz): return mth('ADD',mth('POWER',mth('DIVIDE',mth('SUBTRACT',x,cx),rx),2.),mth('POWER',mth('DIVIDE',mth('SUBTRACT',z,cz),rz),2.))
    if n=='jacket':   # 前の 合わせ目・すそ・ひじから 先は 濃く、そでに 水色の 線（索敵の 波の 色）
        col=mix(col,an(an(lt(ab,.0085),lt(y,0.)),lt(z,1.45)),srgb('231a35')); col=mix(col,an(lt(z,1.035),lt(ab,.3)),srgb('33264c')); col=mix(col,gt(ab,.385),srgb('33264c')); col=mix(col,band(ab,.385,.005),srgb('49c9d6')); col=mix(col,an(band(z,1.318,.0045),lt(ab,.16)),srgb('49c9d6'))
    if n=='skin':
        col=mix(col,lt(z,1.483),srgb('1d1e26')); f=lt(y,-.045); soft=lambda cx,cz,rx,rz,k:an(an(mth('SUBTRACT',1.,mth('MINIMUM',1.,ell(cx,cz,rx,rz))),f),k)
        col=mix(col,soft(_mx,1.584,.025,.0095,.85),srgb('a8505c')); col=mix(col,soft(_mx-.043,1.615,.026,.02,.25),srgb('df7d74')); col=mix(col,soft(_mx+.043,1.615,.026,.02,.25),srgb('df7d74')); B.inputs['Subsurface Weight'].default_value=.12; B.inputs['Subsurface Radius'].default_value=(.012,.005,.003)
    if n=='eye':
        for e in _e:
            c=(float(e[0]),float(e[2])+.0008); col=mix(col,lt(ell(*c,.0088,.0098),1.),srgb('3a1f66')); col=mix(col,lt(ell(*c,.0072,.0082),1.),srgb('a06be0')); col=mix(col,lt(ell(*c,.0036,.0042),1.),srgb('120b1c')); col=mix(col,lt(ell(c[0]-.003,c[1]+.0035,.0016,.0018),1.),srgb('ffffff'))
    if n=='shoe': col=mix(col,lt(z,.045),srgb('5a3d88'))
    return col
PRO=dict(cup=.4,led=.3,glove=.84,eye=.12,lash=.6,brow=.8); PCL=dict(brow=.5,glove=.5)
def MATFIX(m): return m
def RIGID(rn):   # 頭：髪・ヘッドホン・マイク・顔、右の ももの 筒
    rn[:]=['','chest','l1','head','like']; r=np.zeros(len(F),int); r[np.bincount(comp)[comp]<2500]=4; r[np.isin(comp,[0,84,32])]=0; r[comp==9]=2; hd=[u for u in np.unique(comp) if u not in(1,33) and V[F[comp==u]][...,2].min()>1.50 and abs(V[F[comp==u]][...,0]).max()<.135]
    r[np.isin(comp,hd)]=3; r[(comp==33)&((Z>1.60)|((Z>1.565)&(Y<-.03)))]=3; return r
TONE=()
def REP(P,N,mt,g_,c_):   # 目・眉・そでの 線・後ろの 胸の 線・靴の 後ろ
    q=np.zeros(len(P)); ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1)); isM=lambda *n:np.isin(mt,[I[a] for a in n]); ab=abs(P[:,0]-_mx); q[isM('eye','brow','lash')]=1
    j=isM('jacket'); q[j]=np.maximum(1-ss(.018,.030,abs(ab[j]-.385)),(1-ss(.010,.018,abs(P[j,2]-1.318)))*(ab[j]<.2)); q[isM('trim')&(P[:,2]>1.25)&(P[:,2]<1.36)&(ab>.08)]=1; s_=isM('shoe','sole'); q[s_]=ss(-.6,-.2,N[s_,1]); return q
def REPC(a,mt): q=np.zeros(len(a)); h=mt==I['pants']; q[h]=np.clip((a[h,2]-a[h,1]*1.0-.075)/.03,0,1); return q   # ももの 横の 紫の かけら
