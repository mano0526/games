# 盤面づくりの 共通部品（雪山・火山島・港・宇宙）。from base import * → setup('snow') → land(HF) → …
from kit import *
import kit
def setup(b,seed=5):
    global J,N,ND,SEG,LP,R,BID;reset();random.seed(seed);R=np.random.RandomState(seed);BID=b;J=json.load(open(f'{S}/w/n/{b}.json'));N=J['nodes'];ND=np.array([[n[0],n[1]] for n in N],float)
    SEG=[(N[i][:2],N[k][:2]) for i in range(len(N)) for k in N[i][3]];LP=np.array([n[:2] for n in N[:J['N']]],float);return J,N,ND,SEG,LP,R
def inside(x,y):
    c=LP.mean(0);ang=np.arctan2(y-c[1],x-c[0]);a=np.arctan2(LP[:,1]-c[1],LP[:,0]-c[0]);r=np.hypot(LP[:,0]-c[0],LP[:,1]-c[1]);o=np.argsort(a);a=a[o];r=r[o];rr=np.interp(ang,np.r_[a-2*np.pi,a,a+2*np.pi],np.r_[r,r,r]);return rr-np.hypot(x-c[0],y-c[1])
def dpath(x,y):return segdist(x,y,SEG)[0]
def land(HF,zmin=1.9,it=3,wd=(92,36),skip=(),fix=None):   # skip＝地面を もり上げない マス（橋・さんばし）
    global L,nz;L=Land(HF);nz=[float(max(zmin,L.at(*n[:2]))) for n in N]
    for i in(skip if fix is not None else ()):nz[i]=fix
    for _ in range(it):nz=[(nz[i]*2+sum(nz[k] for k in N[i][3])/max(1,len(N[i][3])))/3 for i in range(len(N))]
    d,v=segdist(L.X,L.Y,[(N[i][:2],N[k][:2],nz[i],nz[k]) for i in range(len(N)) for k in N[i][3] if i not in skip and k not in skip]);w=smooth(wd[0],wd[1],d);L.Z=L.Z*(1-w)+v*w;print('地形',flush=True);return L,nz
G=lambda x,y,A=None:float(L.at(np.array([float(x)]),np.array([float(y)]),A)[0])
def clear(x,y,h,hw=45):   # 高さ h の 物が マスを かくさないか
    dx=np.abs(ND[:,0]-x);dy=y-ND[:,1];return not np.any((dx<hw+30)&(dy>-34)&(dy<h*U*.84+34))
KEEP=[]   # 物を 置いた所 (x,y,半径)
def free(x,y,r=0):return all((x-a)**2+(y-b)**2>(c+r)**2 for a,b,c in KEEP)
def P3(xy,dz=0.):xy=np.asarray(xy);return np.stack([xy[:,0]/U,-xy[:,1]/U,L.at(xy[:,0],xy[:,1])+dz],1)
def discs(rimm,top=.80):   # マスの 台石（上は 白＝ゲームで 色を のせる）
    white=mat('discw',lambda t:{'Base Color':(top,)*3,'Roughness':.55})
    for i,n_ in enumerate(N):
        z=max(nz[i],G(n_[0],n_[1]))-.02;me=lathe([(1.36,-.6),(1.36,.12),(1.30,.19),(1.18,.20),(1.15,.17),(1.13,.17)],44,us=.4,vs=.4);obj('rim',me,'T',rimm,P(n_[0],n_[1],z));me=lathe([(1.13,.165),(.0001,.165)],44);obj('disc',me,'T',white,P(n_[0],n_[1],z))
def edges(ms,sc=(.19,.32),gap=(9,15),off=33,skip=lambda x,y:False,dz=-.08,seg=None):   # 道の ふち石
    pts=[];rot=[];s_=[]
    for a,b in(SEG if seg is None else seg):
        a,b=np.array(a,float),np.array(b,float);d=b-a;l=np.linalg.norm(d);d/=l;nn=np.array([-d[1],d[0]])
        for sd in(-1,1):
            u=0
            while u<l:
                q=a+d*u+nn*sd*(off+R.normal(0,1.2));u+=R.uniform(*gap)
                if dpath(np.array([q[0]]),np.array([q[1]]))[0]<off-3.5 or skip(*q):continue
                pts.append((q[0]/U,-q[1]/U,G(*q)+dz));rot.append((R.normal(0,.2),R.normal(0,.2),R.uniform(0,6.3)));s_.append(R.uniform(*sc))
    scatter('edge',pts,rot,s_,R.randint(0,len(ms),len(pts)),ms,'T')
def spread(nm,p,ms,sc,seed,c='P',dz=-.1,k=None,tilt=.04):   # 前後の 層へ 1つおきに 分けて 置く
    r=np.random.RandomState(seed)
    if len(p)==0:return
    k=r.randint(0,len(ms),len(p)) if k is None else np.asarray(k);g=np.arange(len(p))%2
    for q_ in(0,1):
        q=g==q_
        if q.sum():scatter(nm+str(q_),P3(p[q],dz),np.stack([r.normal(0,tilt,q.sum()),r.normal(0,tilt,q.sum()),r.uniform(0,6.3,q.sum())],1),r.uniform(*sc,q.sum()),k[q],ms,f'P{q_}' if c=='P' else c)
def planks(ids,z,m,w=3.0,c='T',step=.56,posts=True,rail=None):   # 木の 橋：点の ならびに そって 板を ならべる
    P_=np.array(ids,float);cum=np.r_[0,np.cumsum(np.hypot(*(np.diff(P_,axis=0).T)))];n=int(cum[-1]/U/step)
    for k in range(n+1):
        u=k*step*U;x=np.interp(u,cum,P_[:,0]);y=np.interp(u,cum,P_[:,1]);x2=np.interp(u+8,cum,P_[:,0]);y2=np.interp(u+8,cum,P_[:,1]);x1=np.interp(u-8,cum,P_[:,0]);y1=np.interp(u-8,cum,P_[:,1]);a=math.atan2(-(y2-y1),x2-x1);zz=z(u/cum[-1]) if callable(z) else z
        bev(obj('pk',boxm(step*.92,w*R.uniform(.96,1.04),.16,-.16,1.,.7),c,m,P(x,y,zz),(R.normal(0,.012),R.normal(0,.012),a+R.normal(0,.015))),.025)
        if posts and k%6==3:
            for s_ in(-1,1):obj('pp',lathe([(.17,-5),(.17,.42),(.13,.50),(.001,.52)],10),c,m,(x/U-math.sin(a)*w*.5*s_,-y/U+math.cos(a)*w*.5*s_,zz))
def heights():return [round((max(nz[i],G(*N[i][:2]))-.02+.165)*U,1) for i in range(len(N))]
def finish(**k):
    for m in bpy.data.materials:   # 葉の おくが 真っ黒に ならないように 芯を うっすら 光らせる
        if m.name.startswith('core') and m.use_nodes:
            for b in m.node_tree.nodes:
                if b.type=='BSDF_PRINCIPLED':c=tuple(b.inputs['Base Color'].default_value);b.inputs['Emission Color'].default_value=c;b.inputs['Emission Strength'].default_value=.30
    json.dump(dict(h=heights(),**k),open(f'{S}/w/{BID}_h.json','w'))
    if 'tmp' in COL:bpy.context.scene.collection.children.unlink(COL.pop('tmp'))
def go():
    W=dict(lo=1536,mid=3072,hq=4608,hi=6144)[Q];spp=dict(lo=16,mid=24,hq=28,hi=36)[Q];r=bpy.context.scene.render;r.threads_mode='FIXED';r.threads=int(os.environ.get('TH','4'));render(f'{S}/w/{BID}_{Q}',os.environ.get('L','T,P0,P1,P2,P3').split(','),spp,W,eval(os.environ['BOX']) if 'BOX' in os.environ else None)
def leafmat(n,c1,c2,tr=.35,v=.5):
    def f(t):
        r=t.rnd();c=t.mix(r,srgb(c1),srgb(c2));h=t.new('ShaderNodeSeparateXYZ');t.set(h,0,t.new('ShaderNodeTexCoord').outputs['UV']);c=t.mix(t.m('MULTIPLY',t.ramp(h.outputs[1],.7,.0),v),c,t.hsv(c,.5,1.1,.40));b=t.new('ShaderNodeBsdfTranslucent');t.set(b,0,t.hsv(c,.49,1.1,1.25));mx=t.new('ShaderNodeMixShader');t.set(mx,0,tr);t.l.new(t.b.outputs[0],mx.inputs[1]);t.l.new(b.outputs[0],mx.inputs[2]);t.l.new(mx.outputs[0],t.o.inputs[0]);return {'Base Color':c,'Roughness':.55,'Specular IOR Level':.25}
    return mat(n,f)
def tuft(n,h,sp,seed,w=.045):
    r=np.random.RandomState(seed);v=[];f=[];uv=[]
    for i in range(n):
        a=r.uniform(0,6.28);o=np.array([r.normal(0,sp),r.normal(0,sp)]);le=np.array([math.cos(a),math.sin(a)])*r.uniform(.1,.6)*h;hh=h*r.uniform(.6,1.1);pd=np.array([-math.sin(a),math.cos(a)])*w;b=len(v)
        for k,q in((0,1.),(.5,.8),(1,0.)):
            c=o+le*k*k;v+=[(c[0]-pd[0]*q,c[1]-pd[1]*q,hh*k*(1-.12*k)),(c[0]+pd[0]*q,c[1]+pd[1]*q,hh*k*(1-.12*k))]
        for k in range(2):f.append((b+2*k,b+2*k+1,b+2*k+3,b+2*k+2));uv+=[(0,k*.5),(1,k*.5),(1,k*.5+.5),(0,k*.5+.5)]
    return mesh('tuft',v,f,uv)
gm=None
def flower(col,cen,h,seed,k=6,rs=.13):
    r=np.random.RandomState(seed);v=[];f=[];uv=[];mi=[]
    for q in range(3):
        o=np.array([r.normal(0,.16),r.normal(0,.16)]);hh=h*r.uniform(.8,1.15);b=len(v);v+=[(o[0]-.015,o[1],0),(o[0]+.015,o[1],0),(o[0]+.015,o[1],hh),(o[0]-.015,o[1],hh)];f.append((b,b+1,b+2,b+3));uv+=[(0,0),(1,0),(1,1),(0,1)];mi.append(0)
        tl=np.array([r.normal(0,.25),-.45+r.normal(0,.2),1.]);tl/=np.linalg.norm(tl);ux=np.cross([0,1,0],tl);ux/=np.linalg.norm(ux);uy=np.cross(tl,ux);C=np.array([o[0],o[1],hh])
        for j in range(k):
            a=j/k*6.283;d0=ux*math.cos(a)+uy*math.sin(a);d1=-ux*math.sin(a)+uy*math.cos(a);b=len(v);v+=[C,C+d0*rs*.6+d1*rs*.38+tl*.03,C+d0*rs+tl*.045,C+d0*rs*.6-d1*rs*.38+tl*.03];f.append((b,b+1,b+2,b+3));uv+=[(0,.4),(1,.8),(0,1),(1,.8)];mi.append(1)
        b=len(v);v+=[C+tl*.03+(ux*math.cos(a)+uy*math.sin(a))*rs*.24 for a in np.linspace(0,6.283,7)[:-1]]+[C+tl*.07];f+=[(b+j,b+(j+1)%6,b+6) for j in range(6)];uv+=[(0,1)]*18;mi+=[2]*6
    m=mesh('fl',v,f,uv,True,mi);[m.materials.append(x) for x in(gm,leafmat('p'+col,col,col,.35,.25),leafmat('c'+cen,cen,cen,.1,.2))];return m
def snowcap(lo=.35,hi=.75,skip=(),col='#eef5ff',amt=1.):   # 上を むいた 面に 雪を つもらせる（いま ある 材質 ぜんぶ）
    for m in list(bpy.data.materials):
        if m.name.split('.')[0] in skip or not m.use_nodes:continue
        t=NT(m.node_tree)
        for b in [n for n in t.n if n.type=='BSDF_PRINCIPLED']:
            nz_=t.new('ShaderNodeSeparateXYZ');t.set(nz_,0,t.new('ShaderNodeNewGeometry').outputs['Normal']);k=t.m('MULTIPLY',t.ramp(t.m('ADD',nz_.outputs[2],t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.6,4),.5),.5)),lo,hi),amt)
            i=b.inputs['Base Color'];c=i.links[0].from_socket if i.is_linked else tuple(i.default_value)[:3];t.set(b,'Base Color',t.mix(k,c,srgb(col)));r=b.inputs['Roughness'];rv=r.links[0].from_socket if r.is_linked else r.default_value;f=t.new('ShaderNodeMix',data_type='FLOAT');t.set(f,0,k);t.set(f,2,rv);t.set(f,3,.62);t.set(b,'Roughness',f.outputs[0])
            e=b.inputs['Emission Strength']
            if e.is_linked or e.default_value>0:continue
