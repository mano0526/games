# ナギサの 部品わけ（seg.npz から 背中の 長い 棒を 外した あとの crease.py の 番号 → 材質）
M=['hair','skin','jacket','trim','shirt','pants','rubber','strap','metal','pack','packd','shoe','sole','lace','cap','eye','lash','brow','case','zip','patch']; I={m:i for i,m in enumerate(M)}
PX={'hair':('235799','3a7cbf',.45,0,220,.15),'skin':('e6b699','d8a184',.5,0,500,.05),'jacket':('1f8b88','166a6c',.78,0,900,.25),'trim':('134f54','0f3f44',.8,0,900,.25),'shirt':('dfe3e2','c3cac9',.88,0,1000,.2),'pants':('394654','2b3642',.85,0,800,.28),
'cap':('eceeec','d5dad8',.82,0,1100,.15),'eye':('eef0ef','e2e6e6',.12,0,50,0),'lash':('14202f','14202f',.6,0,50,0),'brow':('1d3d6c','1d3d6c',.8,0,50,0),'pack':('5b6b66','495853',.85,0,800,.3),'packd':('2f3a3a','262f2f',.8,0,800,.3),'case':('d9dedb','b9c2bf',.5,0,300,.06),'shoe':('5a4434','44332a',.6,0,500,.14),'sole':('26221f','1a1715',.8,0,300,.1),'lace':('c9b48c','a8946c',.85,0,1200,.3),'patch':('1f8b88','166a6c',.8,0,700,.2)}
WEAR=('rubber','shoe','strap')   # 角の すれを 付ける 材質（胸や ももに 付けると しみに 見えた）
m=np.full(len(F),-1)
def S(n,*a): m[np.isin(g,a)]=I[n]
S('hair',98,111,270,271,273,275,232,210); S('cap',121); S('trim',377,89,228,231); S('skin',96,56,256); S('jacket',66); S('shirt',92,144,260,64,205,207,209); S('patch',155)
S('strap',90,234,59,325,60,467,315,455,201,279); S('metal',88,91,94,67,219,233,65,340,342,346,208,140,264,267); S('eye',115,238); S('lash',99,236); S('brow',107,251)
S('case',145,153,146,147,262,266); S('jacket',151); S('pants',35,339,477); S('rubber',36,143,412); S('packd',41,48,50,54,46,196); S('pack',44,195); S('metal',45); S('shoe',1,164); S('sole',0,162)
m[(comp==43)&(m<0)]=I['pack']; m[(m<0)&(Z<.26)&~np.isin(comp,[11,70])]=I['lace']; m[(m<0)&(ax<.07)&(Y<-.03)&(Z>1.585)&(Z<1.635)&(comp!=39)]=I['lash']
m[np.isin(comp,[11,70])&~np.isin(g,[0,1,162,164])&(Z>.07)&(Y<.0)]=I['lace']   # 靴と つながった ひも
# のこりの かけら＝同じ 部品の 中で いちばん 近い 面と 同じ
from scipy.spatial import cKDTree as _K
for u in np.unique(comp[m<0]):
    a=(comp==u); q=a&(m<0); k=a&(m>=0)
    if not k.any(): k=m>=0
    m[q]=m[k][_K(C[k]).query(C[q])[1]]
_e=[C[g==115].mean(0),C[g==238].mean(0)]; _mx=(_e[0][0]+_e[1][0])/2
def HK(n,col,mix,mth,x,y,z,srgb,B):
    ab=mth('ABSOLUTE',x); lt=lambda v,c:mth('LESS_THAN',v,c); gt=lambda v,c:mth('GREATER_THAN',v,c); an=lambda a,b:mth('MULTIPLY',a,b); band=lambda v,c,h:lt(mth('ABSOLUTE',mth('SUBTRACT',v,c)),h)
    def ell(cx,cz,rx,rz): return mth('ADD',mth('POWER',mth('DIVIDE',mth('SUBTRACT',x,cx),rx),2.),mth('POWER',mth('DIVIDE',mth('SUBTRACT',z,cz),rz),2.))
    if n=='jacket':   # 白い そで・肩の 縫い目・反射の 帯
        col=mix(col,gt(ab,.150),srgb('dfe3e2')); col=mix(col,band(ab,.150,.0035),srgb('134f54')); col=mix(col,an(band(ab,.226,.008),gt(z,1.2)),srgb('1f8b88')); col=mix(col,an(band(z,1.262,.010),lt(ab,.15)),srgb('dfe3e2'))
    if n=='pants':    # 腹は 白い シャツ、腰から 下が ズボン
        top=mth('ADD',1.046,mth('MULTIPLY',gt(y,0.),.022)); col=mix(col,an(gt(z,top),lt(ab,.0765)),srgb('dfe3e2')); col=mix(col,an(an(band(ab,.0765,.0016),gt(z,1.05)),gt(z,top)),srgb('8f9a98'))
        col=mix(col,band(z,.352,.006),srgb('1f8b88'))
    if n=='skin':     # 手ぶくろ・くちびる・ほほ
        col=mix(col,gt(ab,.560),srgb('1d5557')); col=mix(col,band(ab,.563,.005),srgb('dfe3e2')); f=lt(y,-.06)
        soft=lambda cx,cz,rx,rz,k:an(an(mth('SUBTRACT',1.,mth('MINIMUM',1.,ell(cx,cz,rx,rz))),f),k)
        col=mix(col,soft(_mx,1.558,.026,.0085,.8),srgb('b9605a')); col=mix(col,soft(_mx-.043,1.583,.026,.02,.28),srgb('e0806c')); col=mix(col,soft(_mx+.043,1.583,.026,.02,.28),srgb('e0806c'))
        B.inputs['Subsurface Weight'].default_value=.12; B.inputs['Subsurface Radius'].default_value=(.012,.005,.003)
    if n=='eye':
        for e in _e:
            c=(float(e[0]),float(e[2])+.0008); col=mix(col,lt(ell(*c,.0088,.0098),1.),srgb('163a63')); col=mix(col,lt(ell(*c,.0072,.0082),1.),srgb('4f9fd6')); col=mix(col,lt(ell(*c,.0036,.0042),1.),srgb('0b1420')); col=mix(col,lt(ell(c[0]-.003,c[1]+.0035,.0016,.0018),1.),srgb('ffffff'))
    if n=='sole': col=mix(col,gt(z,.055),srgb('5a4434'))
    if n=='cap':      # 前の 小さな 印（青緑の 十字では なく しずく＋波＝碇の 町の 救護班）
        fr=lt(y,-.02); col=mix(col,an(fr,lt(ell(_mx,1.745,.017,.017),1.)),srgb('1f8b88')); col=mix(col,an(fr,an(lt(ell(_mx,1.745,.012,.012),1.),band(mth('ADD',z,mth('MULTIPLY',mth('SINE',mth('MULTIPLY',x,420.)),.002)),1.744,.0022))),srgb('eceeec'))
    return col
# mat.py 用：粗さ・布/金属・1つの 骨だけで 動く 部品
PRO=dict(cap=.86,eye=.12,lash=.6,brow=.8,case=.42); PCL=dict(cap=.5,brow=.5)
def RIGID(rn):
    rn[:]=['','chest','l1','head']; r=np.zeros(len(F),int); r[np.isin(comp,[43,44])|np.isin(g,[264,266,267,279])|np.isin(comp,np.unique(comp[np.isin(g,[264,266,267,279])]))]=1
    r[np.isin(comp,np.unique(comp[np.isin(g,[36,41,48,50,54,143,412])]))&(comp!=18)]=2
    br=np.isin(g,[232,231,233,210,271,275]); r[(((Z>1.592)|((Z>1.545)&(Y<-.04)&(ax<.07))|np.isin(comp,[39,42]))&~br)]=3; return r
# repaint.py 用：Tripo が まちがえた 所（後ろの 上着・背中の 医療パック・靴の 後ろ・帽子の 印）
TONE=()   # 白と 青緑が まざる 上着などに 使うと 白が 桃色に なる
def REP(P,N,mt,g_,c_):
    q=np.zeros(len(P)); ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1)); isM=lambda *n:np.isin(mt,[I[a] for a in n]); ab=abs(P[:,0])
    pk=np.isin(c_,[43,44])|np.isin(c_,np.unique(comp[np.isin(g,[264,266,267,279])])); q[pk]=1
    tor=isM('jacket','shirt','strap','patch','trim')&(P[:,2]>1.10)&(P[:,2]<1.52)&~pk; q[tor]=ss(-.25,.15,N[tor,1])
    slv=isM('jacket')&(ab>.16); q[slv]=np.maximum(q[slv],ss(-.55,-.15,N[slv,1])); e=isM('jacket')&(ab<=.16)&(P[:,2]<1.285)&(P[:,1]>-.09); q[e]=np.maximum(q[e],ss(-.6,-.2,N[e,1]))
    sh=isM('shoe','lace','sole'); q[sh]=ss(-.75,-.35,N[sh,1]); d=np.hypot(P[:,0]-_mx,P[:,2]-1.745); cp=isM('cap')&(P[:,1]<0); q[cp]=np.maximum(q[cp],1-ss(.019,.024,d[cp]))
    w=isM('pants')&(P[:,2]>1.02)&(P[:,1]>-.05); q[w]=np.maximum(q[w],ss(-.35,.1,N[w,1])); return q   # 顔は さわらない（鼻の 横の 黒い すじは 絵でなく 形の 影）
def MATFIX(m): m[(m==I['skin'])&(ax>.560)]=I['trim']; return m   # 手ぶくろは 布
def REPC(a,mt):   # 髪に 肌や 茶色が まざった 所
    q=np.zeros(len(a)); h=mt==I['hair']; q[h]=np.clip((a[h,0]-a[h,2]*.62)/.06,0,1); return q
