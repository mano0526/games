# ユーザーが Tripo で 作った 立体（色なし・骨なし）を カートの 形に する
#   python3 tripo.py seg もらった.glb 名前 出力.png   … 部品の 番号を 見る
#   python3 tripo.py go  もらった.glb 名前            … kart/m/名前.bin.gz
# 人ごとの 表は 下の MEN。部品の 番号 → 色・材質・ついて動く 骨
from sdf import *
import sys,json
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
OUT=os.path.dirname(os.path.abspath(__file__))+'/../../kart/m/'
def read(p):
    d=open(p,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];T={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];k={'VEC3':3,'SCALAR':1}[a['type']];return np.frombuffer(b,T,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    p=j['meshes'][0]['primitives'][0];P=acc(p['attributes']['POSITION']).astype(float);N=acc(p['attributes']['NORMAL']).astype(float);I_=acc(p['indices']).reshape(-1,3).astype(int)
    _,ix=np.unique(np.round(P,6),axis=0,return_inverse=True);ix=ix.ravel();m=ix.max()+1;v=np.zeros((m,3));v[ix]=P;q=np.zeros((m,3));np.add.at(q,ix,N);q/=ln(q)[:,None]+1e-9;t=ix[I_];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    e=np.r_[t[:,:2],t[:,1:]];m,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2),False);o=np.argsort(-np.bincount(l));r=np.empty(m,int);r[o]=np.arange(m);return v,q,t,r[l]
def smooth(v,t,k,it):# えらんだ 点だけ ならす（鼻の でっぱりを ひかえめに）
    e=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]];e=np.r_[e,e[:,::-1]];A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),)*2).tocsr();A.data[:]=1;D=np.asarray(A.sum(1)).ravel()[:,None]+1e-9;v=v.copy()
    for _ in range(it): v[k]=v[k]*.4+(A@v/D)[k]*.6
    return v
def vn(v,t):
    a=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);n=np.zeros_like(v)
    for i in range(3): np.add.at(n,t[:,i],a)
    return n/(ln(n)[:,None]+1e-12)
def less(v,n,t,k):# 面を へらす。法線は もとの 近い点から（なめらかさを のこす）
    if k>=len(t): return v,n,t
    a,b=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_reduction=1-k/len(t),agg=3);a=a.astype(float);b=b[(b[:,0]!=b[:,1])&(b[:,1]!=b[:,2])&(b[:,0]!=b[:,2])];g=vn(a,b);d,ix=cKDTree(v).query(a,k=6);w=np.exp(-d/.004)*np.clip((n[ix]*g[:,None]).sum(-1),.02,1)**3;m=(n[ix]*w[...,None]).sum(1);return a,m/(ln(m)[:,None]+1e-12),b
RED=(.62,.055,.045);DR=(.40,.030,.030);WH=(.90,.89,.86);NV=(.06,.09,.22);DN=(.035,.05,.13);BK=(.05,.05,.06);HA=(.23,.088,.033);SK=(1.,.80,.66)
def hay_jacket(M):
    def f(v,n):
        x,y,z=v.T;s=np.abs(x);c=np.tile(V(*RED),(len(v),1));arm=np.clip(((s-.10)*.797+(.315-y)*.604),0,1);A=(s>.104)&((s-.10)*.604-(.315-y)*.797>-.050)
        w=(~A)&(((s<.0085)&(z>.05))|(y>.352));c[w]=WH;c[(~A)&(y<.196)]=DR;c[A&(arm>.052)&(arm<.076)]=WH;c[A&(arm>.124)]=DR;return c
    return f
def shoe(M):
    def f(v,n):
        c=np.tile(V(*RED),(len(v),1));c[v[:,1]<.0245]=WH;c[(v[:,2]>.098)&(v[:,1]<.047)&(v[:,1]>=.0245)]=WH;return c
    return f
# c＝左右の まん中 x、z＝前後の まん中、nk＝首、sb/sh＝体と 頭の 大きさ、J＝関節（左がわ。もとの 大きさ）
MEN={'hayate':dict(c=.024,z=.035,nk=.355,sb=1.95,sh=1.55,fit=[.11,.07,.07,-.02],tri=27000,tri1=7000,
    J=dict(hip=(0,.205),chest=(0,.265),head=(0,.352),ua=(.100,.318,.0),fa=(.172,.262,.0),ha=(.243,.208,.012),th=(.052,.205,.0),sh=(.080,.140,.0),ft=(.108,.072,-.005)),
    face=dict(part=15,ey=.468,w=.40,cut=.56,flat=(.36,.575,.13,140)),drop=[26,27,40,41,48,49,52,53,8],
    parts=[# 番号, 色, 材質（1布 2肌 3髪 5つや 6ガラス）, 骨
     ([0],hay_jacket,1,'top'),([65],BK,5,'top'),([14],BK,5,'chest'),([58,60],(.86,.63,.22),5,'chest'),
     ([7],NV,1,'leg'),([24,45,68],DN,1,'leg'),([2],WH,1,'haR'),([3],WH,1,'haL'),([6,69,70,75,76,78,79,81,82,84],RED,1,'hand'),([47,61,62,63,64,67,83,86],BK,5,'hand'),
     ([5,13],shoe,1,'foot'),([11],WH,1,'foot'),([50,51],DR,1,'foot'),([19,20,22,23],WH,1,'foot'),([35,36,37,38],BK,1,'foot'),
     ([1,10,12,16,17,18,31,32,34,43],HA,3,'head'),([9,21],(.09,.06,.05),1,'head'),([4],(.10,.10,.12),5,'head'),([80],(1.,.42,.06),5,'head'),([28,29,54,55,56,57],(.55,.55,.58),5,'head'),([25,30,33,39,42,44,46,59,66,71,72,73,74,77,85],(.86,.63,.22),5,'head')])}
def bones(P):
    J=P['J'];sb=P['sb'];nk=P['nk'];g=lambda k,s=1:(s*J[k][0]*sb,J[k][1]*sb,(J[k][2] if len(J[k])>2 else 0)*sb)
    B=[('hip',-1,g('hip')),('chest',0,g('chest')),('head',1,g('head'))]
    for s,q in((-1,'R'),(1,'L')): i=len(B);B+=[('ua'+q,1,g('ua',s)),('fa'+q,i,g('fa',s)),('ha'+q,i+1,g('ha',s))]
    for s,q in((-1,'R'),(1,'L')): i=len(B);B+=[('th'+q,0,g('th',s)),('sh'+q,i,g('sh',s)),('ft'+q,i+1,g('ft',s))]
    return B
def aocc(v,n,T,far=.45,N=40):# 光線で 測る すき間の 暗さ
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector as W
    b=BVHTree.FromPolygons(v.tolist(),T.tolist());i=np.arange(N)+.5;ph=np.arccos(1-i/N);th=np.pi*(1+5**.5)*i;D=np.stack([np.sin(ph)*np.cos(th),np.sin(ph)*np.sin(th),np.cos(ph)],1);D[:,2]=np.maximum(D[:,2],.12);D/=ln(D)[:,None];o=np.zeros(len(v))
    up=np.where(np.abs(n[:,1:2])<.9,V(0,1,0),V(1,0,0));a=np.cross(up,n);a/=ln(a)[:,None]+1e-9;c=np.cross(n,a)
    for k in range(len(v)):
        p=W(v[k]+n[k]*.004);s=0
        for d in D:
            h=b.ray_cast(p,W(a[k]*d[0]+c[k]*d[1]+n[k]*d[2]),far)[3];s+=1 if h is None else min(1,(h/far)**.6)
        o[k]=s/N
    return o
def go(src,nm):
    P=MEN[nm];v,n,t,l=read(src);v=v-V(P['c'],0,P['z']);tl=l[t[:,0]];B=bones(P);bi={b[0]:i for i,b in enumerate(B)};J=[V(*b[2]) for b in B];F=P['face']
    y0,y1,hw,it=F['flat'];k=(l==F['part'])&(v[:,1]>y0)&(v[:,1]<y1)&(np.abs(v[:,0])<hw)&(v[:,2]>.10);v=smooth(v,t,k,it);m=vn(v,t);n[k]=m[k]*np.sign((m[k]*n[k]).sum(1))[:,None]
    keep=[F['part']]+[x for p in P['parts'] for x in p[0]];bad=set(range(l.max()+1))-set(keep)-set(P['drop']);print('色の ない 部品',sorted(bad));n_all=np.isin(tl,keep).sum()
    def body(p): return p*P['sb']
    o0=V(0,P['nk'],0)
    def headp(p): return (p-o0)*P['sh']+o0*P['sb']
    ends={}
    for i,b in enumerate(B):
        c=[k for k,x in enumerate(B) if x[1]==i];e={'chest':V(0,P['nk']*P['sb'],0),'hip':J[0]+V(0,.04,0),'head':J[2]+V(0,.3,0)}.get(b[0]);ends[i]=e if e is not None else(J[c[0]] if c else J[i]+(J[i]-J[b[1]])*.4)
    def skin(p,kind):
        L=np.zeros((len(p),4),int);W=np.zeros((len(p),4));side=np.where(p[:,0]>0,1,0)
        if kind in bi: L[:,0]=bi[kind];W[:,0]=1;return L,W
        if kind in('hand','foot'): a,b={'hand':('haR','haL'),'foot':('ftR','ftL')}[kind];L[:,0]=np.where(side,bi[b],bi[a]);W[:,0]=1;return L,W
        for s,q in((0,'R'),(1,'L')):
            k=side==s;ids=[bi[x] for x in(['hip','chest','ua'+q,'fa'+q] if kind=='top' else ['hip','th'+q,'sh'+q])];sig=.055 if kind=='top' else .05;d=np.stack([seg(p[k],J[i],ends[i]) for i in ids],1)
            if kind=='top': d[:,0]+=.02;d[:,1]=np.maximum(0,d[:,1]-.10)# 胴は 太いので 引く
            else: d[:,0]=np.maximum(0,d[:,0]-.05)
            w=np.exp(-((d-d.min(1,keepdims=True))/sig)**1.3*2.2);w/=w.sum(1,keepdims=True);L[np.ix_(k,range(len(ids)))]=ids;W[np.ix_(k,range(len(ids)))]=w
        return L,W
    VV,NN,CC,UV_,SI,SW,HD,T0,T1=[],[],[],[],[],[],[],[],[];n0=0;R=P['tri']/n_all
    for ids,col,mt,bn in [([F['part']],SK,2,'head')]+P['parts']:
        for x in ids:
            tt=t[tl==x];u,ix=np.unique(tt,return_inverse=True);a,b,c=v[u],n[u],ix.reshape(-1,3);K=int(max(60,len(c)*R*(1.25 if x==F['part'] else 1)))
            a,b,c=less(a,b,c,K) if len(c)>90 else(a,b,c);fn=col(P) if callable(col) else col
            if x==F['part']:# 顔の 絵を はる所
                a,b,c,C_,_=paint(a,b,c,fn,lambda p,q:np.where((q[:,2]>.12)&(p[:,2]>.06)&(p[:,1]>P['nk']+.004),0,2))
            else: a,b,c,C_,_=paint(a,b,c,fn,mt)
            uv=np.stack([a[:,0]/F['w']+.5,(a[:,1]-F['ey'])/F['w']+(1-296/512)],1)
            if x==F['part']: uv[C_[:,3]>.1]=.004;C_[:,3]=0# 肌は 1つの 塗り方に そろえる（横顔の 影に 境目が 出ないように）
            p=headp(a) if bn=='head' else body(a);L,W=skin(p,bn);W=np.round(W*255);W[np.arange(len(W)),W.argmax(1)]+=255-W.sum(1)
            VV.append(p);NN.append(b);CC.append(C_);UV_.append(uv);SI.append(L);SW.append(W);HD.append(np.full(len(p),bn=='head'));T0.append(c+n0)
            if len(c)>170: vv,tt=fs.simplify(p.astype(np.float32),c.astype(np.int32),target_reduction=1-P['tri1']/P['tri'],agg=5);q=cKDTree(p).query(vv)[1][tt];q=q[(q[:,0]!=q[:,1])&(q[:,1]!=q[:,2])&(q[:,0]!=q[:,2])];T1.append(q+n0)
            elif np.ptp(p,0).max()>.03: T1.append(c+n0)
            n0+=len(p)
    v,n,c,uv,si,sw,hd=[np.concatenate(x) for x in(VV,NN,CC,UV_,SI,SW,HD)];T0=np.concatenate(T0);T1=np.concatenate(T1);a=aocc(v,n,T0);hid=(a<.035)&hd
    q=len(T0);T0=T0[~hid[T0].all(1)];T1=T1[~hid[T1].all(1)];print('かくれた面を のぞく',q,'→',len(T0),len(T1));u=np.unique(np.r_[T0.ravel(),T1.ravel()]);r=np.full(len(v),-1);r[u]=np.arange(len(u))
    m=dict(name='c',v=v[u],n=n[u],c=c[u],ao=np.clip(a[u]*1.12,.06,1),uv=uv[u],si=si[u],sw=sw[u],t=[r[T0],r[T1]]);z=write(OUT+nm+'.bin.gz',{'b':[[b[0],b[1],[float(x) for x in b[2]]] for b in B],'s':P.get('s',1.),'dy':[],'fit':P.get('fit',[0,0,0,0])},[m]);print(nm,'点',len(u),z//1000,'KB',v.min(0),v.max(0))
if __name__=='__main__':
    if sys.argv[1]=='seg':
        v,n,t,l=read(sys.argv[2])
        for k in range(l.max()+1): q=v[l==k];print(k,len(q),'場所',np.round((q.min(0)+q.max(0))/2,3),'大きさ',np.round(np.ptp(q,0),3))
    else: import bpy;go(sys.argv[2],sys.argv[3])
