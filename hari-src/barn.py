# 納屋：板・はり・石の1つずつを形で作る。布は Blender の布の計算で たらす。最後に光の回りこみを焼く
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import bpy, math
from mathutils import noise, Vector
rng=np.random.default_rng(77)
PARTS={}   # 材質 → [ (V,F,uv0,isl,col) ]  isl=(焼きこみ用のたいらな座標[m], F の角ごと)
def add(mat,V,F,uv,l,col): PARTS.setdefault(mat,[]).append((np.asarray(V,float),np.asarray(F,int),np.asarray(uv,float),np.asarray(l,float),np.asarray(col,float)))
def rot_to(d,up=(0,0,1)):
    d=np.asarray(d,float); d/=np.linalg.norm(d); u=np.asarray(up,float); a=np.cross(u,d)
    if np.linalg.norm(a)<1e-4: a=np.cross([1,0,0],d)
    a/=np.linalg.norm(a); return a,np.cross(d,a),d
def box(mat,p0,p1,w,t,up=(0,0,1),inner=None,bev=.006,warp=.006,sag=0,seg=None,tone=None,us=1.0,vs=2.0,wear=1,rough=0,lw=1.):
    """p0→p1 の角材・板。w=よこはば（up×向き）, t=あつみ（up側）。inner=内がわの向き（外がわの面は 焼きこみを小さく）"""
    p0=np.asarray(p0,float); p1=np.asarray(p1,float); L=np.linalg.norm(p1-p0); a,b,d=rot_to(p1-p0,up)
    seg=seg or max(2,int(L/.32)); hw,ht=w/2,t/2; e=min(bev,hw*.6,ht*.6)
    cs=np.array([[-hw+e,-ht],[hw-e,-ht],[hw,-ht+e],[hw,ht-e],[hw-e,ht],[-hw+e,ht],[-hw,ht-e],[-hw,-ht+e]]); n=8
    s=np.linspace(0,L,seg+1); ph=rng.uniform(0,6.28,6)
    wx=warp*(np.sin(s*1.7+ph[0])+.5*np.sin(s*4.1+ph[1])); wy=warp*(np.sin(s*1.3+ph[2])+.5*np.sin(s*3.7+ph[3])); tw=rng.normal(0,.35*warp/max(w,.05))*(s/L-.5)*2
    c=cs[None]*np.ones((seg+1,1,1)); c=c+rng.normal(0,1,(seg+1,n,2))*(rough+.0009); ct,st=np.cos(tw)[:,None],np.sin(tw)[:,None]
    cx=c[...,0]*ct-c[...,1]*st+wx[:,None]; cy=c[...,0]*st+c[...,1]*ct+wy[:,None]-sag*4*((s/L)*(1-s/L))[:,None]
    ends=np.zeros((seg+1,n)); ends[0]=rng.normal(0,.004,n); ends[-1]=rng.normal(0,.004,n)
    V=(p0+d*s[:,None])[:,None]+a*cx[...,None]+b*cy[...,None]+d*ends[...,None]; V=V.reshape(-1,3)
    i=np.arange(seg)[:,None]*n; j=np.arange(n)[None]; j2=(j+1)%n; F=np.stack([i+j,i+j2,i+n+j2,i+n+j],-1).reshape(-1,4)
    el=np.linalg.norm(np.roll(cs,-1,0)-cs,axis=1); wt=np.ones(n)
    if inner is not None:
        for q in range(n):
            m=np.roll(cs,-1,0)[q]-cs[q]; nr=a*m[1]-b*m[0]; nr=nr/np.linalg.norm(nr); wt[q]=1. if np.dot(nr,inner)>.5 else .12
    P=np.r_[0,np.cumsum(el)]; Q=np.r_[0,np.cumsum(el*wt)]; ou,ov=rng.random(2); flip=rng.choice([-1,1])
    jj=np.tile(np.arange(n),seg); ii=np.repeat(np.arange(seg),n)
    uv=np.stack([np.c_[(P[jj+a_])/us+ou,flip*s[ii+b_]/vs+ov] for a_,b_ in((0,0),(1,0),(1,1),(0,1))],1); l=np.stack([np.c_[Q[jj+a_],s[ii+b_]] for a_,b_ in((0,0),(1,0),(1,1),(0,1))],1)*lw
    if mat=='plank':   # 絵には 板が8枚ならんでいる。1枚をえらび、広い面を その中におさめる（つぎ目を またがない）
        A_=1 if hw<ht else 0; hh=max(hw,ht); X_=cs[:,A_]; th=2*min(hw,ht); sc=min(1/2.0,.115/max(hh,1e-6)); un=np.zeros((n,2))
        for q in range(n):
            q2=(q+1)%n; un[q]=X_[q],X_[q2]
            if abs(X_[q2]-X_[q])<hh*.6: m_=np.sign(X_[q]+X_[q2]); un[q]=m_*(hh-th*(.5+.5*cs[q,1-A_]/min(hw,ht))),m_*(hh-th*(.5+.5*cs[q2,1-A_]/min(hw,ht)))
        k_=(int(ou*8)+.5)/8; uu=k_+flip*un*sc
        uv[:,0,0]=uu[jj,0]; uv[:,1,0]=uu[jj,1]; uv[:,2,0]=uu[jj,1]; uv[:,3,0]=uu[jj,0]
    tn=rng.uniform(.72,1.12) if tone is None else tone
    col=np.zeros((len(V),3)); col[:,0]=tn/1.5; col[:,1]=np.clip(rng.normal(.45,.25,len(V)),0,1)*wear
    add(mat,V,F,uv,l,col)
    # 木口（はし）
    for k,sg in((0,-1),(seg,1)):
        vv=V[k*n:k*n+n]; f=np.arange(n) if sg>0 else np.arange(n)[::-1]; u2=cs[f]
        F2=np.array([[f[0],f[1],f[2],f[3]],[f[0],f[3],f[4],f[7]],[f[4],f[5],f[6],f[7]]]); 
        add(mat,vv,F2,(cs[F2]*([.5,.5] if mat=='plank' else [1/us,.5/us])*(min(1,.2/max(w,t)) if mat=='plank' else 1)+[(int(ou*8)+.5)/8 if mat=='plank' else ou+.3,ov]),(cs[F2]-cs.min(0))*.4*lw+[0,0],np.c_[np.full(n,tn*.62/1.5),np.full(n,.2),np.zeros(n)])
def bpy_obj(mat,o,uscale,tone=1.,moss=0,wear=.3,lw=1.,uvmode='smart'):
    """Blender で作った形を 取りこむ"""
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); o2=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o2)
    bpy.ops.object.select_all(action='DESELECT'); o2.select_set(True); bpy.context.view_layer.objects.active=o2
    while me.uv_layers: me.uv_layers.remove(me.uv_layers[0])
    me.uv_layers.new(name='a'); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.quads_convert_to_tris(); bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.01); bpy.ops.object.mode_set(mode='OBJECT')
    n=len(me.vertices); V=np.zeros(n*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3); F=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',F); F=F.reshape(-1,3)
    l=np.zeros(len(me.loops)*2); me.uv_layers[0].data.foreach_get('uv',l); l=l.reshape(-1,3,2)
    e1=V[F[:,1]]-V[F[:,0]]; e2=V[F[:,2]]-V[F[:,0]]; A=.5*np.linalg.norm(np.cross(e1,e2),axis=1).sum(); u1=l[:,1]-l[:,0]; u2=l[:,2]-l[:,0]; B=.5*np.abs(u1[:,0]*u2[:,1]-u1[:,1]*u2[:,0]).sum(); s=math.sqrt(A/max(B,1e-9))
    col=np.zeros((n,3)); col[:,0]=tone/1.5; col[:,1]=wear; col[:,2]=moss
    add(mat,V,F,l*s/uscale+rng.random(2),l*s*lw,col)
    bpy.data.objects.remove(o2); bpy.data.objects.remove(o)
def lathe(prof,seg=40):
    pr=np.asarray(prof,float); th=np.arange(seg)/seg*2*np.pi; V=np.stack([pr[:,None,0]*np.cos(th),pr[:,None,0]*np.sin(th),np.broadcast_to(pr[:,None,1],(len(pr),seg))],-1).reshape(-1,3)
    i=np.arange(len(pr)-1)[:,None]*seg; j=np.arange(seg)[None]; F=np.stack([i+j,i+(j+1)%seg,i+seg+(j+1)%seg,i+seg+j],-1).reshape(-1,4); return V,F
def mk(V,F,loc=(0,0,0),rot=(0,0,0),smooth_=True):
    m=bpy.data.meshes.new('m'); m.from_pydata(np.asarray(V).tolist(),[],np.asarray(F).tolist()); m.update()
    for p in m.polygons: p.use_smooth=smooth_
    o=bpy.data.objects.new('o',m); o.location=loc; o.rotation_euler=rot; bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); return o
def tube(pts,r,sides=8,closed=False):
    pts=np.asarray(pts,float); n=len(pts); T=np.gradient(pts,axis=0) if not closed else np.roll(pts,-1,0)-np.roll(pts,1,0); T/=np.linalg.norm(T,axis=1,keepdims=True); ref=np.array([.13,.21,.97]); A=np.cross(T,ref); A/=np.linalg.norm(A,axis=1,keepdims=True); B=np.cross(T,A); th=np.arange(sides)/sides*2*np.pi; r=np.broadcast_to(r,(n,))
    V=(pts[:,None]+(A[:,None]*np.cos(th)[None,:,None]+B[:,None]*np.sin(th)[None,:,None])*r[:,None,None]).reshape(-1,3); m=n if closed else n-1; i=np.arange(m)[:,None]; j=np.arange(sides)[None]; k=(i+1)%n
    return V,np.stack([i*sides+j,i*sides+(j+1)%sides,k*sides+(j+1)%sides,k*sides+j],-1).reshape(-1,4)
bpy.ops.wm.read_factory_settings(use_empty=True)
W,D,EAVE,RIDGE=5.,6.5,3.35,6.0
roofz=lambda x: EAVE+(RIDGE-EAVE)*(1-abs(x)/W)
# ---- かべの板
def wall(ax,sgn):
    span=D if ax=='x' else W; u=-span
    while u<span:
        w=rng.uniform(.15,.235); g=rng.choice([.0008,.003,.006,.011],p=[.5,.26,.17,.07]); c=u+w/2
        if c>span: break
        top=(EAVE+.02) if ax=='x' else roofz(c)-.03; bot=.40+rng.uniform(-.02,.03); segs=[(bot,top)]
        if ax=='x' and sgn>0 and 1.55<c<3.05: segs=[(bot,1.28),(2.42,top)]
        if ax=='y' and sgn<0 and abs(c)<1.62: segs=[(2.98,top)]
        if rng.random()<.05 and len(segs)==1: segs=[(bot+rng.uniform(.05,.3),top)]   # 下が くさって短い
        for a,b in segs:
            j=rng.normal(0,.006); o=sgn*(W if ax=='x' else D)+j; n=np.array([-sgn,0,0]) if ax=='x' else np.array([0,-sgn,0])
            f=(lambda z:(o,c+rng.normal(0,.003),z)) if ax=='x' else (lambda z:(c+rng.normal(0,.003),o,z))
            box('plank',f(a),f(b),w,.026,up=n,inner=n,bev=.004,warp=.005)
        u+=w+g
for s in(1,-1): wall('x',s); wall('y',s)
# ---- 骨組み
ys=np.linspace(-D+.16,D-.16,6)
for y in ys:
    for s in(1,-1):
        box('beam',(s*(W-.15),y,.0),(s*(W-.15),y,EAVE),.20,.20,up=(1,0,0),bev=.014,warp=.004,rough=.0025)
        box('beam',(s*(W+.12),y,EAVE-.02),(0,y,RIDGE-.02),.12,.17,bev=.012,warp=.005,rough=.002)
        box('beam',(s*(W-.2),y,EAVE-1.0),(s*(W-1.15),y,EAVE-.1),.11,.11,up=(0,1,0),bev=.012,rough=.002)
        if y<D-.5: box('beam',(s*(W-.16),y+.1,EAVE-.75),(s*(W-.16),y+.85,EAVE-.08),.10,.10,up=(1,0,0),bev=.01,rough=.002)
    box('beam',(-W+.05,y,EAVE-.02),(W-.05,y,EAVE-.02),.18,.22,bev=.014,sag=.03,rough=.0025)
    box('beam',(0,y,EAVE+.08),(0,y,RIDGE-.12),.15,.15,up=(1,0,0),bev=.012,rough=.002)
for s in(1,-1):
    box('beam',(s*(W-.15),-D,EAVE+.09),(s*(W-.15),D,EAVE+.09),.20,.16,bev=.014,rough=.002)
    box('beam',(s*(W-.09),-D+.2,1.12),(s*(W-.09),D-.2,1.12) if s<0 else (s*(W-.09),1.45,1.12),.09,.12,bev=.01,rough=.002)
    box('beam',(s*2.55,-D,4.60),(s*2.55,D,4.60),.13,.15,bev=.012,rough=.002)
box('beam',(W-.09,3.15,1.12),(W-.09,D-.2,1.12),.09,.12,bev=.01)
box('beam',(0,-D,RIDGE-.1),(0,D,RIDGE-.1),.13,.20,bev=.012,rough=.002)
# ---- 屋根板（ところどころ すき間）
for s in(1,-1):
    sl=math.hypot(W+.35,(RIDGE-EAVE)*(W+.35)/W); u=0; N=np.array([s*(RIDGE-EAVE)/W,0,1.]); N/=np.linalg.norm(N)
    while u<sl-.05:
        w=rng.uniform(.17,.25); t=(u+w/2)/sl; x=s*(W+.35)*(1-t); z=EAVE-(RIDGE-EAVE)*.35/W+(RIDGE-EAVE)*(W+.35)/W*t+.10; m=rng.uniform(-3,3)
        Hx=s>0 and 2.0<x<4.45
        if Hx: e1=-2.75+rng.uniform(-.28,.22); e2=-.05+rng.uniform(-.22,.30); L_=[(-D-.3,e1),(e2,max(m,1.2)-.003),(max(m,1.2)+.003,D+.3)]
        else: L_=[(-D-.3,m-.003),(m+.003,D+.3)]
        for a,b in L_: box('plank',(x,a,z),(x,b,z),w,.024,up=-N,inner=-N,bev=.004,warp=.005,tone=rng.uniform(.5,.8),seg=12)
        u+=w+rng.choice([.001,.004,.011],p=[.72,.2,.08])
for p0,p1 in(((2.75,-2.9,.05),(3.6,-1.55,.09)),((3.35,-2.75,.03),(3.05,-1.75,.12)),((3.75,-2.35,.03),(2.95,-1.95,.16))): box('plank',p0,p1,.19,.024,bev=.004,warp=.004,tone=.75)
# ---- 窓・戸
for y in(1.52,3.08): box('beam',(W-.03,y,1.2),(W-.03,y,2.5),.11,.09,up=(1,0,0),bev=.008,lw=1.5)
for z in(1.24,2.46): box('beam',(W-.04,1.46,z),(W-.04,3.14,z),.14,.08,bev=.008,lw=1.5)
box('beam',(W-.02,2.3,1.28),(W-.02,2.3,2.42),.035,.04,up=(1,0,0),bev=.004); box('beam',(W-.02,1.56,1.86),(W-.02,3.04,1.86),.035,.04,bev=.004)
for x in(-1.66,1.66): box('beam',(x,-D+.02,0),(x,-D+.02,3.0),.16,.15,up=(0,1,0),bev=.012,rough=.002)
box('beam',(-1.8,-D+.02,3.02),(1.8,-D+.02,3.02),.16,.18,bev=.012,rough=.002)
def door(hx,ang,s):
    d=np.array([math.cos(ang),math.sin(ang),0]); nr=np.array([-d[1],d[0],0]); o=np.array([hx,-D-.06,0])
    for i in range(8): c=o+d*(.10+i*.195); box('plank',c+[0,0,.06],c+[0,0,2.86],.187,.03,up=nr,bev=.004)
    for z in(.35,1.45,2.55): box('plank',o+d*.03+nr*.03*s+[0,0,z],o+d*1.56+nr*.03*s+[0,0,z],.15,.03,up=nr,bev=.005) if 0 else box('plank',o+d*.03+nr*.032*s+[0,0,z],o+d*1.56+nr*.032*s+[0,0,z],.03,.15,bev=.005)
door(-1.58,math.radians(-118),1); door(1.58,math.radians(-52),-1)
# ---- 石の土台
import bmesh
def stone(c,s,moss):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=5,use_grid_fill=True); sd=Vector(rng.uniform(-50,50,3).tolist())
    for v in bm.verts:
        p=v.co.copy(); q=Vector([math.copysign(abs(t*2)**.86/2,t) if t else 0 for t in p]); sph=p.normalized()*.60; q=q.lerp(sph,.34); q=Vector((q.x*s[0],q.y*s[1],q.z*s[2])); q+=p.normalized()*(noise.fractal(q*7+sd,1,2,4)*.028); v.co=q+Vector(c)
    me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); [setattr(p,'use_smooth',True) for p in me.polygons]
    o=bpy.data.objects.new('s',me); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); bpy_obj('stone',o,.9,tone=rng.uniform(.72,1.15),moss=moss,lw=.55)
def footing(a,b,nr):
    a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);d=(b-a)/L
    for row,(z,h) in enumerate(((.10,.25),(.315,.20))):
        u=-.1*row
        while u<L: w=rng.uniform(.26,.52); c=a+d*(u+w/2)+[0,0,z]+np.array(nr)*rng.uniform(-.02,.03); sz=[w*1.04,.30,h*1.12] if abs(d[0])>.5 else [.30,w*1.04,h*1.12]; stone(c,sz,rng.uniform(.25,1)*(1 if row==0 else .55)); u+=w
footing((-W,-D,0),(-W,D,0),(1,0,0)); footing((W,-D,0),(W,D,0),(-1,0,0)); footing((-W,D,0),(W,D,0),(0,-1,0)); footing((-W,-D,0),(-1.75,-D,0),(0,1,0)); footing((1.75,-D,0),(W,-D,0),(0,1,0))
# ---- 二階（干し草置き場）
LZ=2.72
for x in np.arange(-4.6,4.7,.92): box('beam',(x,3.35,LZ-.10),(x,D-.05,LZ-.10),.09,.15,bev=.01,rough=.0015)
box('beam',(-W+.1,3.3,LZ-.12),(W-.1,3.3,LZ-.12),.17,.20,bev=.014,sag=.02,rough=.0025)
y=3.25
while y<D-.05: w=rng.uniform(.17,.24); box('plank',(-W+.08,y+w/2,LZ),(W-.08,y+w/2,LZ),w,.032,bev=.005,warp=.004,seg=24); y+=w+rng.choice([.003,.008])
for x in(-1.7,1.7): box('beam',(x,3.32,0),(x,3.32,LZ-.2),.17,.17,up=(1,0,0),bev=.014,rough=.0025)
# はしご
lx=-3.15
for s in(-.23,.23): box('beam',(lx+s,2.55,0),(lx+s,3.27,3.35),.05,.075,up=(0,1,0),bev=.01,tone=.95)
for k in range(9): z=.32+k*.32; yy=2.55+.72*z/3.35; box('beam',(lx-.24,yy,z),(lx+.24,yy,z),.036,.042,bev=.012,tone=1.1)
# ---- 小物
def crate(c,s,a):
    c=np.array(c,float); R=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]); sx,sy,sz=s; T=lambda *p: c+R@np.array(p,float); up=R@np.array([0,1.,0]); ur=R@np.array([1.,0,0])
    n=max(2,int(sz/.115)); h=sz/n
    for i in range(n):
        z=h*(i+.5)
        for t in(-1,1): box('plank',T(-sx/2,t*sy/2,z),T(sx/2,t*sy/2,z),.014,h-.008,bev=.003,warp=.0015,lw=1.4); box('plank',T(t*sx/2,-sy/2,z),T(t*sx/2,sy/2,z),.014,h-.008,bev=.003,warp=.0015,lw=1.4)
    for p in(-1,1):
        for q in(-1,1): box('beam',T(p*(sx/2-.03),q*(sy/2-.03),0),T(p*(sx/2-.03),q*(sy/2-.03),sz),.04,.04,up=up,bev=.004)
    m=max(3,int(sy/.12)); w=sy/m
    for i in range(m): box('plank',T(-sx/2,-sy/2+w*(i+.5),.02),T(sx/2,-sy/2+w*(i+.5),.02),w-.006,.014,bev=.003)
    return T
crate((3.75,3.95,0),(.85,.62,.52),.12); crate((3.95,-.75,0),(.72,.55,.45),-.2); crate((3.9,-.72,.46),(.55,.45,.34),.25)
def barrel(c,h=.86,r=.27,tone=.85):
    n=18
    for i in range(n):
        a=i/n*2*math.pi; seg=10; z=np.linspace(0,h,seg+1); rr=r*(1+.17*np.sin(np.pi*z/h)); w=2*math.pi/n*.992; V=[];
        for zz,q in zip(z,rr):
            for da,dr in((-w/2,0),(-w/2*.93,.004),(0,.006),(w/2*.93,.004),(w/2,0),(w/2,-.02),(-w/2,-.02)): V.append([ (q+dr)*math.cos(a+da),(q+dr)*math.sin(a+da),zz])
        V=np.array(V)+rng.normal(0,.0005,(len(V),3)); m=7; ii=np.arange(seg)[:,None]*m; j=np.arange(m)[None]; F=np.stack([ii+j,ii+(j+1)%m,ii+m+(j+1)%m,ii+m+j],-1).reshape(-1,4); V=V+np.array(c)
        us=np.linspace(0,w*r*1.1,m); jj=np.tile(np.arange(m),seg); kk=np.repeat(np.arange(seg),m); per=np.r_[0,.02,.05,.08,.10,.12,.22,.24]
        uv=np.stack([np.c_[per[jj+p]+i*.137,z[kk+q]/2.0+i*.31] for p,q in((0,0),(1,0),(1,1),(0,1))],1); l=np.stack([np.c_[per[jj+p],z[kk+q]] for p,q in((0,0),(1,0),(1,1),(0,1))],1)
        add('beam',V,F,uv,l,np.c_[np.full(len(V),rng.uniform(.8,1.1)*tone/1.5),np.full(len(V),.5),np.zeros(len(V))])
    for z in(.07,.25,h-.25,h-.07): rz=r*(1+.17*math.sin(math.pi*z/h))+.0075; V,F=lathe([(rz-.002,-.02),(rz+.002,-.02),(rz+.002,.02),(rz-.002,.02)],36); bpy_obj('metal',mk(V+[0,0,z],F,c),.6)
    V,F=lathe([(0,h-.03),(r*.99,h-.03)],24); bpy_obj('beam',mk(V,F,c),1.2,tone=.7)
# あかりを つるす 釘
V,F=tube([(1.7,3.25,1.893),(1.7,3.19,1.890),(1.7,3.14,1.886),(1.7,3.118,1.892),(1.7,3.108,1.905)],.004); bpy_obj('metal',mk(V,F),.5)
# フォーク（干し草用）
def fork(loc,rot):
    pts=np.array([[0,0,z] for z in np.linspace(.28,1.62,16)])+np.c_[.006*np.sin(np.linspace(0,5,16)),.004*np.cos(np.linspace(0,6,16)),np.zeros(16)]; V,F=tube(pts,np.linspace(.0155,.0175,16),10); bpy_obj('beam',mk(V,F,loc,rot),1.2,tone=1.35,wear=.8)
    for x in(-.085,-.028,.028,.085):
        s=np.linspace(0,1,16); V,F=tube(np.c_[x*np.minimum(1,s*3.2)**.6,.05*np.sin(s*2.6),.30-.33*s],.0052*(1-.7*s**3)); bpy_obj('metal',mk(V,F,loc,rot),.5)
    V,F=tube(np.array([[0,0,.27],[0,0,.42]]),[.0195,.0185],12); bpy_obj('metal',mk(V,F,loc,rot),.5)
fork((-4.72,-1.65,.03),(0,-.13,1.45))
# 車輪
def wheel(loc,rot,R=.52):
    V,F=lathe([(R-.07,-.028),(R,-.030),(R,.030),(R-.07,.028),(R-.07,-.028)],56); bpy_obj('beam',mk(V,F,loc,rot),1.2,tone=.8); V,F=lathe([(R+.001,-.032),(R+.009,-.032),(R+.009,.032),(R+.001,.032)],56); bpy_obj('metal',mk(V,F,loc,rot),.6); V,F=lathe([(0,-.10),(.055,-.10),(.075,-.05),(.082,0),(.075,.05),(.055,.10),(0,.10)],24); bpy_obj('beam',mk(V,F,loc,rot),1.,tone=.7)
    for k in range(12): a=k/12*2*math.pi; V,F=tube(np.array([[math.cos(a)*q,math.sin(a)*q,0] for q in np.linspace(.07,R-.05,8)]),np.array([.022,.019,.016,.015,.015,.016,.018,.021]),8); bpy_obj('beam',mk(V,F,loc,rot),1.2,tone=.85)
wheel((-4.62,-3.1,.55),(0,math.pi/2-.20,0))
# なわ
t=np.linspace(0,2*np.pi*5.5,240); rr=.135+.012*np.sin(t*.7); V,F=tube(np.c_[.02+.012*np.sin(t*1.3)+.005*(t/6),rr*np.cos(t),rr*1.25*np.sin(t)],.0095,7); bpy_obj('rope',mk(V,F,(-4.93,.05,1.60)),.25,tone=1.)
# ひづめ
def shoe(loc,rot): t=np.linspace(-2.35,2.35,40); V,F=tube(np.c_[.055*np.sin(t)*(1-.10*(np.abs(t)>1.7)),.064*np.cos(t),0*t],.0085,8); V[:,2]*=.5; bpy_obj('metal',mk(V,F,loc,rot),.5)
shoe((0,-D+.13,3.02),(math.pi/2,0,0))
# 作業台
for i in range(4): box('plank',(4.05+i*.205,-4.9,.86),(4.05+i*.205,-2.6,.86),.197,.05,bev=.008,tone=.95)
for x in(4.05,4.62):
    for y in(-4.75,-2.75): box('beam',(x,y,0),(x,y,.83),.09,.09,up=(1,0,0),bev=.01)
box('beam',(4.05,-4.8,.70),(4.05,-2.7,.70),.05,.12,bev=.008); box('plank',(4.32,-4.8,.22),(4.32,-2.7,.22),.55,.025,bev=.005)
# 干し草の束
def bale(c,a,s=(.92,.46,.38)):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=13,use_grid_fill=True); sd=Vector(rng.uniform(-50,50,3).tolist())
    for v in bm.verts:
        p=v.co; q=Vector((p.x*s[0],p.y*s[1],p.z*s[2])); r=Vector((abs(p.x)*2,abs(p.y)*2,abs(p.z)*2)); k=max(0,r.x+r.y+r.z-1.85)*.03; q*=1-k*2.2; sq=sum(math.exp(-((q.x-xx)/.03)**2) for xx in(-.2,.2)); q.y*=1-.055*sq; q.z*=1-.055*sq; q+=p.normalized()*(noise.fractal(q*9+sd,1,2,4)*.022); v.co=q
    me=bpy.data.meshes.new('s'); bm.to_mesh(me); bm.free(); [setattr(p,'use_smooth',True) for p in me.polygons]
    ca,sa=math.cos(a),math.sin(a); o=bpy.data.objects.new('s',me); o.location=(c[0],c[1],c[2]+s[2]/2); o.rotation_euler=(0,0,a); bpy.context.collection.objects.link(o); bpy.context.view_layer.update(); bpy_obj('hay',o,1.0,tone=rng.uniform(.8,1.05),lw=.8)
    for xx in(-.2,.2): t=np.linspace(0,2*np.pi,48,endpoint=False); sg=lambda v:np.sign(v)*np.abs(v)**.35; V,F=tube(np.c_[np.full(48,xx),s[1]/2*.99*sg(np.cos(t)),s[2]/2*.99*sg(np.sin(t))],.0035,6,True); bpy_obj('rope',mk(V,F,(c[0],c[1],c[2]+s[2]/2),(0,0,a)),.25,tone=.9)
    # はみ出した藁
    n=330; f=rng.integers(0,5,n); q=rng.uniform(-.5,.5,(n,3)); nr=np.zeros((n,3))
    for i in range(n): ax,sg=((2,1),(1,1),(1,-1),(0,1),(0,-1))[f[i]]; q[i,ax]=sg*.485; nr[i,ax]=sg
    P=q*np.array(s); Dn=rng.normal(0,1,(n,3))*[1.6,.8,.6]+nr*rng.uniform(.0,1.1,(n,1)); V,F,idx,tt,aa=straws(P,Dn,rng.uniform(.05,.19,n),rng.uniform(.0012,.0022,n),rng,seg=3,sides=4,flat=np.full(n,.6)); R=np.array([[ca,-sa,0],[sa,ca,0],[0,0,1]]); V=V@R.T+[c[0],c[1],c[2]+s[2]/2]
    k=np.arange(len(F)); uv=np.stack([np.c_[aa[F[:,i]],tt[F[:,i]]+.5] for i in range(4)],1); l=np.zeros((len(F),4,2)); l[...,0]=(idx[F]%20)*.012; l[...,1]=(idx[F]//20)*.012
    tn=rng.uniform(.7,1.2,n)[idx]; add('straw',V,F,uv,l+rng.uniform(0,.004,(len(F),4,2)),np.c_[tn/1.5,np.zeros(len(V)),np.zeros(len(V))])
for c,a in(((-3.9,4.4,0),.05),((-2.9,4.5,0),-.08),((-3.9,4.95,0),.0),((-3.4,4.55,.38),.1),((-4.35,-4.9,0),1.5),((-3.85,-4.8,0),1.62),((-4.1,-4.85,.38),1.45),((3.3,-5.5,0),.1),((-2.6,4.2,LZ+.02),.2),((-1.5,4.6,LZ+.02),-.1),((-2.1,4.45,LZ+.40),.05),((1.2,5.1,LZ+.02),.4),((2.6,4.5,LZ+.02),-.3),((3.7,5.0,LZ+.02),.1),((3.2,4.8,LZ+.40),.0)): bale(c,a)
# ---- 布：Blender の布の計算
def sim(objs,cols,frames):
    sc=bpy.context.scene; sc.frame_start=1; sc.frame_end=frames
    for c in cols: c.modifiers.new('c','COLLISION'); c.collision.thickness_outer=.008; c.collision.cloth_friction=25
    for f in range(1,frames+1): sc.frame_set(f); print('f',f,flush=True)
def plane(sx,sy,nx,ny,loc,rot=(0,0,0)):
    g=np.stack(np.meshgrid(np.linspace(-sx/2,sx/2,nx),np.linspace(-sy/2,sy/2,ny)),-1).reshape(-1,2); V=np.c_[g,rng.normal(0,.002,len(g))]; i=(np.arange(ny-1)[:,None]*nx+np.arange(nx-1)[None]).ravel(); return mk(V,np.c_[i,i+1,i+nx+1,i+nx],loc,rot)
def blk(c,s,a=0): bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=(0,0,a)); o=bpy.context.object; o.scale=s; bpy.ops.object.transform_apply(scale=True,location=False,rotation=False); return o
gnd=blk((0,0,-.5),(30,30,1)); cr=blk((3.75,3.95,.27),(.88,.65,.54),.12)
bl=plane(1.35,1.15,54,46,(3.62,3.80,.62),(0,0,.35)); m=bl.modifiers.new('cl','CLOTH'); cs=m.settings; cs.quality=5; cs.mass=.35; cs.bending_stiffness=1.2; cs.tension_stiffness=20; cs.air_damping=2; m.collision_settings.use_self_collision=True; m.collision_settings.self_distance_min=.006; m.collision_settings.distance_min=.006
def sack(c,r,tilt=0,s=(.62,.44,.23)):
    N=44; g=np.linspace(-1,1,N); X,Y=np.meshgrid(g,g); sd=rng.uniform(-50,50,3); V=[];F=[]
    for sg in(1,-1):
        e=np.clip(1-np.abs(X)**3.2,0,1)**.5*np.clip(1-np.abs(Y)**3.2,0,1)**.5; z=sg*e*(1 if sg>0 else .55)
        x=X*(1-.10*(1-np.abs(Y)**2)*np.abs(X)**6*-1)*(1+.05*np.abs(Y)**4); y=Y*(1+.05*np.abs(X)**4)
        for q in range(N*N):
            px,py,pz=x.flat[q]*s[0]/2,y.flat[q]*s[1]/2,z.flat[q]*s[2]/2; ed=max(abs(X.flat[q]),abs(Y.flat[q])); w=noise.fractal(Vector((px*4+sd[0],py*4+sd[1],sg*3+sd[2])),1,2,4)*.020+noise.noise(Vector((px*26*(1+2*abs(Y.flat[q])**3),py*9,sd[0])))*.010*ed**2+noise.noise(Vector((px*9,py*26,sd[1])))*.008*ed**2
            V.append((px,py,pz*(1-.25*math.exp(-((px-.05)/.09)**2)*(sg>0))+sg*w*min(1,e.flat[q]*2)))
        o=len(V)-N*N
        for j in range(N-1):
            for i in range(N-1): k=o+j*N+i; f=[k,k+1,k+N+1,k+N]; F.append(f if sg>0 else f[::-1])
    bpy_obj('cloth_sack',mk(V,F,c,(tilt,0,r)),.32,tone=rng.uniform(.85,1.05),lw=1.2)
    # 口の ぬい目と 耳
    t=np.linspace(-1,1,60); V,F=tube(np.c_[np.full(60,s[0]/2*.99),t*s[1]/2*.98,.006*np.sin(t*40)],.006,6); bpy_obj('rope',mk(V,F,c,(tilt,0,r)),.25)
for c,r,t in(((-1.0,5.3,.10),.2,0),((-.40,5.42,.10),-.3,0),((-.70,5.35,.29),.12,.05),((4.25,-5.65,.10),.5,0)): sack(c,r,t)
sim([],[gnd,cr],int(os.environ.get('SIM','45')))
sol=bl.modifiers.new('s','SOLIDIFY'); sol.thickness=.006; bpy_obj('cloth_red',bl,.5,tone=1.)
for o in(gnd,cr): bpy.data.objects.remove(o)
# ---- 床と外の地面
def gheight(x,y):
    z=.018*np.sin(x*1.1+.4)*np.cos(y*.9)+.012*np.sin(x*2.7+y*1.9)+.006*np.sin(x*5.3-y*4.1); pud=np.exp(-(((x-2.45)/.85)**2+((y+3.05)/.60)**2)**1.4)+.8*np.exp(-(((x+1.9)/.55)**2+((y+4.5)/.8)**2)**1.5); return z-.05*pud, pud
nx,ny=121,151; X,Y=np.meshgrid(np.linspace(-W-.1,W+.1,nx),np.linspace(-D-.4,D+.1,ny)); Z,P=gheight(X,Y); i=(np.arange(ny-1)[:,None]*nx+np.arange(nx-1)[None]).ravel(); F=np.c_[i,i+1,i+nx+1,i+nx]; V=np.c_[X.ravel(),Y.ravel(),Z.ravel()]
edge=np.minimum(W-np.abs(X),np.where(Y>0,D-Y,9)).ravel(); add('floor',V,F,V[F][...,:2]/2.0,V[F][...,:2]-V[:,:2].min(0),np.c_[np.full(len(V),1/1.5),P.ravel(),smooth(.55,.1,edge)])
g=np.linspace(-1,1,90); g=np.sign(g)*np.abs(g)**2*40; X,Y=np.meshgrid(g,(np.linspace(0,1,70)**2)*-45-D-.35); Z=.05*np.sin(X*.8)*np.cos(Y*.7)+.9*np.sin(X*.11+1)*np.sin(Y*.09)*smooth(-10,-30,Y)-.02; i=(np.arange(69)[:,None]*90+np.arange(89)[None]).ravel(); V=np.c_[X.ravel(),Y.ravel(),Z.ravel()]; F=np.c_[i,i+90,i+91,i+1]; add('grass',V,F,V[F][...,:2]/2.5,(V[F][...,:2]-V[:,:2].min(0))*.03,np.c_[np.full(len(V),1/1.5),np.zeros(len(V)),np.zeros(len(V))])
# ==== 焼きこみ用の地図づめ（たなづめ）
isl=[]
for m,L in PARTS.items():
    for k,p in enumerate(L): l=p[3]; mn=l.reshape(-1,2).min(0); mx=l.reshape(-1,2).max(0); isl.append([m,k,mn,mx-mn])
def pack(s,size=1.):
    pad=2.2/2048; R=[]
    for q,(m,k,mn,sz) in enumerate(isl): w,h=sz*s+pad*2; rot=w>h; R.append((q,h if rot else w,w if rot else h,rot))
    # 縦長にそろえ、高い順に たなへ
    R.sort(key=lambda r:-r[2]); x=y=0; sh=0; pos={}; shelves=[]
    for q,w,h,rot in R:
        ok=False
        for sf in shelves:
            if sf[2]+w<=size and h<=sf[1]: pos[q]=(sf[2],sf[0],rot); sf[2]+=w; ok=True; break
        if not ok:
            if y+h>size or w>size: return None
            shelves.append([y,h,w]); pos[q]=(0,y,rot); y+=h
    return pos
lo,hi=.001,.2
for _ in range(18):
    md=(lo+hi)/2
    if pack(md): lo=md
    else: hi=md
pos=pack(lo); print('texel/m',lo*2048,'islands',len(isl)); pad=2.2/2048
for q,(m,k,mn,sz) in enumerate(isl):
    x,y,rot=pos[q]; p=PARTS[m][k]; l=(p[3]-mn)*lo+pad
    if rot: l=l[...,::-1]*[1,1]
    PARTS[m][k]=(p[0],p[1],p[2],l+[x,y],p[4])
objs=[]
for m,L in PARTS.items():
    vs=[];fs=[];uv=[];lm=[];co=[];o=0
    for V,F,u,l,c in L:
        T=F if F.shape[1]==3 else np.r_[F[:,[0,1,2]],F[:,[0,2,3]]]; U=u if F.shape[1]==3 else np.r_[u[:,[0,1,2]],u[:,[0,2,3]]]; LL=l if F.shape[1]==3 else np.r_[l[:,[0,1,2]],l[:,[0,2,3]]]
        vs.append(V);fs.append(T+o);uv.append(U);lm.append(LL);co.append(c);o+=len(V)
    V=np.concatenate(vs);F=np.concatenate(fs); me=bpy.data.meshes.new(m); me.from_pydata(V.tolist(),[],F.tolist()); 
    for nme,d in(('UVMap',uv),('LM',lm)): a=me.uv_layers.new(name=nme); a.data.foreach_set('uv',np.concatenate(d).astype(np.float32).ravel())
    a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=np.ones((len(V),4),np.float32); c[:,:3]=np.concatenate(co); a.data.foreach_set('color',c.ravel()); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.update()
    ob=bpy.data.objects.new(m,me); bpy.context.collection.objects.link(ob); objs.append(ob)
    if m in('plank','beam'): w=ob.modifiers.new('w','WEIGHTED_NORMAL'); w.weight=80
    if m in('metal','rope'): w=ob.modifiers.new('w','EDGE_SPLIT'); w.split_angle=1.0
    print(m,len(V),len(F))
# ---- 材質（焼きこみ・見本の絵 用）
def material(name,tex,tint=(1,1,1),rough=.85,scale=1.,nrm=1.,metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    uv=nt.nodes.new('ShaderNodeUVMap'); uv.uv_map='UVMap'; at=nt.nodes.new('ShaderNodeAttribute'); at.attribute_name='Col'; sep=nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(at.outputs[0],sep.inputs[0]); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; mu.inputs[1].default_value=1.5; nt.links.new(sep.outputs[0],mu.inputs[0]); vm=nt.nodes.new('ShaderNodeVectorMath'); vm.operation='SCALE'; nt.links.new(mu.outputs[0],vm.inputs['Scale'])
    t2=nt.nodes.new('ShaderNodeVectorMath'); t2.operation='MULTIPLY'; t2.inputs[1].default_value=tint
    if tex:
        i=nt.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(f'{OUT}/{tex}_c.png',check_existing=True); nt.links.new(uv.outputs[0],i.inputs[0]); nt.links.new(i.outputs[0],t2.inputs[0])
        if nrm: j=nt.nodes.new('ShaderNodeTexImage'); j.image=bpy.data.images.load(f'{OUT}/{tex}_n.png',check_existing=True); j.image.colorspace_settings.name='Non-Color'; nt.links.new(uv.outputs[0],j.inputs[0]); nm=nt.nodes.new('ShaderNodeNormalMap'); nm.uv_map='UVMap'; nm.inputs[0].default_value=nrm; nt.links.new(j.outputs[0],nm.inputs[1]); nt.links.new(nm.outputs[0],b.inputs['Normal'])
    else: t2.inputs[0].default_value=(1,1,1)
    nt.links.new(t2.outputs[0],vm.inputs[0]); nt.links.new(vm.outputs[0],b.inputs['Base Color']); return m
MT=dict(plank=('plank',),beam=('beam',),stone=('stone',),metal=('metal',(1,1,1),.55,1,1,.7),rope=('cloth',(.62,.47,.29)),hay=('hay',),straw=('straw',(.80,.62,.33)),cloth_red=('wool',(.55,.075,.06)),cloth_sack=('sack',),floor=('floor',),grass=(None,(.16,.17,.05)))
for o in objs: o.data.materials.append(material(o.name,*MT[o.name]))
# ---- Poly Haven の道具（写し取りモデル, CC0）を置く。名前は ph_番号_モデル名
PHM=os.environ.get('PHM')
from mathutils import Matrix
def ph(name,x,y,z=None,yaw=0,scale=1.,pre=None,post=None):
    b=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PHM}/{name}/{name}.gltf'); n=[o for o in bpy.data.objects if o not in b]; bpy.context.view_layer.update(); ms=[o for o in n if o.type=='MESH']
    for o in ms: M=o.matrix_world.copy(); o.parent=None; o.data=o.data.copy(); o.data.transform(M); o.matrix_world=Matrix()
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms: o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; me=o.data; me.transform(Matrix.Scale(scale,4))
    if pre: me.transform(pre)
    V=np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co',V); V=V.reshape(-1,3); c=(V.min(0)+V.max(0))/2; me.transform(Matrix.Translation((-c[0],-c[1],-V[:,2].min())))
    if post: me.transform(post)
    if z is None: z=float(gheight(np.array(x),np.array(y))[0])-.004
    me.transform(Matrix.Translation((x,y,z))@Matrix.Rotation(yaw,4,'Z')); me.update(); o.name=f'ph_{len([q for q in bpy.data.objects if q.name.startswith("ph_")]):02d}_{name}'
    for q in n:
        try:
            if q!=o: bpy.data.objects.remove(q)
        except ReferenceError: pass
    print(o.name,len(me.vertices),flush=True); return o
RX=lambda a:Matrix.Rotation(a,4,'X'); RY=lambda a:Matrix.Rotation(a,4,'Y'); RZ=lambda a:Matrix.Rotation(a,4,'Z')
if PHM:
    ph('wine_barrel_01',-4.36,1.80,yaw=.4); ph('wine_barrel_01',-4.40,.92,yaw=2.3); ph('wine_barrel_01',4.35,5.75,yaw=1.2)
    ph('metal_jug',-3.72,1.55,yaw=.6,scale=1.75); ph('metal_jug',-3.80,1.12,yaw=2.4,scale=1.75)
    ph('wooden_bucket_01',2.45,-3.05,yaw=.7); ph('wooden_bucket_02',-4.30,2.72,yaw=.3); ph('watering_can_metal_01',-4.25,-.35,yaw=2.2,scale=1.25)
    ph('wicker_basket_01',3.92,-.72,.805,yaw=.35,scale=1.1); ph('wicker_basket_02',4.42,-3.05,.886,yaw=1.1); ph('hand_plane_no4',4.28,-4.15,.886,yaw=1.2); ph('cross_pein_hammer',4.20,-3.95,.886,yaw=.5,pre=RX(math.pi/2)); ph('handsaw_wood',4.52,-4.50,.886,yaw=.15,pre=RY(math.pi/2))
    ph('rusted_spade_01',-4.70,-1.02,yaw=-math.pi/2,scale=1.12,post=RX(.13)); ph('wooden_broom',-4.62,-2.35,yaw=math.pi/2,post=RX(.12)); ph('wooden_stool_01',2.95,3.02,yaw=.8); ph('jug_01',4.30,-4.72,.886,yaw=2.4,scale=.8)
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/barn.blend')
bpy.ops.object.select_all(action='SELECT')
for o in bpy.data.objects:
    if o.name.startswith('ph_'): o.select_set(False)
bpy.ops.export_scene.gltf(filepath=f'{OUT}/barn_raw.glb',export_format='GLB',use_selection=True,export_apply=True,export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_normals=True,export_yup=True)
print('barn done',os.path.getsize(f'{OUT}/barn_raw.glb')/1e6)
