# 人：MPFB(MakeHuman, CC0) の体型データ → 体。服は 体の面を ふくらませて 布の計算で しわを出す。長靴・麦わら帽子・髪。
# 出力は human.bin / human.json（骨は 向きなし・位置だけ＝ゲーム側で 足と手を 地面や藁に合わせやすい）
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import bpy, bmesh, gzip, json, math
from mathutils import Vector, noise, kdtree
M=os.environ['MPFB']; rng=np.random.default_rng(3)
v=[];vt=[];F=[];FT=[];g=''
for l in open(f'{M}/3dobjs/base.obj'):
    t=l.split()
    if not t: continue
    if t[0]=='v': v.append([float(q) for q in t[1:4]])
    elif t[0]=='vt': vt.append([float(q) for q in t[1:3]])
    elif t[0]=='g': g=t[1]
    elif t[0]=='f' and g in('body','helper-l-eye','helper-r-eye'): F.append([int(q.split('/')[0])-1 for q in t[1:]]); FT.append(g)
v=np.array(v)
def tgt(n,w):
    for l in gzip.open(f'{M}/targets/{n}.target.gz','rt'):
        t=l.split()
        if len(t)==4 and t[0][0]!='#': v[int(t[0])]+=w*np.array([float(q) for q in t[1:]])
T='macrodetails/'
tgt(T+'asian-male-young',.75); tgt(T+'asian-male-old',.25); tgt(T+'universal-male-young-averagemuscle-averageweight',.6); tgt(T+'universal-male-young-maxmuscle-averageweight',.4); tgt(T+'height/male-young-averagemuscle-averageweight-maxheight',.10)
v*=.1; VG=json.load(open(f'{M}/mesh_metadata/basemesh_vertex_groups.json'))
def cube(n): a,b=VG[n][0]; return v[a:b+1].mean(0)
gy=cube('joint-ground')[1]; v[:,1]-=min(gy,v[:13380,1].min()); print('height',v[:13380,1].max())
R=json.load(open(f'{M}/rigs/standard/rig.game_engine.json')); R=R.get('bones',R); names=[]; bones=[]
def jp(d): return cube(d['cube_name']) if d['strategy']=='CUBE' else v[d.get('vertex_indices',d.get('vertices',[0]))].mean(0)
def addb(n):
    if n in names: return
    p=R[n]['parent']
    if p: addb(p)
    names.append(n); bones.append(dict(n=n,p=names.index(p) if p else -1,h=[round(float(q),5) for q in jp(R[n]['head'])],t=[round(float(q),5) for q in jp(R[n]['tail'])]))
for n in R: addb(n)
WJ=json.load(open(f'{M}/rigs/standard/weights.game_engine.json'))['weights']; W=np.zeros((len(v),len(names)))
for n,L in WJ.items():
    for i,w in L: W[i,names.index(n)]=w
W[14598:14742,names.index('head')]=1; W/=np.maximum(W.sum(1,keepdims=True),1e-9)
B={b['n']:np.array(b['h']) for b in bones}; dom=lambda *k:W[:,[names.index(x) for x in names if any(x.startswith(q) for q in k)]].sum(1)
bpy.ops.wm.read_factory_settings(use_empty=True); COL=bpy.context.collection
def obj(name,keep,verts=None):
    fs=[f for f,t in zip(F,FT) if all(keep[i] for i in f)]; used=np.unique(np.concatenate(fs)); mp=-np.ones(len(v),int); mp[used]=np.arange(len(used)); vv=v if verts is None else verts
    me=bpy.data.meshes.new(name); me.from_pydata(vv[used].tolist(),[],[[int(mp[i]) for i in f] for f in fs]); me.update(); me.polygons.foreach_set('use_smooth',np.ones(len(fs),bool)); o=bpy.data.objects.new(name,me); COL.objects.link(o)
    for k,n in enumerate(names):
        nz=np.where(W[used,k]>1e-3)[0]
        if len(nz):
            vgp=o.vertex_groups.new(name=n)
            for i in nz: vgp.add([int(i)],float(W[used[i],k]),'REPLACE')
    return o
def act(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def apply(o):
    act(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def getm(o,uv=None,col=None):
    me=o.data; me.calc_loop_triangles(); n=len(me.vertices); V=np.zeros(n*3); me.vertices.foreach_get('co',V); N=np.zeros(n*3); me.vertices.foreach_get('normal',N); T=np.zeros(len(me.loop_triangles)*3,int); me.loop_triangles.foreach_get('vertices',T)
    w=np.zeros((n,len(names)))
    gi=[names.index(g_.name) if g_.name in names else -1 for g_ in o.vertex_groups]
    for q in me.vertices:
        for e in q.groups:
            if gi[e.group]>=0: w[q.index,gi[e.group]]=e.weight
    return V.reshape(-1,3),N.reshape(-1,3),T.reshape(-1,3),w
OUTP={}; blob=[]
def w255(ww):   # 重みの合計を ぴったり255に
    q=(ww*255).round().astype(int); q[:,0]+=255-q.sum(1); return q.astype('u1')
def out(name,V,N,T,w,uv,col):
    ix=np.argsort(-w,1)[:,:4]; ww=np.take_along_axis(w,ix,1); ww/=np.maximum(ww.sum(1,keepdims=True),1e-9); n=len(V); d=dict(n=n,t=len(T)*3)
    for k,a in(('p',V.astype('<f4')),('nr',N.astype('<f4')),('u',np.asarray(uv).astype('<f4')),('c',(np.clip(col,0,1)*255).round().astype('u1')),('si',ix.astype('u1')),('sw',w255(ww)),('i',T.astype('<u4'))):
        if k=='c': a=np.c_[a,np.full(n,255,'u1')]
        b=a.tobytes(); b+=b'\0'*(-len(b)%4); d[k]=sum(map(len,blob)); blob.append(b)
    OUTP[name]=d; print(name,n,len(T))
la=(v[:,0]*0+1).astype(bool); y=v[:,1]; ay=np.abs(v[:,0])
# 腕の どこまでが服か：ひじ〜手首の割合
def armt():
    r=np.zeros(len(v))
    for s in 'lr':
        e=B['lowerarm_'+s]; h=B['hand_'+s]; d=h-e; t=((v-e)@d)/(d@d); m=(v[:,0]>0)==(s=='l'); r=np.where(m,t,r)
    return r
at=armt(); arm=dom('lowerarm','hand','thumb','index','middle','ring','pinky'); hip=B['thigh_l'][1]; knee=B['calf_l'][1]; ank=B['foot_l'][1]; neck=B['neck_01']
isbody=np.arange(len(v))<13380
bodyc=obj('body',isbody); bodyc.modifiers.new('c','COLLISION'); bodyc.collision.thickness_outer=.004; bodyc.collision.cloth_friction=15
N0=np.zeros((len(v),3)); n_=np.zeros(len(bodyc.data.vertices)*3); bodyc.data.vertices.foreach_get('normal',n_); N0[:13380]=n_.reshape(-1,3)
from collections import defaultdict
nb=defaultdict(set)
for f in F:
    for a,b in zip(f,f[1:]+f[:1]): nb[a].add(b); nb[b].add(a)
def relax(P,mask,it,k=.5):
    P=P.copy(); ids=[i for i in np.where(mask)[0] if i<13380]; L=[np.array([j for j in nb[i] if mask[j]]) for i in ids]
    for _ in range(it): Q=P.copy(); 
    for _ in range(it):
        Q=P.copy()
        for i,l in zip(ids,L):
            if len(l)>2: Q[i]=P[i]*(1-k)+P[l].mean(0)*k
        P=Q
    return P
def garment(name,keep,off,relaxn,frames,pin,shrink,mass):
    P=v.copy(); P[:13380]=relax(v,keep&isbody,relaxn)[:13380]; P=P+N0*off[:,None]; o=obj(name,keep&isbody,P); act(o)
    pg=o.vertex_groups.new(name='PIN'); us=np.unique(np.concatenate([f for f in F if all((keep&isbody)[i] for i in f)])); 
    for k,i in enumerate(us):
        if pin[i]>0: pg.add([k],float(pin[i]),'REPLACE')
    s=o.modifiers.new('s','SUBSURF'); s.levels=1; s.subdivision_type='CATMULL_CLARK'; apply(o)
    # すそ・そで口・えりの ふちを なめらかな輪にする
    bm=bmesh.new(); bm.from_mesh(o.data); bv=[x for x in bm.verts if x.is_boundary]
    for _ in range(26):
        q={x:sum((e.other_vert(x).co for e in x.link_edges if e.is_boundary),Vector())/2 for x in bv}
        for x in bv: x.co=x.co.lerp(q[x],.5)
    ring={x:0 for x in bv}; fr=bv
    for k in range(1,4):
        nx=[]
        for x in fr:
            for e in x.link_edges:
                y_=e.other_vert(x)
                if y_ not in ring: ring[y_]=k; nx.append(y_)
        fr=nx
    for _ in range(8):
        q={x:sum((e.other_vert(x).co for e in x.link_edges),Vector())/len(x.link_edges) for x,k in ring.items() if k>0}
        for x,c in q.items(): x.co=x.co.lerp(c,.5)
    bm.to_mesh(o.data); bm.free()
    m=o.modifiers.new('cl','CLOTH'); q=m.settings; q.quality=7; q.mass=mass; q.tension_stiffness=18; q.compression_stiffness=12; q.shear_stiffness=8; q.bending_stiffness=.35; q.air_damping=2; q.vertex_group_mass='PIN'; q.shrink_min=shrink; q.shrink_max=shrink; m.collision_settings.distance_min=.004; m.collision_settings.use_self_collision=False
    sc=bpy.context.scene; sc.gravity=(0,-9.8,0); sc.frame_start=1; sc.frame_end=frames; m.point_cache.frame_end=frames
    for f in range(1,frames+1): sc.frame_set(f)
    apply(o); return o
FR=int(os.environ.get('SIM',28))
sk=(dom('spine','clavicle','upperarm')>.35)|((dom('pelvis','thigh')>.5)&(y>hip+.0-.02))|((dom('lowerarm')>.3)&(at<.42)); sk&=y<neck[1]+.035; sk&=~((dom('neck','head')>.6)&(y>neck[1]+.02))
pin=np.where((y>neck[1]-.02),1.,0)*1.; pin=np.maximum(pin,np.where((arm>.4)&(at>.34),.85,0)); pin=np.maximum(pin,.12)
soff=.013+.027*smooth(neck[1]-.25,hip+.05,y)+.006*smooth(0,.4,at)*(arm>.4)
shirt=garment('shirt',sk,soff,10,FR,pin,-.045,.22)
pk=((dom('pelvis','thigh','spine_01')>.45)&(y<hip+.10))|((dom('calf')>.3)&(y>.27)); pk&=arm<.2
pants=garment('pants',pk,.012+.012*smooth(hip,knee,y),6,FR,np.where(y>hip+.05,1.,np.where(y<.34,.9,.10)),-.05,.35)
for o,n in((shirt,'shirt'),(pants,'pants')):
    V,N,T,w=getm(o); th=np.arctan2(V[:,0],V[:,2]); 
    # 布目の座標：胴は まわり×高さ、そでは 腕にそって
    if n=='shirt':
        a=w[:,[names.index(q) for q in names if q.startswith(('upperarm','lowerarm'))]].sum(1); s=np.sign(V[:,0]); d=B['hand_l']-B['upperarm_l']; d/=np.linalg.norm(d); D=np.c_[s*d[0],np.full(len(V),d[1]),np.full(len(V),d[2])]; o0=np.c_[s*B['upperarm_l'][0],np.full(len(V),B['upperarm_l'][1]),np.full(len(V),B['upperarm_l'][2])]; q=V-o0; ta=(q*D).sum(1); r=q-D*ta[:,None]; an=np.arctan2(r[:,2],r[:,1]); uv=np.where((a>.5)[:,None],np.c_[an*.055,ta],np.c_[th*.17,V[:,1]])
    else: s=np.sign(V[:,0]); cx=np.where(V[:,1]<hip-.06,s*np.interp(V[:,1],[ank,knee,hip],[abs(B['foot_l'][0]),abs(B['calf_l'][0]),abs(B['thigh_l'][0])]),0); th=np.arctan2(V[:,0]-cx,V[:,2]); uv=np.c_[th*np.where(cx==0,.17,.085),V[:,1]]
    # よごれ・すれ：すそ／ひざ／ひじ、しわの谷を暗く
    kd=kdtree.KDTree(len(V)); [kd.insert(p,i) for i,p in enumerate(V.tolist())]; kd.balance(); cv=np.zeros(len(V))
    for i in range(len(V)): 
        L=[j for _,j,_ in kd.find_n(V[i],14)]; cv[i]=(V[L].mean(0)-V[i])@N[i]
    cv=np.clip(cv/.0022,-1,1); dirt=np.array([noise.fractal(Vector(p)*7,1,2,4) for p in V.tolist()])*.5+.4
    if n=='pants': dirt+=.7*smooth(knee+.1,knee-.03,V[:,1])
    col=np.c_[np.clip(.72-.34*cv,0,1),np.clip(dirt*.55,0,1),np.clip(-cv*.7+.1,0,1)]; out(n,V,N,T,w,uv/.36,col)
# ---- 長靴
bk=(dom('foot','ball')>.2)|((dom('calf')>.3)&(y<.42)); bk&=isbody
P=relax(v,bk,14)+N0*(.034+.004*smooth(.15,.34,y))[:,None]; bo=obj('boots',bk,P); s=bo.modifiers.new('r','REMESH'); act(bo)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.mesh.select_non_manifold(); bpy.ops.mesh.fill_holes(sides=0) if False else bpy.ops.mesh.edge_face_add(); bpy.ops.object.mode_set(mode='OBJECT')
s.mode='VOXEL'; s.voxel_size=.008; s.use_smooth_shade=True; q=bo.modifiers.new('sm','SMOOTH'); q.iterations=16; q.factor=.6; q=bo.modifiers.new('d','DISPLACE'); q.strength=-.019; q.mid_level=0; q=bo.modifiers.new('sm2','SMOOTH'); q.iterations=10; q.factor=.5; apply(bo)
V,N,T,w=getm(bo); kd=kdtree.KDTree(13380); [kd.insert(p,i) for i,p in enumerate(v[:13380].tolist())]; kd.balance(); near=lambda V:np.array([np.average(W[[j for _,j,_ in L]],axis=0,weights=[1/(d+.004) for _,_,d in L]) for L in (kd.find_n(p,5) for p in V.tolist())])
w=near(V); ff=np.maximum(0,.034-V[:,1]); V[:,1]=np.where(V[:,1]<.034,V[:,1]*.30-.004,V[:,1]); hv=V-np.c_[np.where(V[:,0]>0,1,-1)*abs(B['foot_l'][0]),V[:,1]*0,np.full(len(V),B['foot_l'][2]+.05)]; hv[:,1]=0; sole=smooth(.030,.022,V[:,1]); V+=hv/np.linalg.norm(hv,axis=1,keepdims=True)*(.006*sole)[:,None]; V[:,1]+=.010*0
th=np.arctan2(V[:,0]-np.sign(V[:,0])*abs(B['foot_l'][0]),V[:,2]); V+=N*(.0022*np.exp(-((V[:,1]-.375)/.007)**2)+.0016*np.sin(V[:,1]*150)*smooth(.10,.13,V[:,1])*smooth(.19,.15,V[:,1]))[:,None]
me=bpy.data.meshes.new('b2'); me.from_pydata(V.tolist(),[],T.tolist()); me.update(); o=bpy.data.objects.new('b2',me); COL.objects.link(o); V,N,T,_=getm(o); mud=np.clip(smooth(.15,.0,V[:,1])+.35*np.array([noise.fractal(Vector(p)*22,1,2,4) for p in V.tolist()]),0,1)
out('boots',V,N,T,w,np.c_[th*.08,V[:,1]]/.36,np.c_[np.full(len(V),.7),mud,sole])
# ---- 首に巻いた手ぬぐい（ねじれた布）
nt_=np.linspace(0,2*np.pi,140); nc=B['neck_01']+np.array([0,.028,.004]); K=22; Vt=[];
for t in nt_:
    c=nc+np.array([math.sin(t)*.077,.012*math.cos(t)*-1-.030*max(0,math.cos(t))**2,math.cos(t)*.080+.012]); nr=np.array([math.sin(t),0,math.cos(t)])
    for a in np.arange(K)/K*2*np.pi: rr=.0165*(1+.20*math.sin(a*3+t*5)+.12*math.sin(a*5-t*9)); Vt.append(c+nr*math.cos(a)*rr*.85+np.array([0,1,0])*math.sin(a)*rr*1.45)
def grid_f(n,k,wrap=True): return [[i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k] for i in range(n-1) for j in range(k if wrap else k-1)]
Ft=grid_f(140,K); o0=len(Vt)
for sd,ln in((-1,.20),(1,.155)):
    o_=len(Vt); n1,k1=26,14
    for i in range(n1):
        q=i/(n1-1); 
        for j in range(k1):
            u_=(j/(k1-1)-.5); wdt=.030+.042*q**.7; x=nc[0]+sd*(.018+.020*q)+u_*wdt; yy=nc[1]-.045-ln*q; z0=nc[2]+.094+.045*q**.6-.012*q+.007*math.sin(u_*13+sd+q*2)+.004*math.sin(u_*25); Vt.append([x,yy,z0+(.008 if sd>0 else 0)])
    Ft+=[[a+o_ for a in f] for f in grid_f(n1,k1,False)]
me=bpy.data.meshes.new('tw'); me.from_pydata([list(map(float,p)) for p in Vt],[],Ft); me.update(); [setattr(p,'use_smooth',True) for p in me.polygons]; o=bpy.data.objects.new('tw',me); COL.objects.link(o); V,N,T,_=getm(o); w=np.zeros((len(V),len(names))); w[:,names.index('spine_03')]=.72; w[:,names.index('neck_01')]=.28; w[o0:]=0; w[o0:,names.index('spine_03')]=1
uvt=np.zeros((len(V),2)); uvt[:o0]=np.c_[np.tile(np.arange(K)/K*.12,140),np.repeat(nt_*.09,K)]; uvt[o0:]=np.c_[V[o0:,0],V[o0:,1]]; out('towel',V,N,T,w,uvt/.30,np.c_[np.full(len(V),.72),np.full(len(V),.18),np.zeros(len(V))])
# ---- はだ（頭・首・ひじから先）
hk=isbody&((dom('head','neck')>.3)|((arm>.5)&(at>.22))); hk|=(np.arange(len(v))>=0)&isbody&(dom('hand','thumb','index','middle','ring','pinky')>.05); h=obj('skin',hk); s=h.modifiers.new('s','SUBSURF'); s.levels=1; apply(h); V,N,T,w=getm(h)
base=np.tile([.43,.262,.172],(len(V),1)); red=np.zeros(len(V)); nail=np.zeros(len(V)); nz=np.array([noise.fractal(Vector(p)*60,1,2,4) for p in V.tolist()])
for s in 'lr':
    for f in('thumb','index','middle','ring','pinky'):
        for k,(st,sg) in enumerate(((.85,.013),(.75,.0085),(.6,.008))): p=B[f'{f}_0{k+1}_{s}']; red=np.maximum(red,st*np.exp(-((V-p)**2).sum(1)/(sg**2)))
        b=[q for q in bones if q['n']==f'{f}_03_{s}'][0]; tip=np.array(b['t']); root=np.array(b['h']); d=(tip-root)/np.linalg.norm(tip-root)
        # 手の甲の向き＝指の付け根4つと手首の面
        hb=B['hand_'+s]; up=np.cross(B['index_01_'+s]-hb,B['pinky_01_'+s]-hb); up/=np.linalg.norm(up); 
        if up[1]<0: up=-up
        if f=='thumb': up=up*.25+np.array([0,.15,.95]); up-=d*(up@d); up/=np.linalg.norm(up)
        t=(V-root)@d/np.linalg.norm(tip-root); dd=np.linalg.norm(V-root-d*((V-root)@d)[:,None],axis=1); nail=np.maximum(nail,smooth(.35,.6,N@up)*smooth(.30,.42,t)*smooth(1.35,1.1,t)*(dd<.016)*(np.linalg.norm(V-tip,axis=1)<.03)); red=np.maximum(red,.35*np.exp(-((V-tip)**2).sum(1)/.0001))
e=B['head']; top=v[:13380,1].max(); fy=(V[:,1]-e[1])/(top-e[1]); lips=np.zeros(len(V)); mo=cube('joint-mouth'); mo[1]-=.030; lips=np.exp(-(((V[:,0]-mo[0])/.024)**2+((V[:,1]-mo[1])/.010)**2)**2)*(V[:,2]>mo[2]); red=np.maximum(red,lips*.45); red=np.maximum(red,.5*(np.abs(V[:,0])>.068)*(V[:,1]>e[1]-.05)*(w[:,names.index('head')]>.8))
base*=(1+.09*nz)[:,None]; base=base*(1-red[:,None])+red[:,None]*np.array([.46,.19,.13]); base=mix(base[None],np.broadcast_to(np.array([.58,.38,.30]),(1,len(V),3)),nail[None])[0]; beard=smooth(mo[1]+.012,mo[1]-.01,V[:,1])*smooth(mo[1]-.085,mo[1]-.05,V[:,1])*(V[:,2]>mo[2]-.09)*(1-lips)*(w[:,names.index('head')]>.5); base*=(1-.16*beard)[:,None]
kd2=kdtree.KDTree(len(V)); [kd2.insert(p,i) for i,p in enumerate(V.tolist())]; kd2.balance()
cv=np.array([(V[[j for _,j,_ in kd2.find_n(V[i],16)]].mean(0)-V[i])@N[i] for i in range(len(V))]); base*=(1-.45*np.clip(cv/.0016,0,1))[:,None]; base+=.25*nail[:,None]*0
out('skin',V,N,T,w,np.c_[V[:,0]+V[:,2]*.7,V[:,1]+V[:,2]*.4]/.10,srgb(lin(srgb(base))))
# 目
ek=np.zeros(len(v),bool); ek[14598:14742]=True; eo=obj('eyes',ek); s=eo.modifiers.new('s','SUBSURF'); s.levels=2; apply(eo); V,N,T,w=getm(eo); w[:]=0; w[:,names.index('head')]=1; c=np.where(V[:,0:1]>0,V[V[:,0]>0].mean(0)[None],V[V[:,0]<0].mean(0)[None]); r=np.hypot(V[:,0]-c[:,0],V[:,1]-c[:,1]); fr=V[:,2]>c[:,2]; col=np.tile([.80,.76,.72],(len(V),1)); col[(r<.0060)&fr]=[.10,.055,.035]; col[(r<.0026)&fr]=[.01,.01,.01]; out('eyes',V,N,T,w,V[:,:2],col)
# ---- 髪とまゆ毛（細い面を1本ずつ）
Vb=v[:13380]; hd=dom('head')[:13380]>.8; ear=cube('joint-r-eye')[1]; hc=e.copy(); hc[1]=ear+.03; eyeZ=cube('joint-l-eye')[2]
tri=[(f[0],f[1],f[2]) for f,t in zip(F,FT) if t=='body' and all(hd[i] for i in f)]+[(f[0],f[2],f[3]) for f,t in zip(F,FT) if t=='body' and len(f)==4 and all(hd[i] for i in f)]; tri=np.array(tri); A=.5*np.linalg.norm(np.cross(Vb[tri[:,1]]-Vb[tri[:,0]],Vb[tri[:,2]]-Vb[tri[:,0]]),axis=1)
def samp(n): k=rng.choice(len(tri),n,p=A/A.sum()); a,b=rng.random((2,n)); m=a+b>1; a[m],b[m]=1-a[m],1-b[m]; t=tri[k]; return Vb[t[:,0]]*(1-a-b)[:,None]+Vb[t[:,1]]*a[:,None]+Vb[t[:,2]]*b[:,None],N0[t[:,0]]
Pp,Nn=samp(70000); front=Pp[:,2]>hc[2]+.045; keep=np.where(front,Pp[:,1]>ear+.062,Pp[:,1]>mo[1]+.004+.045*smooth(-.02,.06,Pp[:,2]-hc[2])); isear=(np.abs(Pp[:,0])>.071)&(Pp[:,1]<ear+.028)&(Pp[:,1]>ear-.05); keep&=~isear; keep&=Pp[:,1]<ear+np.where(Pp[:,2]>hc[2]+.02,.058,.030); Pp,Nn=Pp[keep][:11000],Nn[keep][:11000]; L=rng.uniform(.018,.036,len(Pp)); D=Nn*.55+np.array([0,-1,-.12])*rng.uniform(.6,1.1,(len(Pp),1))+rng.normal(0,.16,(len(Pp),3))
Pb,Nb=samp(400000); eb=cube('joint-l-eye'); bx=np.abs(Pb[:,0]); by=ear+.0215+.004*np.sin((bx-.012)/.045*np.pi)-.004*smooth(.04,.06,bx); k=(bx>.013)&(bx<.057)&(np.abs(Pb[:,1]-by)<.0038*(1-.5*smooth(.03,.057,bx)))&(Pb[:,2]>hc[2]+.03); Pb,Nb=Pb[k][:420],Nb[k][:420]; Db=np.c_[np.sign(Pb[:,0])*1.,np.full(len(Pb),.25),np.full(len(Pb),-.1)]+Nb*.35; Lb=rng.uniform(.006,.010,len(Pb))
Pp=np.r_[Pp,Pb]; Nn=np.r_[Nn,Nb]; D=np.r_[D,Db]; L=np.r_[L,Lb]; D/=np.linalg.norm(D,axis=1,keepdims=True); wd=np.where(np.arange(len(Pp))<len(Pp)-len(Pb),.0010,.00035); S=np.cross(D,Nn); S/=np.maximum(np.linalg.norm(S,axis=1,keepdims=True),1e-6); n=len(Pp); P1=Pp+D*(L*.5)[:,None]+Nn*.002; P2=Pp+D*L[:,None]-Nn*(L*.12)[:,None]; V=np.stack([Pp-S*wd[:,None],Pp+S*wd[:,None],P1-S*wd[:,None]*.8,P1+S*wd[:,None]*.8,P2],1).reshape(-1,3); T=(np.array([[0,1,3],[0,3,2],[2,3,4]])[None]+np.arange(n)[:,None,None]*5).reshape(-1,3); w=np.zeros((len(V),len(names))); w[:,names.index('head')]=1; c=np.repeat(rng.uniform(.035,.085,n),5); out('hair',V,np.repeat(Nn,5,0),T,w,np.tile([0,0],(len(V),1)),np.c_[c*1.15,c*.9,c*.72])
# 頭の地はだ（髪の下が すけないように）
# ---- 麦わら帽子
seg=112; pr=[]; hr=.098; hz=hc[2]-.005; hy=ear+.052
for t in np.linspace(0,1,26): a=t*math.pi/2; pr.append((hr*.97*math.sin(a)**.62,.105*math.cos(a)**.55))
pr+= [(hr+.0+.150*t,-.004-.020*t**1.6-.0) for t in np.linspace(.02,1,40)]; pr=np.array(pr); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]
th=np.arange(seg+1)/seg*2*np.pi; Vh=[];U=[]
for (r,z),q in zip(pr,s):
    br=smooth(hr,hr+.15,r); braid=.0011*np.abs(math.sin(q/.0085*math.pi)); wob=br*(.011*np.sin(2*th+.6)+.007*np.sin(3*th+2)+.003*np.sin(7*th)); Vh.append(np.c_[r*np.sin(th)*(1-.05*br*0)*.93,z+wob+braid,r*np.cos(th)*1.10]); U.append(np.c_[th*r/.0085/6.0 if False else th*24/6.283,np.full(seg+1,q/.0085)])
Vh=np.concatenate(Vh); U=np.concatenate(U); m=seg+1; i=(np.arange(len(pr)-1)[:,None]*m+np.arange(seg)[None]).ravel(); T=np.r_[np.c_[i,i+m,i+m+1],np.c_[i,i+m+1,i+1]]; ti=-.13; Vh=np.c_[Vh[:,0],Vh[:,1]*math.cos(ti)-Vh[:,2]*math.sin(ti)*-1*-1,Vh[:,2]*math.cos(ti)+Vh[:,1]*math.sin(ti)]+[hc[0],hy,hz]
# うら面も作る
me=bpy.data.meshes.new('hat'); me.from_pydata(Vh.tolist(),[],T.tolist()); me.update(); o=bpy.data.objects.new('hat',me); COL.objects.link(o); V,N,T2,_=getm(o); V=np.r_[V,V-N*.0022]; Nn=np.r_[N,-N]; T3=np.r_[T2,T2[:,::-1]+len(N)]; w=np.zeros((len(V),len(names))); w[:,names.index('head')]=1; sv=np.repeat(s,m); band=((sv>s[25]-.036)&(sv<s[25]+.001)).astype(float); fr=smooth(s[-1]-.012,s[-1],sv); tn=np.array([noise.fractal(Vector(p)*16,1,2,3) for p in V.tolist()]); out('hat',V,Nn,T3,w,np.r_[U,U],np.c_[np.clip(.66+.18*tn,0,1),np.r_[band,band*0],np.r_[fr,fr]])
open(f'{OUT}/human.bin','wb').write(b''.join(blob)); json.dump(dict(bones=bones,parts=OUTP,height=float(top),eye=[float(q) for q in (cube('joint-l-eye')+cube('joint-r-eye'))/2]),open(f'{OUT}/human.json','w')); print('human done',sum(map(len,blob))/1e6)
