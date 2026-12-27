# コースの 土台：道のまわりの 地形・道・縁石・柵。くわしい飾りは theme_番号.py
import json,os,sys,numpy as np,math
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from mk import *
W=os.environ.get('KW','/tmp/claude-0/s/237236506202/scratchpad/w')
class Course:
    def __init__(s,ci):
        s.ci=ci;s.d=json.load(open(f'{W}/c{ci}.json'));s.S=s.d['S'];s.N=len(s.S);s.mk=Mk();s.inst={};s.water=None;s.proxy=[];s.rng=np.random.default_rng(100+ci)
        g=lambda A,k:np.array([q[k] for q in A],float)
        s.a={k:g(s.S,k) for k in s.S[0]};a=s.a;s.nx=-a['tz'];s.nz=a['tx']
        yaw=np.unwrap(np.arctan2(a['tx'],a['tz']));y2=np.concatenate([yaw[-4:]-(yaw[-1]-yaw[0]+ (yaw[0]-yaw[-1])),yaw,yaw[:4]])
        s.curv=np.array([math.remainder(math.atan2(s.S[(i+3)%s.N]['tx'],s.S[(i+3)%s.N]['tz'])-math.atan2(s.S[i-3]['tx'],s.S[i-3]['tz']),2*math.pi) for i in range(s.N)])
        s.br=s.d['br'];s.bridge=np.zeros(s.N,bool);s.hard=None
        s.bnx=s.bnz=None
        if s.br: s.b={k:g(s.br['S'],k) for k in s.br['S'][0]};s.bnx=-s.b['tz'];s.bnz=s.b['tx']
        s.bbridge=np.zeros(len(s.br['S']) if s.br else 0,bool)
    # f(0〜1) → 番号
    def I(s,f): return int(f*s.N)%s.N
    def rng_(s,f0,f1): i=s.I(f0);n=(int(f1*s.N)-int(f0*s.N))%s.N;return [(i+k)%s.N for k in range(n+1)]
    # 道にそった座標（e=番号（小数）, 横, 高さ）→ 世界
    def at(s,e,lat=0,dy=0,B=False,absy=None):
        A,N=(s.b,len(s.b['x'])) if B else (s.a,s.N);nx,nz=(s.bnx,s.bnz) if B else (s.nx,s.nz)
        i=int(math.floor(e));f=e-i;i0,i1=(max(0,min(N-1,i)),max(0,min(N-1,i+1))) if B else (i%N,(i+1)%N)
        # Catmull-Rom で なめらかに
        im,i2=(max(0,i0-1),min(N-1,i1+1)) if B else ((i0-1)%N,(i1+1)%N)
        def cr(v): p0,p1,p2,p3=v[im],v[i0],v[i1],v[i2];return .5*(2*p1+(p2-p0)*f+(2*p0-5*p1+4*p2-p3)*f*f+(3*p1-p0-3*p2+p3)*f**3)
        X,Z,Y=cr(A['x']),cr(A['z']),A['y'][i0]*(1-f)+A['y'][i1]*f;a,b=nx[i0]*(1-f)+nx[i1]*f,nz[i0]*(1-f)+nz[i1]*f;l=math.hypot(a,b);a/=l;b/=l
        return np.array([X+a*lat,(Y if absy is None else absy)+dy,Z+b*lat]),a,b
    def yaw(s,i,B=False): A=s.b if B else s.a;return math.atan2(A['tx'][i],A['tz'][i])
    # ---- 地形の 高さ
    def prep(s,base,wl=-1e9,cell=2.0,pad=170,blend=16):
        a=s.a;P=[];Yv=[];Wv=[];K=[]
        for i in range(s.N):
            if s.bridge[i] or a['gap'][i]: continue
            for f in(0,.5):
                p,_,_=s.at(i+f);P.append((p[0],p[2]));Yv.append(p[1]);Wv.append(a['w'][i]+a['off'][i]);K.append(i)
        if s.br:
            for j in range(len(s.b['x'])):
                if s.b['gap'][j] or s.bbridge[j]: continue
                P.append((s.b['x'][j],s.b['z'][j]));Yv.append(s.b['y'][j]);Wv.append(s.b['w'][j]+s.b['off'][j]);K.append(-1-j)
        P=P or [(1e5,1e5)];Yv=Yv or [0];Wv=Wv or [1];K=K or [0]
        s.P=np.array(P);s.Yv=np.array(Yv);s.Wv=np.array(Wv);s.K=np.array(K);s.tree=cKDTree(s.P)
        x0,x1,z0,z1=a['x'].min()-pad,a['x'].max()+pad,a['z'].min()-pad,a['z'].max()+pad;s.cell=cell
        s.nxg=int((x1-x0)/cell)+1;s.nzg=int((z1-z0)/cell)+1;s.x0,s.z0=x0,z0;s.base=base;s.blend=blend;s.wl=wl
        gx,gz=np.meshgrid(x0+np.arange(s.nxg)*cell,z0+np.arange(s.nzg)*cell);s.gx,s.gz=gx,gz;s.H,s.Dm=s.height(gx,gz)
    def near(s,x,z,k=8):
        sh=np.shape(x);q=np.stack([np.ravel(x),np.ravel(z)],1);d,i=s.tree.query(q,k=min(k,len(s.P)));k=min(k,len(s.P));d=d.reshape(-1,k);i=i.reshape(-1,k);sd=d-s.Wv[i];return sd.reshape(sh+(k,)),s.Yv[i].reshape(sh+(k,)),i.reshape(sh+(k,))
    def height(s,x,z):
        sd,y,i=s.near(x,z,12);dm=sd.min(-1);w=1/(np.maximum(sd-sd.min(-1,keepdims=True),0)+.35)**3;yr=(w*y).sum(-1)/w.sum(-1)
        h0,bl=s.base(x,z,dm);t=sstep(.6,bl if bl is not None else s.blend,dm);h=yr*(1-t)+h0*t
        return h,dm
    def H_(s,x,z):
        fx=(np.asarray(x,float)-s.x0)/s.cell;fz=(np.asarray(z,float)-s.z0)/s.cell;i=np.clip(np.floor(fx).astype(int),0,s.nxg-2);j=np.clip(np.floor(fz).astype(int),0,s.nzg-2);u=np.clip(fx-i,0,1);v=np.clip(fz-j,0,1);H=s.H
        return (H[j,i]*(1-u)+H[j,i+1]*u)*(1-v)+(H[j+1,i]*(1-u)+H[j+1,i+1]*u)*v
    def D_(s,x,z): sd,_,_=s.near(np.asarray(x,float),np.asarray(z,float),12);return sd.min(-1)
    # 全部の道（橋・空中も）からの 距離：物を 置いてよいか
    def allroad(s):
        P=[(s.a['x'][i],s.a['z'][i]) for i in range(s.N)];R=[s.a['w'][i]+s.a['off'][i] for i in range(s.N)]
        if s.br: P+=list(zip(s.b['x'],s.b['z']));R+=list(s.b['w']+s.b['off'])
        s.T2=cKDTree(np.array(P));s.R2=np.array(R)
    def clear(s,x,z): d,i=s.T2.query(np.stack([np.ravel(x),np.ravel(z)],1),k=10);return (d-s.R2[i]).min(1).reshape(np.shape(x))
    # ---- 道・縁石： uv＝(横 m, たて m)
    def road(s,mk,sub=2):
        a=s.a;run=[];cur=[]
        for i in range(s.N+1):
            k=i%s.N
            if a['gap'][k]:
                if cur: run.append(cur);cur=[]
            else: cur.append(i)
        if cur: run.append(cur)
        ncol=[-1,-.72,-.4,0,.4,.72,1];sk=.75
        for r in run:
            E=[e+f/sub for e in r[:-1] for f in range(sub)]+[r[-1]];V=[];F=[];UV=[];M=[]
            for e in E:
                wd=np.interp(e%1,[0,1],[a['w'][int(e)%s.N],a['w'][(int(e)+1)%s.N]])
                p,_,_=s.at(e,-wd-sk,-.3);V.append(p)
                for c in ncol: p,_,_=s.at(e,c*(wd+.12),.0);V.append(p)
                p,_,_=s.at(e,wd+sk,-.3);V.append(p)
            nc=len(ncol)+2;nl=[None]+ncol+[None]
            for q in range(len(E)-1):
                k=int(E[q])%s.N;mt='ice' if a['ice'][k] else 'deck' if a['wood'][k] else s.roadmat(k)
                w0=a['w'][k]
                for c in range(nc-1):
                    F.append([q*nc+c,(q+1)*nc+c,(q+1)*nc+c+1,q*nc+c+1][::-1]);M.append(mt)
                    u=lambda cc,ee:((nl[cc]*(w0+.12)) if nl[cc] is not None else (w0+sk)*(-1 if cc==0 else 1),E[ee]*2.0);UV.append([u(c,q),u(c,q+1),u(c+1,q+1),u(c+1,q)][::-1])
            for m in set(M):
                ii=[z for z in range(len(F)) if M[z]==m];mk.raw(V,[F[z] for z in ii],m,uv=[UV[z] for z in ii])
    def roadmat(s,k): return 'road'
    def branch(s,mk):
        if not s.br: return
        b=s.b;n=len(b['x']);kind=s.br['kind'];mt='dirt' if kind=='dirt' else s.brmat;cols=[-1,-.5,0,.5,1]
        for j in range(n-1):
            if b['gap'][j] or (b['inMain'][j] and b['inMain'][j+1]): continue
            V=[];UV=[];F=[]
            for q in range(3):
                for c in cols: p,_,_=s.at(j+q/2,c*(b['w'][j]+.1),.05 if b['fw'][j] else .015,B=True);V.append(p)
            for q in range(2):
                for c in range(4):
                    F.append([q*5+c,(q+1)*5+c,(q+1)*5+c+1,q*5+c+1][::-1]);u=lambda cc,qq:(cols[cc]*b['w'][j],(j+qq/2)*2.0);UV.append([u(c,q),u(c,q+1),u(c+1,q+1),u(c+1,q)][::-1])
            mk.raw(V,F,mt,uv=UV)
    def curbs(s,mk,th=.1,mat='curb'):
        a=s.a
        for sd in(-1,1):
            i=0
            on=[abs(s.curv[k])>th and not a['gap'][k] and not a['wood'][k] and not a['water'][k] and not (a['nw'][k]==sd) for k in range(s.N)]
            for r in s.runs(on):
                L=[];m=len(r)*2
                for q in range(m-1):
                    e=r[0]+q/2;p,nx,nz=s.at(e,sd*(a['w'][int(e)%s.N]-.25));f=min(1,q/4,(m-2-q)/4);L.append((p[0],p[1]-.05*(1-f),p[2],nx*sd,nz*sd))
                if len(L)<3: continue
                prof=[(0,0),(.12,.05),(.5,.085),(1.0,.085),(1.4,.05),(1.62,-.12)];V=[];F=[];UV=[]
                for q,l in enumerate(L):
                    for o,h in prof: V.append((l[0]+l[3]*o,l[1]+h,l[2]+l[4]*o))
                c=len(prof)
                for q in range(len(L)-1):
                    for z in range(c-1):
                        f=[q*c+z,(q+1)*c+z,(q+1)*c+z+1,q*c+z+1];uv=[(prof[z][0],q),(prof[z][0],q+1),(prof[z+1][0],q+1),(prof[z+1][0],q)]
                        if sd>0: f=f[::-1];uv=uv[::-1]
                        F.append(f);UV.append(uv)
                mk.raw(V,F,mat,uv=UV)
    def runs(s,on):
        N=len(on)
        if all(on): return [list(range(N+1))]
        st=next(i for i in range(N) if not on[i]);out=[];cur=[]
        for q in range(1,N+1):
            k=(st+q)%N
            if on[k]: cur.append(st+q)
            elif cur: out.append(cur);cur=[]
        if cur: out.append(cur)
        return out
    # 道の わきの線： 横の位置 fn(k,sd)
    def side(s,r,sd,lat,B=False,step=1.0,dy=0):
        A=s.b if B else s.a;N=len(A['x']);L=[];e=r[0]
        while e<=r[-1]+1e-6:
            k=int(e)%N if not B else min(N-1,int(e));p,nx,nz=s.at(e,sd*(A['w'][k]+A['off'][k]+lat),dy,B=B);L.append((p[0],p[1],p[2],nx*sd,nz*sd));e+=step
        return L
    def add(s,t,x,y,z,ry=0,sc=1,tint=1): s.inst.setdefault(t,[]).append((x,y,z,ry,sc,tint))
