"""観客をつくる：MakeHuman の体・服・髪（CC0）＋ CMU の動きの記録。 python3 people.py ara3dのassets BVHのdata 出力.npz
   → 人ごと・コマごとの 点（Blender の座標）と 面・UV・絵の名前"""
import sys,os,gzip,struct,json
A,MC,DST=sys.argv[1:4];sys.argv=sys.argv[:1];sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from human import *
import mocap
FR=12
def pack(f):
    b=gzip.decompress(open(f'{A}/{f}','rb').read());n=struct.unpack('<I',b[4:8])[0];h=json.loads(b[8:8+n]);o=8+n;T=dict(Uint32Array='<u4',Float32Array='<f4',Uint8Array='u1',Uint16Array='<u2',Int32Array='<i4')
    o+=-o%4;return h['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],o+a['offset']) for a in h['arrays']}
def polys(sz,fv,fu):
    t=[];u=[];o=0
    for s in sz.tolist():
        for k in range(1,s-1):t.append((fv[o],fv[o+k],fv[o+k+1]));u.append((fu[o],fu[o+k],fu[o+k+1]))
        o+=s
    return np.array(t),np.array(u)
def fit(f,V):
    m,a=pack(f);s=np.array([abs(V[int(p),k]-V[int(q),k])/d for k,(p,q,d) in enumerate(m['scale'])]);r=a['refs'].reshape(-1,3);w=a['weights'].reshape(-1,3)
    P=(V[r]*w[...,None]).sum(1)+a['offsets'].reshape(-1,3)*s;Wp=(W[r]*w[...,None]).sum(1);Wp=np.clip(Wp,0,None);Wp/=Wp.sum(1,keepdims=True)+1e-9
    t,u=polys(a['faceSizes'],a['faceVerts'],a['faceUVs']);return P,Wp,t,u,a['uvs'].reshape(-1,2),set(a['deleteVerts'].tolist()),m.get('material',dict(diffuse='EYE'))
CH={}
for i,b in enumerate(BN):CH.setdefault(b[1],[]).append(b[0])
def al(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b;K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c+1e-9)
def posed(J,P,R,fr,yaw,x0):
    """記録の回転を この体の骨へ。腕・脚は 休みの向きの違いを 直してから"""
    n=len(BN);G=np.zeros((n,3,3));T=np.zeros((n,3));Y=rot('Y',yaw);nx={'Arm':'ForeArm','ForeArm':'Hand','UpLeg':'Leg','Leg':'Foot'}
    for i,(b,p,_) in enumerate(BN):
        q=b
        while q not in R:q=BN[IDX[q]][1]
        g=R[q][fr]@R[q][0].T
        for S in('Left','Right'):
            for a,c in nx.items():
                if b==S+a:g=g@al(J[IDX[S+c]]-J[i],P[S+c][0]-P[S+a][0])
            if b.startswith(S+'Hand'):g=g@al(J[IDX[S+'Hand']]-J[IDX[S+'ForeArm']],P[S+'Hand'][0]-P[S+'ForeArm'][0])
        G[i]=Y@g
        T[i]=J[i] if p is None else T[IDX[p]]+G[IDX[p]]@(J[i]-J[IDX[p]])
    leg=lambda Q:np.linalg.norm(Q[1]-Q[0])+np.linalg.norm(Q[2]-Q[1])
    return G,T
def rot(a,d):return mocap.rot(a,np.array([np.radians(d)]))[0]
M=lambda sex,age,race,mu,wt:[(U+f'universal-{sex}-{age}-{mu}muscle-{wt}weight',1),(U+f'{race}-{sex}-{age}',1)]
# 名前 性 年 人種 筋肉 体重 服 髪 くつ 身長 (x,奥行き,向き°) ふつうの記録(始コマ,間) もりあがる記録(始,間) 服の色 すわる高さ 帽子
PP=[
 ('male','young','asian','average','average','male_casualsuit04','short02','shoes01',1.74,(-4.62,3.35,20),('019/19_08',400,40),('013/13_30','up',8),(1.7, 1.55, 1.0, 0.12),0,''),
 ('male','old','caucasian','average','max','male_worksuit01','short04','shoes03',1.72,(-2.92,3.45,18),('040/40_10',300,60),('018/18_10','hi',10),(.7,.7,.8),0,''),
 ('female','young','asian','average','average','female_casualsuit01','ponytail01','shoes02',1.62,(-2.22,3.30,-6),('018/18_08',500,40),('013/13_29','up',8),(2.3, 0.95, 0.8, 0.1),0,''),
 ('male','young','african','max','average','male_casualsuit02','afro01','shoes04',1.84,(-1.02,3.55,8),('111/111_28',200,50),('013/13_26','up',10),(1.5,1.5,1.55,.10),0,''),
 ('male','young','caucasian','average','average','male_casualsuit05','short01','shoes01',1.76,(.98,3.45,-10),('040/40_11',300,60),('019/19_10','hi',10),(.75,.75,.75),0,'fedora01'),
 ('female','young','african','average','average','female_casualsuit02','bob01','shoes05',1.65,(1.62,3.25,-22),('019/19_08',900,40),('014/14_25','up',10),(2.6, 1.9, 0.7, 0.1),0,''),
 ('male','old','asian','average','average','male_casualsuit06','short04','shoes03',1.68,(4.25,3.72,0),('018/18_08',900,40),('018/18_10','hi',10),(.8,.8,.8),0,''),
 ('male','young','caucasian','average','max','male_casualsuit03','short03','shoes04',1.78,(3.45,2.52,176),('013/13_01','sit',16),('013/13_01','sit',16),(.8,.75,.7),.66,''),
 ('female','young','caucasian','average','average','female_sportsuit01','long01','shoes02',1.66,(4.95,2.52,190),('014/14_30','sit',16),('014/14_30','sit',16),(1.0, 1.9, 1.7, 0.12),.66,''),
 ('male','young','asian','max','average','male_casualsuit01','short01','shoes01',1.80,(6.98,3.30,-30),('111/111_28',500,50),('014/14_24','up',10),(.8,.8,.8),0,''),
]
if __name__=='__main__':
    out=[];C={}
    for i,(sex,age,race,mu,wt,of,hr,sh,ht,(x,d,yaw),ia,ca,col,seat,hat) in enumerate(PP):
        V=morph(M(sex,age,race,mu,wt));f=finish(V);b,bu=tris(['body']);s=ht/f(V)[np.unique(b)][:,1].max();J=f(joints(V))*s
        parts=[];dl=set()
        for k,mat in [('outfit_'+of,0),('hair_'+hr,1),('shoes_'+sh,0)]+([('hat_'+hat,0)] if hat else []):
            P,w,t,u,uv,de,m=fit(f'proxies/{k}.pack',V);parts.append([f(P)*s,w,t,uv[u],m,k,1]);dl|=de
        keep=np.ones(len(V),bool);keep[list(dl)]=False;ok=keep[b].any(1);skin=f'skin_{"middleage" if 0 else age}_{race}_{sex}_bare.jpg'
        parts.insert(0,[f(V)*s,W,b[ok],UV[bu[ok]],dict(diffuse=skin,alpha='opaque'),'skin',1])
        P_,w,t,u,uv,de,m=fit('proxies/eyes_low-poly.pack',V);parts.append([f(P_)*s,w,t,uv[u],dict(m,alpha='opaque'),'eyes',1])
        fr=[]
        for src,a,st in(ia,ca):
            P,R=C.get(src) or C.setdefault(src,mocap.load(f'{MC}/{src}.bvh'));n=len(P['Hips']);hy=P['Hips'][:,1]
            if a in('up','hi'):h=np.minimum(P['LeftHand'][:,1],P['RightHand'][:,1]) if a=='up' else np.maximum(P['LeftHand'][:,1],P['RightHand'][:,1]);h=h-hy;h[:200]=-99;h[n-FR*st:]=-99;a=max(2,int(h.argmax())-FR*st//2)
            elif a=='sit':h=hy.copy();h[:5]=999;a=int(np.argsort(h)[len(h)//6]);a=min(a,n-FR*st-1)
            a=min(a,n-FR*st-1);ix=[a+k*st for k in range(FR)];hp=(R['Hips'][a]@R['Hips'][0].T)@np.array([0,0,1.]);y0=np.degrees(np.arctan2(hp[0],hp[2]));print(i,src,n,a,round(y0));LG=np.linalg.norm(P['LeftLeg'][0]-P['LeftUpLeg'][0])+np.linalg.norm(P['LeftFoot'][0]-P['LeftLeg'][0]);lg=np.linalg.norm(J[IDX['LeftLeg']]-J[IDX['LeftUpLeg']])+np.linalg.norm(J[IDX['LeftFoot']]-J[IDX['LeftLeg']])
            for q in ix:
                G,T=posed(J,P,R,q,yaw-y0,None);h=(P['Hips'][q]-P['Hips'][a])/LG*lg;h=rot('Y',yaw-y0)@h;fr.append((G,T,h))
        # 点を動かす
        vs=[]
        for G,T,h in fr:
            q=[]
            for P,w,*_ in parts:q.append(np.einsum('nb,nbi->ni',w,np.einsum('bij,nbj->nbi',G,P[:,None]-J[None])+T[None]))
            a=np.concatenate(q)
            if seat:a+=np.array([x-T[0][0],seat+.10-T[0][1],-d-T[0][2]])
            else:a+=np.array([x+h[0]*.35-T[0][0],0-a[:,1].min(),-d+h[2]*.35-T[0][2]])
            vs.append(np.stack([a[:,0],-a[:,2],a[:,1]],1).astype('f4'))
        o=0;fs=[]
        for P,w,t,uv,m,k,_ in parts:fs.append((t+o,uv.astype('f4'),k,m.get('diffuse') or '',m.get('normal') or '',m.get('alpha','opaque')));o+=len(P)
        out.append(dict(v=np.array(vs),f=fs,x=x,d=d,h=ht,col=col,seat=seat))
    np.save(DST,np.array(out,dtype=object),allow_pickle=True)
