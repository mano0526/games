# ヒノの 体。ユーザーが Tripo で 作った 形（src/racer.glb。色も 骨も ない 1つの 形）を 部品に 分けて 色・骨の重み・顔の面を つける。
# 部品の番号は「つながっている 点の かたまり」の番号（元の形が 同じなら いつも 同じ）。形を 差しかえたら 番号を 見直す。
import json,struct,os,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from geo import *
K=1.09;Z0=.05# 大きさと 前後の ずらし（体の まん中を 0に）
def load(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def ac(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']]);k={'SCALAR':1,'VEC3':3}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or k*t.itemsize
        return np.stack([np.ndarray((a['count'],),t,B,o+q*t.itemsize,(st,)) for q in range(k)],-1)
    q=j['meshes'][0]['primitives'][0];V=ac(q['attributes']['POSITION']).astype(float);V[:,0]-=.015625;F=ac(q['indices']).reshape(-1,3).astype(int)
    k,ix=np.unique(np.round(V,5),axis=0,return_inverse=True);F=ix.ravel()[F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    e=np.r_[F[:,[0,1]],F[:,[1,2]]];_,l=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(k),)*2),directed=False);return k,F,l
def cut(V,F):u,i=np.unique(F,return_inverse=True);return V[u],i.reshape(-1,3),u
def subdiv(V,F):
    e=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1);u,i=np.unique(e,axis=0,return_inverse=True);i=i.ravel().reshape(3,-1).T+len(V);a,b,c=F.T;x,y,z=i.T
    return np.r_[V,(V[u[:,0]]+V[u[:,1]])/2],np.r_[np.c_[a,x,z],np.c_[x,b,y],np.c_[z,y,c],np.c_[x,y,z]]
def slc(V,F,g):# 点ごとの 値 g が 0 の線で 三角形を 切る（色の 境目を まっすぐに）
    g=np.where(np.abs(g)<1e-7,1e-7,g);s=g[F]>0;k=s.sum(1);o=[F[(k==0)|(k==3)]];N=[V];m=len(V);T=F[(k==1)|(k==2)];S=s[(k==1)|(k==2)]
    if len(T)==0:return V,F
    lone=np.where(S.sum(1)==1,S.argmax(1),(~S).argmax(1));i=np.arange(len(T));a,b,c=T[i,lone],T[i,(lone+1)%3],T[i,(lone+2)%3]
    def x(p,q):t=(g[p]/(g[p]-g[q]))[:,None];return V[p]*(1-t)+V[q]*t
    e=np.sort(np.r_[np.c_[a,b],np.c_[a,c]],1);u,ix=np.unique(e,axis=0,return_inverse=True);ix=ix.ravel()+m;ab,ac=ix[:len(T)],ix[len(T):]
    return np.r_[V,x(u[:,0],u[:,1])],np.r_[o[0],np.c_[a,ab,ac],np.c_[ab,b,c],np.c_[ab,c,ac]]
def dec(V,F,q):# 色を 分ける 前に 減らす（後だと 境目に すき間が あく）
    if q>=1 or len(F)*q<40:return V,F
    import fast_simplification as fs
    v,f=fs.simplify(V.astype(np.float32),F.astype(np.int32),target_reduction=1-q,agg=4);return v.astype(float),f.astype(int)
def smooth(V,F,n,w=1.):# 縮まない ならし（w＝点ごとの 効き）
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];e=np.r_[e,e[:,::-1]];A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(len(V),)*2).tocsr();A.data[:]=1;d=np.asarray(A.sum(1));w=np.broadcast_to(np.asarray(w,float).reshape(-1,1),(len(V),1))
    for _ in range(n):
        for k in(.5,-.52):V=V+w*k*(A@V/d-V)
    return V
# 骨の 場所（元の形の 長さで）。番号は chars.py の B と 同じ
_=lambda x,y,z=.05:(x,y,z)
BP_=[(0,0,.05),_(0,.195),_(0,.235),_(0,.350),_(.118,.330),_(.180,.283),_(.236,.226,.055),_(-.118,.330),_(-.180,.283),_(-.236,.226,.055),_(.062,.180),_(.094,.130),_(.122,.080),_(-.062,.180),_(-.094,.130),_(-.122,.080),(.05,.66,.02),(.10,.75,0),(-.05,.66,.02),(-.10,.75,0),_(0,.2),_(0,.2)]
tr=lambda v:(np.asarray(v,float)-[0,0,Z0])*K
BP=[tuple(np.round(tr(p),4)*[1,1,1]) for p in BP_];BP=[tuple(float(x) for x in p) for p in BP]
HEAD=tr((0,.56,.06))
C=dict(skin='#ffd9bd',hair='#3a2a3c',hot='#ff5630',jk='#dc322d',nv='#262d4a',cr='#fff2d8',gold='#ffc52e',lens='#58c8f2',hi='#e9fbff',sole='#fff7e8',gun='#6a7392')
def build(c,q=1.,path=None):
    V0,F0,L=load(path or os.path.join(os.path.dirname(os.path.abspath(__file__)),'src/racer.glb'));fl=L[F0[:,0]]
    def part(*k,q=q):return dec(*cut(V0,F0[np.isin(fl,k)])[:2],q)
    def P(V,F):n=vnorm(V,F);return dict(v=tr(V),f=F,n=n,t=V[:,1])
    def add(V,F,col,bone,cls=None,**k):# cls＝面ごとの 色の番号（col が 一覧の時）
        p=P(V,F)
        if cls is None:c.add(p,col,bone(V) if callable(bone) else bone,**k);return
        for i,q in enumerate(col):
            m=cls==i
            if not m.any():continue
            v,f,u=cut(V,F[m]);c.add(dict(v=p['v'][u],f=f,n=p['n'][u],t=p['t'][u]),q,bone(v) if callable(bone) else bone,**k)
    W=lambda *a:[(b,(lambda v,t,w=w:w)) for b,w in a]
    def jw(v):# 上着：胴 → 肩 → ひじ
        x,y=np.abs(v[:,0]),v[:,1];a=np.where(y>.285,sm(.082,.122,x),np.where(y>.27,sm(.105,.122,x),(x>.1185)*1.));d=np.array([.733,-.680]);s=(x-.118)*d[0]+(y-.330)*d[1];e=sm(.05,.115,s);L_=v[:,0]>0;h=sm(.205,.255,y)
        return [('hips',lambda _,t:(1-a)*(1-h)),('chest',lambda _,t:(1-a)*h),('uaL',lambda _,t:a*(1-e)*np.where(L_,1,0)),('laL',lambda _,t:a*e*np.where(L_,1,0))] if L_.mean()>.5 else [('hips',lambda _,t:(1-a)*(1-h)),('chest',lambda _,t:(1-a)*h),('uaR',lambda _,t:a*(1-e)*np.where(L_,0,1)),('laR',lambda _,t:a*e*np.where(L_,0,1))]
    def lw(v):# ズボン
        x,y=np.abs(v[:,0]),v[:,1];a=(1-sm(.150,.200,y))*sm(.0,.055,x);e=1-sm(.095,.150,y);s='L' if v[:,0].mean()>0 else 'R';return [('hips',lambda _,t:1-a),('th'+s,lambda _,t:a*(1-e)),('sh'+s,lambda _,t:a*e)]
    def side(V,F):x=V[F][:,:,0].mean(1);return [F[x>0],F[x<=0]]
    def split(V,F,col,bone,cls=None,**k):# 左右で 骨が ちがうので 分けて 足す（境目の 向きは そろえてある）
        n=vnorm(V,F);x=V[F][:,:,0].mean(1)
        for m in(x>0,x<=0):
            for i,q in enumerate(col if cls is not None else [col]):
                g=m if cls is None else m&(cls==i)
                if not g.any():continue
                v,f,u=cut(V,F[g]);c.add(dict(v=tr(v),f=f,n=n[u],t=v[:,1]),q,bone(v),**k)
    # --- 顔と 首：彫ってある 目・まゆは 使わず（表情が 動かせない）、なめらかに して 表情の 絵を 貼る
    V,F=part(9,q=1)
    for _ in range(2 if q>.5 else 1):V,F=subdiv(V,F)
    fr=sm(.03,.11,V[:,2])*(1-sm(.17,.21,np.abs(V[:,0])));V=smooth(V,F,6);V=smooth(V,F,60,fr);p=P(V,F);hq=nz(p['v']-HEAD);p['n']=nz(p['n']*.5+hq*.5*(V[:,1]>.38)[:,None]+p['n']*1e-3)
    # 後ろ頭は 髪の色（帯の 上から 肌が 見えないように）
    skin=(p['v'],p['f']);nm=p['n'];g=np.minimum(.075-V[:,2],V[:,1]-.415);g=np.maximum(g,V[:,1]-.60);ear=lambda v:np.maximum(.176-np.abs(v[:,0]),v[:,1]-.565);g=np.minimum(g,ear(V));k0=len(V);V2,F2=slc(V,F,g);e=cKDTree(V).query(V2)[1];n2=nm[e];m=V2[F2].mean(1);h=np.minimum(np.maximum(np.minimum(.075-m[:,2],m[:,1]-.415),m[:,1]-.60),ear(m))>0
    for w,cl,mt in((~h,C['skin'],0),(h,C['hair'],2)):
        v,f,u=cut(V2,F2[w]);c.add(dict(v=tr(v),f=f,n=n2[u],t=v[:,1]),cl,'head',mat=mt)
    # --- 髪：根もとは 黒、先は 火の色。先ほど ゆれる
    def hair(k,ctr=np.array([0,.58,.02]),grad=1):
        V,F=part(*k,q=1 if q>.5 else q)
        r=np.linalg.norm((V-ctr)*[1,1,1.],axis=1);g=sm(.27,.40,r)[:,None]*grad;col=hexc(C['hair'])*(1-g)+hexc(C['hot'])*g;h=.42*sm(.22,.42,r)*grad;s=sm(-.06,.06,V[:,0]);c.add(P(V,F),col,[('head',lambda v,t:1-h),('a1',lambda v,t:h*s),('b1',lambda v,t:h*(1-s))],mat=2)
    hair([0]);hair([44,20,13,67,14,30,41,49,62],grad=0)
    # --- ゴーグル
    V,F=part(25);add(V,F,C['gold'],'head',mat=3,spec=.7)
    V,F=part(29,q=1)
    for t in(-.095,-.045,-.030,-.014):V,F=slc(V,F,V[:,0]+(V[:,1]-.66)*.75-t)
    m=V[F].mean(1);d=m[:,0]+(m[:,1]-.66)*.75;add(V,F,[C['lens'],C['hi']],'head',cls=(((d>-.095)&(d<-.045))|((d>-.030)&(d<-.014))).astype(int),line=0,bias=.35)
    V,F=part(11,12);add(V,F,C['nv'],'head');V,F=part(17,18,21,71,73,74,48);add(V,F,C['gun'],'head',mat=3,spec=.8,line=.6)
    V,F=part(27,31,35,36,38,42,45,50,56,64,65,69,70,72);add(V,F,C['nv'],'head',line=0)
    # --- 上着
    V,F=part(10)
    for fn in(lambda v:v[:,1]-.2215,lambda v:v[:,1]-.346,lambda v:v[:,0]-.0195,lambda v:v[:,0]+.0135,lambda v:(np.abs(v[:,0])-.118)*.733-(v[:,1]-.330)*.680-.116,lambda v:(np.abs(v[:,0])-.118)*.733-(v[:,1]-.330)*.680-.030):V,F=slc(V,F,fn(V))
    m=V[F].mean(1);x,y,z=np.abs(m[:,0]),m[:,1],m[:,2];s=(x-.118)*.733+(y-.330)*-.680;arm=(x>.1185)|((y>.285)&(x>.10))
    k=np.zeros(len(F),int);k[(~arm)&(y<.2215)]=1;k[(~arm)&(y>.346)]=1;k[arm&(s>.116)]=1;k[(~arm)&(z>.05)&(np.abs(m[:,0]-.003)<.0165)&(y<.346)&(y>.2215)]=2;k[arm&(s<.030)&(y>.268)]=1
    split(V,F,[C['jk'],C['nv'],C['cr']],jw,cls=k)
    V,F=part(43);add(V,F,C['gold'],'chest',mat=3,spec=.7,line=.7);
    # --- ズボン・ひざの当て
    V,F=part(28);V,F=slc(V,F,V[:,1]-.0885);m=V[F].mean(1);split(V,F,[C['cr'],C['nv']],lw,cls=(m[:,1]<.0885).astype(int));V,F=part(32,57,58);split(V,F,C['jk'],lw,line=.3)
    V,F=part(26,59);split(V,F,C['jk'],lambda v:'shL' if v[:,0].mean()>0 else 'shR')
    ft=lambda v:'ftL' if v[:,0].mean()>0 else 'ftR'
    V,F=part(16,52);V,F=slc(V,F,V[:,1]-.0225);m=V[F].mean(1);split(V,F,[C['nv'],C['sole']],ft,cls=((m[:,0]>0)&(m[:,1]<.0225)).astype(int),spec=.2);V,F=part(15);split(V,F,C['sole'],ft)
    V,F=part(22,23,24,40,55,60,63,68);split(V,F,C['gold'],ft,line=.6)
    # --- 手ぶくろ
    ha=lambda v:'haL' if v[:,0].mean()>0 else 'haR'
    V,F=part(1,75);split(V,F,C['gold'],ha);V,F=part(2,3,4,5,6,7,8,77,78,79,80,81,82,83,84,85,86);split(V,F,C['nv'],ha,line=.6)
    c.face=face(*skin);return c
FS=.76# 顔の絵の 大きさ（ほかの人の 面を 1として）
def face(V,F):# 顔の 中から 外へ 光線を のばし、当たった所に 絵の 面を 置く
    O=tr((0,.47,.075));n,m=34,44;az=np.radians(np.linspace(-72,72,m));el=np.radians(np.linspace(-50,42,n));d=np.stack([np.cos(el)[:,None]*np.sin(az),np.sin(el)[:,None]*np.ones(m),np.cos(el)[:,None]*np.cos(az)],-1).reshape(-1,3)
    a,b,c=(V[F[:,i]]-O for i in range(3));N=np.cross(b-a,c-a);t=np.full(len(d),0.)
    for i,q in enumerate(d):
        dn=N@q;ok=dn>1e-12;tt=np.where(ok,(N*a).sum(1)/np.where(ok,dn,1),0);p=q*tt[:,None];g=ok&(tt>0)
        for u,v in((a,b),(b,c),(c,a)):g&=(np.cross(v-u,p-u)*N).sum(1)>=-1e-10
        t[i]=tt[g].max() if g.any() else .2
    p=d*(t+.004)[:,None]+O;w=.54*FS;e=tr((0,.487,0))[1];uv=np.stack([p[:,0]/w+.5,(p[:,1]-e)/w+(512-312)/512],-1);f=grid(p.reshape(n,m,3),False,True);g=nz(vnorm(p,f)*.45+d*.55);return dict(p=(p,'f'),n=(g*32767,'h'),u=(uv,'f'),f=(f.ravel(),'H'))
