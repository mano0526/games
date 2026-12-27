# 空中庭園：浮いた 岩の 島・草・花・木・風車
from lib import *
reset();R=random.Random(9)
bpy.ops.import_scene.gltf(filepath=OUT+'/rocks.glb')
RK={o.name:o for o in bpy.data.objects if o.type=='MESH'}
for o in RK.values():o.parent=None;act(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
print({k:[round(float(x),1) for x in bb(o).max(0)-bb(o).min(0)] for k,o in RK.items() if not k.endswith('_lo')})
def rk(n,s,loc,rot=(0,0,0),lo=0):
    o=copy(RK[n+('_lo' if lo else '')]);center(o);a=bb(o);k=np.array(s)/(a.max(0)-a.min(0));o.data.transform(Matrix.Diagonal((*k,1)));o.data.transform(Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4());return o
CARDS={}
def cards(name,L,m='leaf'):
    """L：(中心, 右, 上, はば, 高さ, ます, 法線 or None, 曲がり)"""
    vs=[];fs=[];uv=[];nr=[]
    for c,r,u,w,h,cell,n,bend in L:
        c,r,u=V(c),V(r).normalized(),V(u).normalized();f=r.cross(u);x,y=cell%4,cell//4;b=len(vs)
        for j in range(3):
            for i in range(3):
                a,e=i/2-.5,j/2-.5;p=c+r*a*w+u*e*h+f*bend*(1-(a*2)**2+ (1-(e*2)**2)*.5);vs.append(p);nr.append(tuple(V(n).normalized() if n is not None else (p-V((0,0,0))).normalized()))
        for j in range(2):
            for i in range(2):
                q=(b+j*3+i,b+j*3+i+1,b+j*3+i+4,b+j*3+i+3);fs.append(q)
                for k in q:k-=b;uv.append(((x+.012+(k%3)/2*.976)/4,1-(y+.012+(1-k//3/2)*.976)/4))
    o=mesh(name,vs,fs,m,uv);o['nr']=1;o.data.normals_split_custom_set_from_vertices(nr);return o
def jn(L,n):
    """法線を のこして つなぐ"""
    o=join(L,n);return o
def simple(name,r,h):
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=r,depth=h,location=(0,0,h/2));c=bpy.context.object;bpy.ops.object.transform_apply();return c
# ---- 草と 花（根もとが z=0）
def tuftp(name,cells,n,rad,w,h,seed):
    q=random.Random(seed);L=[]
    for i in range(n):
        a=q.random()*6.28;r=rad*math.sqrt(q.random());t=q.uniform(-.18,.18);k=q.uniform(.8,1.2);b=q.random()*3.14
        L.append(((math.cos(a)*r,math.sin(a)*r,h*k/2-.02),(math.cos(b),math.sin(b),0),(t*math.sin(b),-t*math.cos(b),1),w*k,h*k,q.choice(cells),(math.cos(a)*.35,math.sin(a)*.35,1),.05))
    o=cards(name,L);lo=cards(name+'_lo',L[:max(3,n//3)]);c=mesh('c',[(0,0,-.02),(.01,0,-.02),(0,.01,-.02)],[(0,1,2)]);put(name,o,lo,col=c,mt=6)
tuftp('gsA',[6,7,7],11,.55,.62,.55,1);tuftp('gsB',[6,7],7,.32,.5,.42,2);tuftp('fwA',[9,9,7],9,.5,.5,.46,3);tuftp('fwB',[10,10,6],9,.48,.46,.42,4);tuftp('fwC',[8,8,6],8,.45,.62,.6,5);tuftp('fwD',[11,6],8,.45,.42,.38,6)
q=random.Random(3);tuftp('feA',[4],4,.12,1.0,1.0,7)
# しげみ
def bush(name,cell,seed,n=20,r=.55):
    q=random.Random(seed);L=[]
    for i in range(n):
        d=V((q.gauss(0,1),q.gauss(0,1),abs(q.gauss(0,1))*.9+.1)).normalized();p=V((d.x*r*.62,d.y*r*.62,d.z*r*.62+.12));b=q.random()*3.14;L.append((p,(math.cos(b),math.sin(b),q.uniform(-.3,.3)),(q.uniform(-.4,.4),q.uniform(-.4,.4),1),r*1.15,r*1.15,q.choice(cell),d+V((0,0,.4)),.08))
    o=cards(name,L);put(name,o,cards(name+'_lo',L[::3]),col=mesh('c',[(0,0,-.02),(.01,0,-.02),(0,.01,-.02)],[(0,1,2)]),mt=6)
bush('bsA',[2,3],1);bush('bsB',[0,1,14],2,22,.6)
# たれる つる（上が z=0、手前 −y）
def vine(name,cell,seed,W,H,n):
    q=random.Random(seed);L=[]
    for i in range(n):
        x=(i/(n-1)-.5)*W*.8;h=H*q.uniform(.6,1);L.append(((x,q.uniform(-.10,.02),-h/2+.05),(1,q.uniform(-.35,.35),0),(0,q.uniform(-.05,.05),1),1.0*q.uniform(.7,1),h,q.choice(cell),(0,-1,.5),.05))
    o=cards(name,L);put(name,o,cards(name+'_lo',L[::2]),col=mesh('c',[(0,0,-.02),(.01,0,-.02),(0,.01,-.02)],[(0,1,2)]),mt=6)
vine('vnA',[12,12,13],1,2.4,2.2,5);vine('vnB',[13],2,1.3,1.6,3)
# ---- 木：スキャンの 幹＋もとの 木の 葉の 場所に ふさを 付ける
t=ph('tree_small_02',['tree_small_02_trunk'])[0];full=ph('tree_small_02',['tree_small_02_LOD1'])[0];a0=bb(t);z0=a0[:,2].min();lw=a0[a0[:,2]<z0+.25].mean(0);
P=[];li=[i for i,m in enumerate(full.data.materials) if m and 'leav' in m.name][0]
P=np.array([f.center for f in full.data.polygons if f.material_index==li]);bpy.data.objects.remove(full);print('葉の点',len(P))
def tree(name,scale,cells,size,gap,seed,lean=(0,0)):
    q=np.random.default_rng(seed);ob=copy(t,name);setv(ob,(a0-[lw[0],lw[1],z0+.12])*scale);dec(ob,2600);paint(ob,'bark');boxuv(ob,.45,ax=2);shade(ob,70)
    p=(P-[lw[0],lw[1],z0+.12])*scale;p=p[q.permutation(len(p))];S_=[]
    for c in p:
        if all(((c-s)**2).sum()>gap*gap for s in S_):S_.append(c)
    S_=np.array(S_);ce=S_.mean(0);ce[2]-=.5;L=[];Lo=[]
    for i,c in enumerate(S_):
        d=V(c-ce).normalized();r=V((-d.y,d.x,0)).normalized() if abs(d.z)<.95 else V((1,0,0))
        for k in range(2):
            ang=q.uniform(-.5,.5);n=d if k==0 else (d+r*q.choice([-1,1])*1.4+V((0,0,q.uniform(-.6,.6)))).normalized();rr=V((0,0,1)).cross(n);rr=rr.normalized() if rr.length>.1 else r;u=n.cross(rr);rr2=rr*math.cos(ang)+u*math.sin(ang);uu=n.cross(rr2);s=size*q.uniform(.8,1.2);it=(tuple(c),rr2,uu,s,s,int(q.choice(cells)),d+V((0,0,.25)),.10*s);L.append(it)
            if i%3==0 and k==0:Lo.append((*it[:3],s*1.75,s*1.75,*it[5:]))
    lo=dec(copy(ob,'lo'),500);o=jn([cards('c',L),ob],name);l=jn([cards('c',Lo),lo],name+'_lo');put(name,o,l,col=simple('c',.10*scale,1.6*scale),mt=2);print(name,'ふさ',len(S_),tris(o),bb(o).max(0)-bb(o).min(0))
tree('trA',1.55,[0,0,1],.95,.62,1);tree('trB',1.25,[2,3],.85,.50,2);tree('trC',.95,[0,1],.70,.42,5)
# ---- 島：上は 草の 土（z=0 が 歩く 面）、下は スキャンの 岩を さかさに
def isle(name,W,D,H,seed,rocks,ncol=0):
    q=random.Random(seed);N=44;vs=[(0,0,0)];fs=[];uv=[]
    def rim(a):return 1+.10*fbm((math.cos(a)*1.3+seed,math.sin(a)*1.3,0),3)+.05*math.sin(a*5+seed)
    rings=[(.33,0),(.66,0),(.88,0),(.97,-.03),(1.03,-.12),(1.04,-.24),(.96,-.40),(.80,-.52)]
    for f_,z in rings:
        for k in range(N):a=k/N*math.tau;r=rim(a)*f_;x,y=math.cos(a)*r*W/2,math.sin(a)*r*D/2;vs.append((x,y,z+.035*fbm((x*.9+seed,y*.9,1),3)*(1 if z>-.02 else 2.2)-(.06*abs(fbm((a*9,z*3,seed),2)) if z<-.1 else 0)))
    for k in range(N):fs.append((0,1+k,1+(k+1)%N))
    for j in range(len(rings)-1):
        for k in range(N):k2=(k+1)%N;fs.append((1+j*N+k,1+(j+1)*N+k,1+(j+1)*N+k2,1+j*N+k2))
    top=mesh('t',vs,fs,'turf');boxuv(top,.34,seed=seed);shade(top,65);O=[top];Lo=[dec(copy(top,'tl'),160)]
    for n,sx,sy,sz,x,y,z,rz in rocks:
        for L,l in((O,0),(Lo,1)):L.append(rk(n,(sx*W,sy*D,sz*H),(x*W/2,y*D/2,z*H-.12),(math.pi,0,rz),l))
    # ふちから たれる 根と 草
    C=[]
    for i in range(int(8+W*4)):
        a=q.random()*math.tau;r=rim(a)*1.0;x,y=math.cos(a)*r*W/2,math.sin(a)*r*D/2;h=q.uniform(.5,1.0);C.append(((x*1.01,y*1.01,-.10-h*.30),(-math.sin(a),math.cos(a),0),(-math.cos(a)*.15,-math.sin(a)*.15,1),.62,h,q.choice([12,12,13]) if q.random()<.6 else q.choice([6,7]),(math.cos(a),math.sin(a),.6),.05) if q.random()<.62 else ((x*.97,y*.97,.13),(-math.sin(a),math.cos(a),0),(math.cos(a)*.5,math.sin(a)*.5,1),.5,.36,q.choice([6,7]),(math.cos(a)*.3,math.sin(a)*.3,1),.04))
    o=jn([cards('c',C)]+O,name);l=jn([cards('c',C[::3])]+Lo,name+'_lo')
    v=[];f=[];K=16
    for z,s in((0,1.0),(-.30,1.0),(-H*.55,.62),(-H*.95,.2)):
        for k in range(K):a=k/K*math.tau;r=rim(a)*s;v.append((math.cos(a)*r*W/2,math.sin(a)*r*D/2,z))
    f.append(tuple(range(K)));f.append(tuple(range(K*4-1,K*3-1,-1)))
    for j in range(3):
        for k in range(K):k2=(k+1)%K;f.append((j*K+k,(j+1)*K+k,(j+1)*K+k2,j*K+k2))
    put(name,o,l,col=mesh('c',v,f),mt=6);print(name,tris(o),tris(l))
A=[('rkA',.80,.80,.9,0,0,-.40,.4),('rkC',.55,.6,.7,.38,.15,-.28,2.),('rkD',.55,.6,.6,-.36,-.2,-.26,4.)]
isle('isA',2.8,2.4,1.9,1,A);isle('isB',4.6,3.2,2.8,2,[('rkB',.72,.85,.9,-.1,0,-.42,1.),('rkE',.5,.7,.75,.48,.1,-.3,3.),('rkF',.45,.6,.7,-.52,.1,-.28,5.)]);isle('isC',1.7,1.6,1.3,3,[('rkE',.85,.85,1,0,0,-.42,2.)])
isle('isD',9.4,7.6,5.6,4,[('rkA',.55,.6,.85,-.1,.05,-.50,1.),('rkB',.42,.55,.62,.48,.1,-.37,2.),('rkC',.40,.5,.60,-.55,-.1,-.36,4.),('rkF',.36,.42,.5,.1,-.5,-.32,.5),('rkD',.34,.4,.55,.15,.5,-.34,3.)])
# ---- 風車の 羽（面が −y を むく。まん中 0、半径 3.4）
def box(s,c,m,ax=2,rot=None,sd=0):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.data.transform(Matrix.Diagonal((*s,1)));mod(o,'BEVEL',width=min(s)*.18,segments=2);paint(o,m);boxuv(o,.5,ax=ax,seed=sd);shade(o,40)
    if rot is not None:o.data.transform(rot)
    o.data.transform(Matrix.Translation(c));return o
O=[]
for k in range(4):
    M=Matrix.Rotation(k*math.pi/2,4,'Y');L=[box((.12,.10,3.4),(0,0,1.7),'log',2,sd=k)]
    for i in range(7):L.append(box((.92,.035,.05),(.44,.0,.75+i*.42),'plank',0,sd=k*9+i))
    L.append(box((.05,.04,2.7),(.88,0,2.0),'plank',2,sd=k+40));nx,ny=6,12;vs=[];fs=[];uv=[]
    for j in range(ny+1):
        for i in range(nx+1):u,w=i/nx,j/ny;vs.append((.05+u*.84,.05+.10*math.sin(u*math.pi)*math.sin(w*math.pi*3+.4)*.6+.05*math.sin(u*math.pi),.72+w*2.6))
    for j in range(ny):
        for i in range(nx):
            f=(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i);fs.append(f)
            for a in f:uv.append((.12+(a%(nx+1))/nx*.76,.05+(a//(nx+1))/ny*.5))
    c=mesh('cl',vs,fs,'canvas',uv);shade(c,80);L.append(c)
    for x in L:x.data.transform(M);O.append(x)
O.append(box((.5,.36,.5),(0,-.02,0),'log',1,sd=77));O.append(box((.22,1.6,.22),(0,.8,0),'iron',1));o=join(O,'wmA');put('wmA',o,mt=2,ncol=40)
save('garden')
