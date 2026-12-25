# 兵士：人体データ（MakeHuman CC0）→ 布の計算で しわを出した戦闘服 → 装備（防弾ベスト・弾倉入れ・ヘルメット・無線・ひざ当て）
import sys,os,json,math,numpy as np; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); S=os.environ['TS']
from mhlib import *
import bpy,bmesh
from mathutils import Vector,Matrix,noise
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
from scipy import ndimage as nd
rng=np.random.default_rng(4); meta,A,V=base(); NV=len(V)
for k,w in {'macrodetails/caucasian-male-young':1,'macrodetails/universal-male-young-averagemuscle-averageweight':.35,'macrodetails/universal-male-young-maxmuscle-averageweight':.65,'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions':.7}.items(): add(V,k,w)
SC=1.80/(V[:13380,1].max()-V[:13380,1].min()); Y0=V[:13380,1].min()
def pt(P): return np.stack([P[:,0],-P[:,2],P[:,1]-Y0],1)*SC
MB=meta['bones']; MI={b['name']:i for i,b in enumerate(MB)}; J=lambda n:V[meta['joints'][n]].mean(0)
W0=np.zeros((NV,len(MB))); wo=A['wOff']; W0[np.repeat(np.arange(NV),np.diff(wo.astype(int))),A['wBone']]=A['wVal']; bad=W0.sum(1)<.01; W0[bad,MI['root']]=1; W0/=W0.sum(1,keepdims=True)
h=lambda n:pt(J(next(b for b in MB if b['name']==n)['head'])[None])[0]; t_=lambda n:pt(J(next(b for b in MB if b['name']==n)['tail'])[None])[0]
BN=[];ID={};MP={}
def bone(n,par,pos,*src):
    ID[n]=len(BN); BN.append([n,ID[par] if par else -1,[round(float(q),5) for q in pos]]); [MP.__setitem__(q,n) for q in src]
hip=(h('upperleg01.L')+h('upperleg01.R'))/2
bone('root',None,(0,0,0)); bone('hips','root',(0,hip[1]+.01,hip[2]+.04),'root'); bone('spine','hips',h('spine04'),'spine04'); bone('chest','spine',h('spine02'),'spine02'); bone('neck','chest',h('neck01'),'neck01'); bone('head','neck',h('head'),'head')
for i,s in((0,'.L'),(1,'.R')):
    bone(f's{i}','chest',h('clavicle'+s),'clavicle'+s); bone(f'a{i}',f's{i}',h('upperarm01'+s),'upperarm01'+s); bone(f'e{i}',f'a{i}',h('lowerarm01'+s),'lowerarm01'+s); bone(f'w{i}',f'e{i}',(h('lowerarm01'+s)+h('wrist'+s))/2,'lowerarm02'+s); bone(f'h{i}',f'e{i}',h('wrist'+s),'wrist'+s)
    for f in range(1,6):
        for j in range(1,4): bone(f'g{i}{f}{j}',f'h{i}' if j==1 else f'g{i}{f}{j-1}',h(f'finger{f}-{j}{s}'),f'finger{f}-{j}{s}')
        bone(f'g{i}{f}4',f'g{i}{f}3',t_(f'finger{f}-3{s}'))
    bone(f'l{i}','hips',h('upperleg01'+s),'upperleg01'+s,'pelvis'+s); bone(f'k{i}',f'l{i}',h('lowerleg01'+s),'lowerleg01'+s); bone(f'f{i}',f'k{i}',h('foot'+s),'foot'+s); bone(f't{i}',f'f{i}',(h('toe2-1'+s)+h('toe3-1'+s))/2,*[f'toe{q}-1{s}' for q in range(1,6)])
par={b['name']:b['parent'] for b in MB}; own=[]
for b in MB:
    n=b['name']
    while n not in MP: n=par[n]
    own.append(ID[MP[n]])
def fold(W): R=np.zeros((len(W),len(BN))); np.add.at(R.T,np.array(own),W.T); return R
pos=lambda n:np.array(BN[ID[n]][2]); nrm=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9); gg=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
B=pt(V); BW=fold(W0); BF,BU=faces(A); BF=[f for f in BF]; bodyF=[f for f in BF if f[0]<13380]
def vn(P,F):
    N=np.zeros_like(P)
    for f in F:
        for k in range(1,len(f)-1): n=np.cross(P[f[k]]-P[f[0]],P[f[k+1]]-P[f[0]]); N[[f[0],f[k],f[k+1]]]+=n
    return nrm(N)
BNr=vn(B,bodyF); kdB=KDTree(13380); [kdB.insert(p,i) for i,p in enumerate(B[:13380])]; kdB.balance()
def wnear(P,k=4,src=None): 
    kd,W=src or (kdB,BW); o=[]
    for p in P: L=kd.find_n(p,k); o.append(np.average(W[[j for _,j,_ in L]],axis=0,weights=[1/(d+.004) for _,_,d in L]))
    return np.array(o)
bpy.ops.wm.read_factory_settings(use_empty=True); COLN=bpy.context.collection
PART=[]    # 名前, P,F(三角),重み
def tri(F): return np.array([(f[0],f[k],f[k+1]) for f in F for k in range(1,len(f)-1)])
def mkobj(n,P,F): me=bpy.data.meshes.new(n); me.from_pydata([list(map(float,p)) for p in P],[],[list(map(int,f)) for f in F]); me.update(); me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool)); o=bpy.data.objects.new(n,me); COLN.objects.link(o); return o
def ev(o): bpy.context.view_layer.update(); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=e.to_mesh(); P=np.array([v.co[:] for v in me.vertices]); F=[tuple(p.vertices) for p in me.polygons]; e.to_mesh_clear(); return P,F
def act(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def subset(P,F,keep): F=[f for f in F if all(keep[i] for i in f)]; u=sorted({i for f in F for i in f}); m={a:i for i,a in enumerate(u)}; return P[u],[tuple(m[i] for i in f) for f in F],u
# ---- 戦闘服（布の計算）
def garment():
    m,E,P,r,w=fit(V,'outfit_male_casualsuit02'); W=np.maximum((W0[r]*w[...,None]).sum(1),0); W/=W.sum(1,keepdims=True); F,U=faces(E); P=pt(P); W=fold(W); N=vn(P,F)
    z=P[:,2]; ax=np.abs(P[:,0]); arm=sum(W[:,ID[k]] for k in('e0','e1','w0','w1','a0','a1')); P=P+N*(.006+.010*gg(z,hip[2],pos('k0')[2])*(arm<.3)+.008*gg(z,hip[2]+.25,hip[2]+.05)*(z>hip[2])+.006*(arm>.5))[:,None]
    o=mkobj('cloth',P,F); act(o); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004); bm.to_mesh(o.data); bm.free()
    q=o.modifiers.new('s','SUBSURF'); q.levels=2; bpy.ops.object.modifier_apply(modifier='s'); P2=np.array([v.co[:] for v in o.data.vertices]); kd=KDTree(len(P)); [kd.insert(p,i) for i,p in enumerate(P)]; kd.balance(); W2=wnear(P2,4,(kd,W))
    wr=[pos('h0'),pos('h1')]; dw=np.minimum(np.linalg.norm(P2-wr[0],axis=1),np.linalg.norm(P2-wr[1],axis=1)); z=P2[:,2]; belt=hip[2]+.10; an=pos('f0')[2]+.15
    pin=np.maximum.reduce([gg(z,pos('neck')[2]-.05,pos('neck')[2]-.01),gg(dw,.09,.05),1-np.abs(z-belt)/.05,gg(z,an+.05,an+.01)]); pin=np.clip(pin,.03,1); g=o.vertex_groups.new(name='PIN'); [g.add([i],float(p),'REPLACE') for i,p in enumerate(pin)]
    bo=mkobj('body',B[:13380],bodyF); bo.modifiers.new('c','COLLISION'); bo.collision.thickness_outer=.003; bo.collision.cloth_friction=20
    m=o.modifiers.new('cl','CLOTH'); c=m.settings; c.quality=8; c.mass=.25; c.tension_stiffness=25; c.compression_stiffness=20; c.shear_stiffness=8; c.bending_stiffness=.25; c.air_damping=2; c.vertex_group_mass='PIN'; c.pin_stiffness=1.; c.shrink_min=-.075; c.shrink_max=-.075; m.collision_settings.distance_min=.003; m.collision_settings.use_self_collision=False; n=int(os.environ.get('SIM',40)); sc=bpy.context.scene; sc.frame_end=n; m.point_cache.frame_end=n
    for f in range(1,n+1): sc.frame_set(f)
    bpy.ops.object.modifier_apply(modifier='cl'); P3=np.array([v.co[:] for v in o.data.vertices]); F3=[tuple(p.vertices) for p in o.data.polygons]; o.hide_render=True; bo.hide_render=True; print('布',len(P3),np.abs(P3-P2).max()); return P3,F3,W2
CK=f'{S}/cloth_cache.npz'
if os.path.exists(CK) and not os.environ.get('RESIM'): z=np.load(CK); CP,CF,CW=z['P'],[tuple(f) if f[3]>=0 else tuple(f[:3]) for f in z['F'].tolist()],z['W']
else: CP,CF,CW=garment(); np.savez(CK,P=CP,F=np.array([(*f,-1)[:4] for f in CF]),W=CW)
kdC=KDTree(len(CP)); [kdC.insert(p,i) for i,p in enumerate(CP)]; kdC.balance(); srcC=(kdC,CW)
def put(n,P,F,W=None,src=None): P=np.asarray(P,float); PART.append((n,P,tri(F),wnear(P,4,src or srcC) if W is None else W))
one=lambda b,n:np.eye(len(BN))[np.full(n,ID[b])]
shirt=CP[:,2]>hip[2]+.08; zcut=pos('f0')[2]+.185; _F=[f for f in CF if min(CP[i][2] for i in f)>zcut]; _u=sorted({i for f in _F for i in f}); _m={a:i for i,a in enumerate(_u)}; _P=CP[_u].copy()
for i_ in(0,1):   # すそは 長靴の 中へ しぼる
    c_=pos(f'k{i_}')+(pos(f'f{i_}')-pos(f'k{i_}'))*.72; k_=(np.abs(_P[:,0]-c_[0])<.14)&(_P[:,2]<zcut+.07); g_=1-gg(_P[:,2],zcut,zcut+.05); d_=_P[:,:2]-c_[:2]; r_=np.linalg.norm(d_,axis=1); t_r=np.minimum(r_,.060); _P[:,:2]=np.where(k_[:,None],c_[:2]+d_/np.maximum(r_,1e-6)[:,None]*(r_*(1-g_)+t_r*g_)[:,None],_P[:,:2])
put('cloth',_P,[tuple(_m[i] for i in f) for f in _F],CW[_u])
# ---- 体の表面の高さの表（前・後ろ）
armw=sum(CW[:,ID[k]] for k in('e0','e1','w0','w1','a0','a1','h0','h1')); bvA=BVHTree.FromPolygons([tuple(p) for p in CP],CF); bv=BVHTree.FromPolygons([tuple(p) for p in CP],[f for f in CF if max(armw[i] for i in f)<.45]); XS=np.arange(-.24,.241,.01); ZS=np.arange(hip[2]-.05,pos('neck')[2]+.06,.01)
def hm(sg):
    H=np.full((len(ZS),len(XS)),np.nan)
    for i,z in enumerate(ZS):
        for j,x in enumerate(XS):
            q=bv.ray_cast(Vector((x,-sg*.6*-1 if 0 else sg*.6,z)),Vector((0,-sg,0)))
            if q[0] is not None and abs(q[0].y)<.25: H[i,j]=sg*q[0].y
    m=np.isnan(H); H[m]=-.02; H=nd.maximum_filter(H,(9,5)); return nd.gaussian_filter(H,(3,2.5))
HF,HB=hm(-1),hm(1)
def surf(H,x,z):
    x,z=np.broadcast_arrays(np.asarray(x,float),np.asarray(z,float)); r=nd.map_coordinates(H,[(z.ravel()-ZS[0])/.01,(x.ravel()-XS[0])/.01],order=1,mode='nearest').reshape(x.shape); return float(r) if r.ndim==0 else r
def rbox(w,h,d,b=.006,nu=4,nv=4,puff=0):
    """角の丸い箱 (x,z,外向き)。中心は x=0,z=0、w=0→d"""
    a=lambda L,n:np.r_[-L/2,-L/2+b*.35,-L/2+b,np.linspace(-L/2+b,L/2-b,n+1)[1:-1],L/2-b,L/2-b*.35,L/2]; X,Z=a(w,nu),a(h,nv); g=lambda L,t:np.where(np.abs(t)>L/2-b*.2,1.,np.where(np.abs(t)>L/2-b*.8,.3,0)); D=[(-.0),d*.5,d]
    A,C=np.meshgrid(X,Z); e=np.maximum(g(w,A),g(h,C)); top=d-b*e+puff*(1-(2*A/w)**2)*(1-(2*C/h)**2); P=np.stack([A,C,top],-1).reshape(-1,3); nx=len(X); F=[(i*nx+j,i*nx+j+1,(i+1)*nx+j+1,(i+1)*nx+j) for i in range(len(Z)-1) for j in range(nx-1)]
    rim=[*range(nx),*[(i+1)*nx-1 for i in range(1,len(Z))],*[(len(Z)-1)*nx+j for j in range(nx-2,-1,-1)],*[i*nx for i in range(len(Z)-2,0,-1)]]; o=len(P); R=P[rim].copy(); R[:,2]=0; P=np.r_[P,R]; n=len(rim); F+=[(rim[k],o+k,o+(k+1)%n,rim[(k+1)%n]) for k in range(n)]; return P,F
def on(sg,x0,z0,P,off=0,tilt=0):   # 前(-1)／後ろ(1) の 体に そわせる
    H=HF if sg<0 else HB; x=P[:,0]*math.cos(tilt)-P[:,1]*math.sin(tilt)+x0; z=P[:,0]*math.sin(tilt)+P[:,1]*math.cos(tilt)+z0; y=surf(H,x,z)+off+P[:,2]; return np.stack([x,sg*y,z],1)
def wbox(n,sg,x,z,w,h,d,off=0,b=.006,puff=0,tilt=0,nu=4,nv=4): P,F=rbox(w,h,d,b,nu,nv,puff); F=F if sg<0 else [f[::-1] for f in F]; put(n,on(sg,x,z,P,off,tilt),F)
zt=pos('neck')[2]-.085; zb=zt-.335; zc=(zt+zb)/2   # ベスト
for sg in(-1,1):
    P,F=rbox(.30,zt-zb,.034,.012,10,12); k=gg(P[:,1],.07,.17); P[:,0]*=1-.34*k; put('nylon',on(sg,0,zc,P),F if sg<0 else [f[::-1] for f in F])
    for i in range(6):
        z=zb+.045+i*.045
        if sg<0 and i<3: continue
        wd=.27*(1-.34*max(0,(z-zc-.07)/.10)); wbox('web',sg,0,z,wd,.025,.0035,.033,.0015,nu=16,nv=1); [wbox('web',sg,x,z,.004,.026,.002,.0365,.0008,nu=1,nv=1) for x in np.arange(-wd/2+.012,wd/2,.038)]
for i,x in enumerate((-.092,0,.092)):   # 弾倉入れ と 弾倉
    wbox('nylon',-1,x,zb+.085,.078,.135,.030,.034,.008,.004); wbox('poly',-1,x,zb+.155,.064,.055,.022,.040,.004); wbox('web',-1,x,zb+.10,.080,.022,.003,.066,.001); wbox('nylon',-1,x,zb+.165,.022,.075,.004,.064,.0015); wbox('poly',-1,x,zb+.128,.018,.012,.005,.068,.002)
wbox('nylon',-1,.005,zt-.075,.15,.085,.018,.034,.007,.005); wbox('web',-1,.005,zt-.055,.11,.028,.003,.054,.001); wbox('patch',-1,-.03,zt-.092,.05,.032,.003,.054,.001)
wbox('nylon',-1,.128,zt-.085,.056,.10,.036,.028,.008); wbox('poly',-1,.128,zt-.015,.046,.075,.028,.032,.005)   # 無線機
P=on(-1,.143,zt+.02,np.array([[0,t,.04+.02*t*t*20*.1] for t in np.linspace(0,.17,14)])); 
def cord(n,P,r,seg=8,W=None):
    P=np.asarray(P,float); d=nrm(np.gradient(P,axis=0)); a=nrm(np.cross(d,[0.3,1,.1])); b=np.cross(d,a); t=np.arange(seg)/seg*2*np.pi; r=np.broadcast_to(r,(len(P),)); Q=(P[:,None]+(np.cos(t)[None,:,None]*a[:,None]+np.sin(t)[None,:,None]*b[:,None])*r[:,None,None]).reshape(-1,3); F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(len(P)-1) for j in range(seg)]+[tuple(range(seg))[::-1],tuple((len(P)-1)*seg+j for j in range(seg))]; put(n,Q,F,W)
cord('rub',P,np.linspace(.006,.0035,14)); t=np.linspace(0,1,24); cord('rub',on(-1,0,0,np.stack([.128-.17*t,zt-.0-.12*np.sin(t*3.1),np.full(24,.062)],1)),.0032,6); wbox('poly',-1,-.05,zt-.02,.034,.05,.02,.034,.005)
wbox('nylon',1,0,zc-.01,.24,.27,.05,.034,.03,.02,nu=8,nv=8); wbox('web',1,0,zt-.05,.10,.05,.012,.036,.004); [wbox('web',1,x,zc-.01,.025,.28,.004,.09,.0015,nu=1,nv=10) for x in(-.07,.07)]; wbox('patch',1,0,zc+.06,.09,.05,.003,.103,.001)
def ring(n,z0,z1,off,th,a0,a1,m=60,cy=None,rad=None):   # 体の まわりを まく帯
    zz=np.linspace(z0,z1,4); an=np.linspace(a0,a1,m); cyy=(CP[(np.abs(CP[:,2]-z0)<.03)&(np.abs(CP[:,0])<.2)][:,1]).mean(); R=np.zeros((4,m))
    for i,z in enumerate(zz):
        for j,a in enumerate(an): q=bv.ray_cast(Vector((.7*math.sin(a),cyy-.7*math.cos(a),z)),Vector((-math.sin(a),math.cos(a),0))); R[i,j]=.7-q[3] if q[0] is not None else .12
    R=nd.gaussian_filter1d(nd.maximum_filter1d(R.max(0),5),2.); L=[]; pr=[(0,z0),(off+th*.7,z0),(off+th,z0+.004),(off+th,z1-.004),(off+th*.7,z1),(0,z1)]
    for o,z in pr: L.append(np.stack([(R+o)*np.sin(an),cyy-(R+o)*np.cos(an),np.full(m,z)],1))
    P=np.concatenate(L); put(n,P,[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(5) for j in range(m-1)]); return R,cyy,an
for s in(-1,1):
    for k in range(3): z=zb+.03+k*.052; ring('nylon',z,z+.044,.004,.008,s*.95,s*2.25,30) if s>0 else ring('nylon',z,z+.044,.004,.008,-2.25,-.95,30)
bz=hip[2]+.075; R,cy,an=ring('web',bz,bz+.048,.004,.007,-math.pi,math.pi,90)
def beltp(a,w,h_,d,n='nylon',dz=0):
    P,F=rbox(w,h_,d,.007,3,3,.004); r=np.interp(a,an,R)+.008; c=np.array([math.sin(a),-math.cos(a),0]); s=np.array([math.cos(a),math.sin(a),0]); put(n,np.array([0,cy,bz+.02+dz])+c*r+P[:,:1]*s+P[:,2:]*c+P[:,1:2]*np.array([0,0,1.]),F)
for a,w,h_,d,dz in((1.15,.07,.12,.045,-.03),(1.62,.09,.13,.05,-.035),(2.25,.12,.13,.055,-.03),(-2.3,.10,.14,.05,-.035),(-1.75,.06,.11,.035,-.025),(3.1,.12,.09,.05,-.015)): beltp(a,w,h_,d,dz=dz); beltp(a,w*.98,h_*.32,d+.006,'web',dz+h_*.32)
beltp(0,.055,.042,.016,'poly',.004)
for s in(-1,1):   # 肩ベルト
    t=np.linspace(0,1,26); P=[]; ys=np.linspace(-surf(HF,.09,zt-.02)-.03,surf(HB,.09,zt-.02)+.03,26); 
    top=[]; 
    for y in ys: q=bv.ray_cast(Vector((s*.088,float(np.clip(y,ys[0]+.035,ys[-1]-.035)),2.2)),Vector((0,0,-1))); top.append(q[0].z if q[0] is not None else zt)
    top=nd.gaussian_filter1d(nd.maximum_filter1d(np.array(top),3),1.6); top[0]=min(top[0],zt-.03); top[-1]=min(top[-1],zt-.03); c=np.stack([np.full(26,s*.088),ys,top],1); d=nrm(np.gradient(c,axis=0)); u=np.array([1.,0,0]); n_=np.cross(u,d); n_*=np.sign(n_[13,2]); L=[]
    for a,o in((-.031,-.004),(-.031,.008),(-.026,.013),(.026,.013),(.031,.008),(.031,-.004)): L.append(c+u*a+n_*o)
    m=26; put('nylon',np.concatenate(L),[(i*m+j,(i+1)*m+j,(i+1)*m+j+1,i*m+j+1) for i in range(5) for j in range(m-1)])
# ---- ひざ当て・もものホルスター
def leg(i,z,ang): 
    a=pos(f'l{i}'); k=pos(f'k{i}'); f=pos(f'f{i}'); c=a+(k-a)*(a[2]-z)/(a[2]-k[2]) if z>k[2] else k+(f-k)*(k[2]-z)/(k[2]-f[2]); d=np.array([math.sin(ang),-math.cos(ang),0]); q=bv.ray_cast(Vector(c),Vector(d)); 
    r=0
    while q[0] is not None and r<.14: r=np.linalg.norm(np.array(q[0])-c); q=bv.ray_cast(q[0]+Vector(d)*.001,Vector(d))
    return c,d,min(r,.12) if r else .08
def lpad(n,i,z,ang,w,h_,d,off,puff=.0,b=.01,nu=6,nv=6):
    P,F=rbox(w,h_,d,b,nu,nv,puff); o=[]
    G={}
    for p in P:
        zz=round((z+p[1])/.02)*.02; a=ang+p[0]/.075; key=(zz,round(a,2)); 
        if key not in G: G[key]=leg(i,zz,a)
        c,_,r=G[key]; dd=np.array([math.sin(a),-math.cos(a),0]); r=.075*.5+r*.5+.012; o.append(np.array([c[0],c[1],z+p[1]])+dd*(r+off+p[2]))
    put(n,o,F)
for i in(0,1): kz=pos(f'k{i}')[2]-.01; lpad('nylon',i,kz,0,.13,.19,.012,0); lpad('poly',i,kz+.005,0,.105,.15,.012,.010,.012,.012,8,8); [lpad('web',i,kz+q,3.14,.20,.022,.003,.002,nu=8,nv=1) for q in(.05,-.055)]
lpad('poly',1,hip[2]-.16,-1.57,.07,.16,.036,.004,b=.012); lpad('poly',1,hip[2]-.07,-1.57,.035,.075,.03,.012); [lpad('web',1,hip[2]-q,1.57 if 0 else -1.57+3.14,.24,.028,.003,.001,nu=10,nv=1) for q in(.12,.20)]; lpad('web',1,hip[2]-.02,-1.57,.05,.12,.006,.0)
# ---- 手ぶくろ・頭
HW=sum(BW[:,ID[k]] for k in ID if k[0] in 'gh' and k!='head' and k!='hips'); 
wrd=np.array([min((p-pos(f'h{i}'))@nrm(pos(f'h{i}')-pos(f'e{i}')) for i in(0,1) if (p[0]>0)==(i==0)) if abs(p[0])>.3 else -1 for p in B[:13380]]); kp=wrd>-.055
P,F,u=subset(B[:13380],bodyF,kp); N=BNr[u]; o=mkobj('glove',P+N*.0016,F); q=o.modifiers.new('s','SUBSURF'); q.levels=1; P,F=ev(o); o.hide_render=True; put('glove',P,F,wnear(P,3,(kdB,BW)))
for i in(0,1):   # こぶしの当て・手首の帯
    for f in range(2,6):
        k1=pos(f'g{i}{f}1'); k2=pos(f'g{i}{f}2'); d=nrm(k2-k1); pn=nrm(np.cross(pos(f'g{i}21')-pos(f'h{i}'),pos(f'g{i}51')-pos(f'h{i}'))); pn*=1 if pn[2]>0 else -1; s=np.cross(d,pn)
        for c,L,w_,bn in((k1,.024,.0165,f'h{i}'),((k1*.45+k2*.55),.020,.014,f'g{i}{f}1')): Q,Fq=rbox(w_,L,.0045,.004,2,2,.003); X=c+pn*.0095+Q[:,:1]*s+Q[:,1:2]*d+Q[:,2:]*pn; Fq=Fq if np.dot(np.cross(s,d),pn)>0 else [z_[::-1] for z_ in Fq]; put('rub',X,Fq,one(bn,len(X)))
    c=pos(f'h{i}'); d=nrm(c-pos(f'e{i}')); a=nrm(np.cross(d,[0,1,0])); b=np.cross(d,a); m=36; L=[]
    kdh=[p for p in P if np.linalg.norm(p-c)<.09]; kdh=np.array(kdh)
    for q,off in((-.030,.001),(-.030,.004),(-.008,.004),(-.008,.001)):
        z_=kdh[np.abs((kdh-c)@d-q)<.012]; an_=np.arctan2((z_-c)@b,(z_-c)@a); r_=np.hypot((z_-c)@b,(z_-c)@a); t=np.linspace(-np.pi,np.pi,m); rr=np.array([r_[np.abs((an_-x+np.pi)%(2*np.pi)-np.pi)<.35].max(initial=.025) for x in t]); rr=nd.gaussian_filter1d(rr,1.5,mode='wrap')+off; L.append(c+d*q+rr[:,None]*(np.cos(t)[:,None]*a+np.sin(t)[:,None]*b))
    put('web',np.concatenate(L),[(k*m+j,k*m+j+1,(k+1)*m+j+1,(k+1)*m+j) for k in range(3) for j in range(m-1)])
hd=pos('head'); hv=(BW[:,ID['head']]+BW[:,ID['neck']])[:13380]>.45; ey=(h('eye.L')+h('eye.R'))/2; top=B[:13380,2].max(); eyeb=lambda p,g=0:(-.017-g<p[2]-ey[2]<.007+g)&(p[1]<ey[1]+.045)&(np.abs(p[0])<.066+g)
kpH=np.array([hv[i] and p[2]>pos('neck')[2]-.05 for i,p in enumerate(B[:13380])]); isE=np.array([eyeb(p) for p in B[:13380]])
P,F,u=subset(B[:13380],bodyF,kpH&np.array([eyeb(p,.02) for p in B[:13380]])); put('skin',P,F,BW[u]); 
P,F,u=subset(B[:13380],bodyF,kpH&~isE); n_=BNr[u]; q=B[u]; wr_=.0014*np.array([noise.fractal(Vector(p)*22,1,2,3) for p in q]); cov=np.array([eyeb(p,.006) for p in q]); put('knit',q+n_*(.0035+wr_+.002*cov)[:,None],F,BW[u])
m,E,Pq,r,w=fit(V,'eyes_high-poly'); W=(W0[r]*w[...,None]).sum(1); Pq=pt(Pq); Fq,_=faces(E); put('eye',Pq,Fq,one('head',len(Pq)))
# ヘルメット
hc=np.array([0,(B[:13380][hv][:,1].min()+B[:13380][hv][:,1].max())/2+.012,ey[2]+.022]); hk=B[:13380][hv&(B[:13380,2]>ey[2]+.03)]; rx=np.abs(hk[:,0]).max()+.024; ry=(hk[:,1].max()-hk[:,1].min())/2+.026; rz=top-hc[2]+.026
def helm(a,e,off=0): # a 向き（0＝前）、e 0..1 ふち→てっぺん
    ca=np.cos(a); low=-.010+.0*ca; low=np.where(ca>0,.020*ca**2,-.055*np.clip(-ca,0,1)**.8)-.030*np.exp(-((np.abs(a)-1.75)/.42)**2); t=e*np.pi/2; r=np.cos(t)**.82; z=low*(1-e)**1.6+rz*np.sin(t)**.95; fl=1+.03*(1-e)**6; n=np.stack([np.sin(a)*r/rx,-np.cos(a)*r/ry,np.sin(t)/rz],-1); P=np.stack([np.sin(a)*r*rx*fl,-np.cos(a)*r*ry*fl,z],-1); return hc+P+nrm(n)*np.asarray(off)[...,None] if np.ndim(off) else hc+P+nrm(n)*off
def grid(n,P,flip=False,bn='head'): a,b=P.shape[:2]; F=[(i*b+j,i*b+j+1,(i+1)*b+j+1,(i+1)*b+j) for i in range(a-1) for j in range(b-1)]; F=[f[::-1] for f in F] if flip else F; put(n,P.reshape(-1,3),F,one(bn,a*b))
a=np.linspace(-np.pi,np.pi,73); e=np.r_[0,.02,np.linspace(.06,1,20)]; AA,EE=np.meshgrid(a,e); wr_=np.array([noise.fractal(Vector((math.sin(x)*3,math.cos(x)*3,y*4)),1,2,3) for x,y in zip(AA.ravel(),EE.ravel())]).reshape(AA.shape)*.0007; wr_[:,-1]=wr_[:,0]; grid('hcov',helm(AA,EE,wr_)); 
rimP=np.stack([helm(a,0*a,o)+np.array([0,0,z]) for o,z in((0,0),(.0015,-.003),(-.001,-.006),(-.008,-.004),(-.010,.01),(-.010,.05))]); grid('rub',rimP,True)
def hstrip(n,a0,a1,e0,e1,th,m=14,k=6,b=.25):
    A_,E_=np.meshgrid(np.linspace(a0,a1,m),np.linspace(e0,e1,k)); o=np.full(A_.shape,th); o[0]=o[-1]=0; o[:,0]=o[:,-1]=0; grid(n,helm(A_,E_,o+.0005))
for s in(-1,1): hstrip('poly',*sorted((s*1.05,s*2.05)),.10,.27,.011,26,6); hstrip('poly',*sorted((s*1.15,s*1.95)),.15,.22,.016,26,5); hstrip('patch',*sorted((s*.75,s*2.2)),.42,.62,.0016,24,6)
hstrip('poly',-.26,.26,.16,.44,.010,10,8); hstrip('poly',-.17,.17,.22,.38,.017,8,6); hstrip('patch',-.3,.3,.52,.70,.0016,10,6); hstrip('poly',2.85,3.42,.12,.30,.012,10,6)
for s in(-1,1):   # 耳当て・あごひも・ゴーグル
    c=np.array([s*(rx-.012),hc[1]+.012,ey[2]-.022]); t=np.linspace(0,2*np.pi,25); L=[]
    for r,o in((.034,0),(.040,.006),(.040,.020),(.034,.030),(.02,.034),(.0001,.035)): L.append(np.stack([c[0]+s*np.full(25,o-.008),c[1]+np.cos(t)*r*.86,c[2]+np.sin(t)*r*1.12],1))
    grid('poly',np.stack(L),s<0)
    ch=np.array([0,B[:13380][hv&(B[:13380,2]<ey[2]-.09)][:,1].min()+.02,ey[2]-.128]); q=np.linspace(0,1,14)[:,None]; st=np.array([s*(rx-.010),hc[1]-.030,hc[2]-.022]); pth=st*(1-q)+ch*q+np.array([s*.016,-.004,-.012])*np.sin(q*np.pi); u=np.array([0,1.,.35]); u=u/np.linalg.norm(u); grid('web',np.stack([pth-u*.007,pth+u*.007+np.array([s*.001,0,0])]),s>0); grid('web',np.stack([pth-u*.007+[s*.001,0,0],pth+u*.007+[s*.002,0,0]]),s<0)
a=np.linspace(-1.12,1.12,33); 
def gog(a,z,o): r=np.stack([np.sin(a)*(.079+o),-np.cos(a)*(.072+o)*1.0,np.zeros_like(a)],-1); return np.array([0,ey[1]+.050,ey[2]])+r*[1,1,1]+np.stack([0*a,0*a,z],-1)
nose=.020*np.exp(-(a/.17)**2); hi=np.full(33,.030)-.008*np.abs(a/1.12)**4; lo_=-.030+nose+.010*np.abs(a/1.12)**4
grid('lens',np.stack([gog(a,lo_+(hi-lo_)*t,.0045*math.sin(t*3.14)) for t in np.linspace(0,1,7)]))
for z0,s in((lo_,-1),(hi,1)): grid('rub',np.stack([gog(a,z0+s*d_,o) for d_,o in((0,.001),(-.002,.008),(.004,.010),(.009,.006),(.009,-.012))]),s>0)
t=np.linspace(1.10,2*np.pi-1.10,50); grid('web',np.stack([np.stack([np.sin(t)*(rx+.0045),hc[1]-np.cos(t)*(ry+.0045)*1.0,hc[2]+.018+.028*np.sin((t-1.1)/(2*np.pi-2.2)*np.pi)+z],-1) for z in(-.012,.012)]))
# ---- 長靴
m,E,Pq,r,w=fit(V,'shoes_shoes03'); W=np.maximum((W0[r]*w[...,None]).sum(1),0); W/=W.sum(1,keepdims=True); Pq=pt(Pq); Fq,Uq=faces(E); o=mkobj('boot',Pq,Fq); act(o); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0003); bm.to_mesh(o.data); bm.free(); q=o.modifiers.new('s','SUBSURF'); q.levels=1; P,F=ev(o); o.hide_render=True; kd=KDTree(len(Pq)); [kd.insert(p,i) for i,p in enumerate(Pq)]; kd.balance(); print('靴',P.min(0),P.max(0)); put('boot',P,F,wnear(P,3,(kd,fold(W))))
for i in(0,1):   # 長靴の すね・ひも
    zs=np.linspace(pos(f'f{i}')[2]-.015,zcut+.035,12); an_=np.linspace(-np.pi,np.pi,41); bb=BVHTree.FromPolygons([tuple(p) for p in B[:13380]],bodyF); L=[]
    for z in zs:
        f_=pos(f'f{i}'); k_=pos(f'k{i}'); c=f_+(k_-f_)*(z-f_[2])/(k_[2]-f_[2]); r=[]
        for a in an_: q=bb.ray_cast(Vector((c[0]+.2*math.sin(a),c[1]-.2*math.cos(a),z)),Vector((-math.sin(a),math.cos(a),0))); r.append(.2-q[3] if q[0] is not None and q[3]<.19 else .05)
        r=nd.gaussian_filter1d(np.array(r),2.,mode='wrap'); r[-1]=r[0]; o_=.0105+.004*(z>zs[-3])+.0012*np.sin(np.arange(41)*1.9+z*90)*.5; L.append(np.stack([c[0]+(r+o_)*np.sin(an_),c[1]-(r+o_)*np.cos(an_),np.full(41,z)],1))
    L.append(L[-1]*[1,1,1]+[0,0,.004]); L.append(c+(L[-1]-c)*[.86,.86,1]-[0,0,.012]); L=np.array(L); n_=len(L); put('boot',L.reshape(-1,3),[(a*41+b,a*41+b+1,(a+1)*41+b+1,(a+1)*41+b) for a in range(n_-1) for b in range(40)],None,(kdB,BW))
    fr=L[:12,20]; 
    for k in range(1,10):
        w_=.017; a=L[k,17]; b=L[min(k+1,11),23]; a2=L[k,23]; b2=L[min(k+1,11),17]; out_=np.array([0,-.004,0]); [cord('rub',[p*(1-t)+q*t+out_*(1+1.2*math.sin(t*3.14)) for t in np.linspace(0,1,6)],.0021,5) for p,q in((a,b),(a2,b2))]
# ---- 陰（点ごと）と 書き出し
from collections import OrderedDict
G=OrderedDict()
for n,P,F,W in PART: G.setdefault(n,[]).append((P,F,W))
obs={}
for n,L in G.items():
    o=0;Fs=[]
    for P,F,W in L: Fs.append(F+o); o+=len(P)
    P=np.concatenate([q[0] for q in L]); F=np.concatenate(Fs); W=np.concatenate([q[2] for q in L]); ob=mkobj('S_'+n,P,F); obs[n]=(ob,P,F,W); a=ob.data.color_attributes.new('ao','FLOAT_COLOR','POINT'); ob.data.color_attributes.active_color=a; print(n,len(P),len(F))
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=48; w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=.25; bpy.ops.object.select_all(action='DESELECT'); [o[0].select_set(True) for o in obs.values()]; bpy.context.view_layer.objects.active=obs['cloth'][0]; bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
out={}
for n,(o,P,F,W) in obs.items():
    q=np.zeros(len(P)*4,np.float32); o.data.color_attributes['ao'].data.foreach_get('color',q); N=np.zeros(len(P)*3); o.data.vertices.foreach_get('normal',N); si=np.argsort(-W,1)[:,:4]; sw=np.take_along_axis(W,si,1); sw/=sw.sum(1,keepdims=True); i8=(sw*255).round().astype(int); i8[:,0]+=255-i8.sum(1)
    for k,v in dict(P=P.astype('f4'),N=N.reshape(-1,3).astype('f4'),F=F.astype('u4'),A=q.reshape(-1,4)[:,0],si=si.astype('u1'),sw=i8.astype('u1')).items(): out[f'{n}|{k}']=v
np.savez(f'{S}/sol.npz',**out); json.dump(dict(bones=BN,eye=ey.tolist()),open(f'{S}/sol.json','w')); print('合計',sum(len(q[2]) for q in obs.values()))
bpy.ops.wm.save_as_mainfile(filepath=f'{S}/sol.blend',compress=False)
