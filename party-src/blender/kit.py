# 建物・木・小物の部品（どの盤面でも使う）
from lib import *
def leafcloud(blobs,n,size,seed,m,core=None):
    """玉の集まりの表面に 葉を はやした木の頭"""
    r=np.random.RandomState(seed);v=[];f=[];uv=[];B=np.array(blobs,float);w=B[:,3]**2;w/=w.sum()
    while len(f)<n*2:
        b=B[r.choice(len(B),p=w)];d=r.normal(size=3);d/=np.linalg.norm(d)
        if d[2]<-.55:continue
        p=b[:3]+d*b[3]*r.uniform(.84,1.06)*np.array([1,1,.86])
        if np.any(((p-B[:,:3])/np.array([1,1,.86])*1.).__pow__(2).sum(1)<(B[:,3]*.80)**2):continue
        nn=d+r.normal(size=3)*.42;nn/=np.linalg.norm(nn);t=np.cross(nn,r.normal(size=3));t/=np.linalg.norm(t);q=np.cross(nn,t);s=size*r.uniform(.7,1.25);k=len(v);h=(d[2]+1)/2
        v+=[p-t*s*.5,p-q*s*.30+nn*s*.10,p+t*s*.55,p+q*s*.30+nn*s*.10];f+=[(k,k+1,k+2),(k,k+2,k+3)];uv+=[(0,h),(.5,h),(1,h),(0,h),(1,h),(.5,h)]
    me=mesh('leaf',v,f,uv,True);me.materials.append(m);os_=[obj('l',me,'tmp')]
    for b in B:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=b[3]*.80,location=b[:3]);o=bpy.context.object;o.scale=(1,1,.86);o.data.materials.append(core);bpy.context.collection.objects.unlink(o);coll('tmp').objects.link(o);os_.append(o)
    return os_
def bark():return tinted('bark','brown_planks_03',.5,'#8a6242',.75,uv=True,dirt=.5,st=1.4)
def trunk(h,r,seed,bend=.35):
    R_=np.random.RandomState(seed);a=R_.uniform(0,6.28);v=[];f=[];uv=[];n=12;K=9
    for i in range(K):
        u=i/(K-1);c=np.array([math.cos(a)*bend*math.sin(u*2.2)*h*.2,math.sin(a)*bend*math.sin(u*2.2)*h*.2,h*u]);rr=r*(1.55*(1-u)**6+.62+.38*(1-u))
        for j in range(n):t=j/n*6.283;v.append((c[0]+math.cos(t)*rr*(1+.10*math.sin(t*5)*(1-u)),c[1]+math.sin(t)*rr*(1+.10*math.cos(t*4)*(1-u)),c[2]))
    for i in range(K-1):
        for j in range(n):p,q=i*n+j,i*n+(j+1)%n;f.append((p,q,q+n,p+n));uv+=[(j/n*3,i*.6),((j+1)/n*3,i*.6),((j+1)/n*3,(i+1)*.6),(j/n*3,(i+1)*.6)]
    return obj('t',mesh('trunk',v,f,uv),'tmp',bark())
def tree(seed,lm,core,h=5.2,w=2.2,n=5200,size=.42):
    r=np.random.RandomState(seed);th=h*.50;top=h-w*.72;bl=[(0,0,top,w*.78)]
    for k in range(6):a=k/6*6.283+r.uniform(-.3,.3);d=w*r.uniform(.50,.66);bl.append((math.cos(a)*d,math.sin(a)*d,top-w*r.uniform(.12,.42),w*r.uniform(.42,.58)))
    for k in range(3):a=r.uniform(0,6.28);d=w*.34;bl.append((math.cos(a)*d,math.sin(a)*d,top+w*r.uniform(.28,.48),w*r.uniform(.38,.5)))
    return join([trunk(top,w*.16,seed)]+leafcloud(bl,n,size,seed,lm,core),f'tree{seed}','tmp')
def pine(seed,lm,core,h=6.5,w=1.9,n=4200,snow=None):
    r=np.random.RandomState(seed);v=[];f=[];uv=[];T=7
    for i in range(n):
        k=r.randint(0,T);u=(k+r.beta(1.2,1.6))/T;a=r.uniform(0,6.28);fr=1-((u*T)%1);R0=w*(1-u*.93);rr=R0*(.45+.55*fr)*(1+.10*math.sin(a*7+k*2));z=h*.16+h*.84*u-fr*.22*w*(1-u*.6)
        p=np.array([math.cos(a)*rr,math.sin(a)*rr,z]);o=np.array([math.cos(a),math.sin(a),-.55]);o+=r.normal(size=3)*.28;o/=np.linalg.norm(o);q=np.cross(o,[0,0,1.]);q/=np.linalg.norm(q);s=.62*w/1.9*r.uniform(.7,1.2);b=len(v);n_=np.cross(q,o)
        v+=[p-o*s*.5,p-q*s*.16+n_*.05,p+o*s*.6,p+q*s*.16+n_*.05];f+=[(b,b+1,b+2),(b,b+2,b+3)];h_=.35+.6*fr;uv+=[(0,h_)]*6
    me=mesh('p',v,f,uv,True);me.materials.append(lm);c=[]
    for k in range(T):u0=k/T;c+=[(w*(1-u0*.93)*.84,h*.16+h*.84*u0-.12*w),(w*(1-(u0+1/T)*.93)*.52,h*.16+h*.84*(u0+.92/T))]
    return join([trunk(h*.35,w*.13,seed,.1),obj('l',me,'tmp'),obj('c',lathe([(.001,h*.14)]+c+[(.001,h*.99)],16),'tmp',core)],f'pine{seed}','tmp')
def bush(seed,lm,core,w=1.,n=900):
    r=np.random.RandomState(seed);bl=[(r.uniform(-.5,.5)*w,r.uniform(-.4,.4)*w,w*.28,w*r.uniform(.42,.62)) for _ in range(5)];return join(leafcloud(bl,n,.30,seed,lm,core),f'bush{seed}','tmp')
# ---- 建物
def stone(n='wall',col='#efe3c8',k=.55,sc=.30):return tinted(n,'castle_brick_02_white',sc,col,k,uv=True,dirt=.35,val=1.15,st=1.3)
def roofm(n,col,sc=.34,tx='clay_roof_tiles_02'):return tinted(n,tx,sc,col,.80,uv=True,dirt=.35,val=1.25,st=1.5)
def wood(n='wood',col='#8d5f38',k=.55,sc=.5):return tinted(n,'medieval_wood',sc,col,k,uv=True,dirt=.35,val=1.2,st=1.2)
GOLD=lambda:mat('gold',lambda t:{'Base Color':srgb('#ffc648'),'Metallic':1.,'Roughness':t.m('ADD',.22,t.m('MULTIPLY',t.noise(5,4),.25))})
GLASS=lambda:mat('winglow',lambda t:{'Base Color':srgb('#5a3a18'),'Roughness':.15,'Emission Color':t.mix(t.ramp(t.noise(1.4,3),.35,.7),srgb('#ffb54d'),srgb('#ffe3a0')),'Emission Strength':1.5})
def merlons(pts,c,m,sx=.52,sy=.42,h=.55):
    o=[]
    for x,y,z,a in pts:o.append(bev(obj('m',boxm(sx,sy,h,0,.94,.5),c,m,(x,y,z),(0,0,a)),.05))
    return o
def tower(x,y,z,r,h,c,wm,rm,roof=1.55,cren=True,wins=3,seed=0,flag=True,base=True):
    o=[obj('tw',lathe(([(r*1.22,-1.2),(r*1.20,.25),(r*1.05,.75)] if base else [(r,0)])+[(r*1.0,h*.5),(r*.97,h-.9),(r*1.0,h-.75),(r*1.20,h-.3),(r*1.22,h),(r*1.22,h+.12),(r*.9,h+.12)],36,wob=.012,seed=seed),c,wm,(x,y,z))]
    n=max(8,int(r*1.22*6.283/1.02));o+=merlons([(x+math.cos(a)*r*1.12,y+math.sin(a)*r*1.12,z+h+.08,a+math.pi/2) for a in(np.arange(n)/n*6.283)],c,wm) if cren else []
    if roof:
        R0=r*1.34 if not cren else r*1.0;z0=z+h+(.1 if not cren else .45);H=R0*2*roof*.80
        if cren:o.append(obj('nk',lathe([(r*.86,0),(r*.86,.9)],28),c,wm,(x,y,z+h)));z0=z+h+.8
        o.append(obj('rf',lathe([(R0*.98,-.16),(R0*1.06,-.10),(R0*1.05,0),(R0*.80,H*.20),(R0*.52,H*.46),(R0*.24,H*.74),(.07,H)],40,us=1,vs=1,wob=.01,seed=seed),c,rm,(x,y,z0)));o.append(obj('fn',lathe([(.10,-.1),(.13,.05),(.05,.16),(.04,.3),(.16,.42),(.18,.52),(.10,.66),(.02,.95)],16),c,GOLD(),(x,y,z0+H)))
    for k in range(wins):
        a=-math.pi/2+(k-(wins-1)/2)*.95+(.2 if seed%2 else -.1);zz=z+h*(.62 if k%2==0 else .38);o+=window(x+math.cos(a)*r*.99,y+math.sin(a)*r*.99,zz,a+math.pi/2,c,wm,.30 if r<1.6 else .38)
    return o
def window(x,y,z,a,c,wm,w=.4,h=None):
    h=h or w*1.7;pr=[(-w,0),(w,0),(w,h)]+[(math.cos(t)*w,h+math.sin(t)*w) for t in np.linspace(0,math.pi,9)[1:-1]]+[(-w,h)]
    def ex(p,d0,d1,k=1.):
        n=len(p);v=[(q[0]*k,d0,q[1]*k-(k-1)*.12) for q in p]+[(q[0]*k,d1,q[1]*k-(k-1)*.12) for q in p];return mesh('w',v,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],None,False)
    fr=obj('wf',ex(pr,.12,-.10,1.28),c,stone('trim','#fff4dc',.75,.5),(x,y,z),(0,0,a));gl=obj('wg',ex(pr,.1,-.115,1.),c,GLASS(),(x,y,z),(0,0,a));b1=obj('wb',boxm(.06,.05,h+w,0),c,wood(),(x+math.sin(a)*.13,y-math.cos(a)*.13,z),(0,0,a));b2=obj('wb',boxm(w*2,.05,.06,h*.7),c,wood(),(x+math.sin(a)*.13,y-math.cos(a)*.13,z),(0,0,a));return[bev(fr,.03),gl,b1,b2]
def wall(x0,y0,x1,y1,z,h,t,c,m,cr=True):
    l=math.hypot(x1-x0,y1-y0);a=math.atan2(y1-y0,x1-x0);cx,cy=(x0+x1)/2,(y0+y1)/2;o=[bev(obj('wl',boxm(l,t,h+1.2,-1.2,1.,1.),c,m,(cx,cy,z),(0,0,a)),.06),bev(obj('wt',boxm(l,t*1.35,.22,h-.05,1.),c,m,(cx,cy,z),(0,0,a)),.05)]
    if cr:
        n=max(2,int(l/1.05))
        for s in(-1,1):o+=merlons([(x0+(x1-x0)*(i+.5)/n-math.sin(a)*s*t*.55,y0+(y1-y0)*(i+.5)/n+math.cos(a)*s*t*.55,z+h+.15,a) for i in range(n)],c,m)
    return o
def cloth(name,col,trim):
    def f(t):
        n=t.new('ShaderNodeSeparateXYZ');t.set(n,0,t.new('ShaderNodeTexCoord').outputs['UV']);u,v=n.outputs[0],n.outputs[1];e=t.m('MINIMUM',u,t.m('SUBTRACT',1,u));c=t.mix(t.ramp(e,.13,.12),srgb(col),srgb(trim));w=t.new('ShaderNodeTexNoise');t.set(w,'Scale',60);return {'Base Color':t.mix(t.m('MULTIPLY',w.outputs[0],.3),c,t.hsv(c,.5,1,.7)),'Roughness':.85,'Normal':bump(t,w.outputs[0],.15,.02)}
    return mat(name,f)
def banner(x,y,z,w,h,a,c,m,seed=0):
    nx,nz=8,12;v=[];f=[];uv=[]
    for i in range(nz+1):
        for j in range(nx+1):
            u,q=j/nx,i/nz;zz=-h*q-(.18*h*(1-abs(2*u-1)) if i==nz else 0)*0;b=.10*math.sin(u*9+seed)*q;v.append(((u-.5)*w,-.10-b*.6-.05*q,zz-(h*.16*(1-abs(2*u-1))*(q**3))))
    for i in range(nz):
        for j in range(nx):k=i*(nx+1)+j;f.append((k+nx+1,k+nx+2,k+1,k));uv+=[(j/nx,1-(i+1)/nz),((j+1)/nx,1-(i+1)/nz),((j+1)/nx,1-i/nz),(j/nx,1-i/nz)]
    return[obj('bn',mesh('bn',v,f,uv),c,m,(x,y,z),(0,0,a)),obj('br',lathe([(.05,-w*.58),(.05,w*.58)],8),c,wood(),(x+math.sin(a)*.1,y-math.cos(a)*.1,z),(0,math.pi/2,a))]
def house(x,y,z,a,c,w=4.4,d=3.6,h=2.7,rh=2.5,roof='#d9553f',plaster='#fff1d6',seed=0,thatch=False,chim=True):
    r=np.random.RandomState(seed);M=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z');o=[]
    def put(me,m,loc=(0,0,0),rot=(0,0,0),bv=0):
        q=obj('h',me,c,m);q.matrix_world=M@Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()
        if bv:bev(q,bv)
        o.append(q);return q
    pl=tinted('pl'+plaster,'plastered_stone_wall',.25,plaster,.75,uv=True,dirt=.4,val=1.35);st=stone('hstone','#c9b99c',.4,.4);wd=wood('beam','#6e4526',.6,.5);rm=roofm('rf'+roof,roof) 
    put(boxm(w*1.06,d*1.06,.9,-.5,1.),st,bv=.06);put(boxm(w,d,h-.3,.35,1.03),pl,bv=.05)
    for sx in(-1,1):
        for sy in(-1,1):put(boxm(.26,.26,h-.1,.3),wd,(sx*w*.505,sy*d*.505,0),bv=.03)
        put(boxm(.2,d,.22,h-.05),wd,(sx*w*.52,0,0),bv=.03);put(boxm(w,.2,.22,h-.05),wd,(0,sx*d*.52,0),bv=.03);put(boxm(w,.16,.18,.32),wd,(0,sx*d*.505,0),bv=.03)
    for sx in(-1,1):put(boxm(.16,.14,h*.95,.4),wd,(sx*w*.30,-d*.512,0),(0,sx*.0,0),bv=.02)
    # 切妻：前後の三角と 屋根2まい（軒は 少し そる）
    for sy in(-1,1):put(mesh('g',[(-w*.51,0,0),(w*.51,0,0),(0,0,rh)],[(0,1,2) if sy<0 else (2,1,0)],[(0,0),(w,0),(w/2,rh)],False),pl,(0,sy*d*.515,h));put(boxm(.16,.14,rh*.85,0),wd,(0,sy*d*.53,h),bv=.02)
    for s in(-1,1):
        nx,ny=10,8;v=[];f=[];uv=[];ww=w*.5+.62;ln=math.hypot(ww,rh);D=d*1.0+1.0
        for i in range(nx+1):
            u=i/nx;px=ww*u;pz=rh*(1-u)-.62*rh/ (w*.5)*u*0-(.0)+.22*math.sin(u*math.pi)*-.55+(.20*max(0,u-.8)/.2)
            for j in range(ny+1):q=(j/ny-.5);v.append((s*px,q*D,pz*1.+.10-.10*math.cos(q*math.pi)*-0+.12*(2*q)**2))
        for i in range(nx):
            for j in range(ny):k=i*(ny+1)+j;t=(k,k+1,k+ny+2,k+ny+1);f.append(t if s<0 else t[::-1]);e=[(j/ny*D,(1-i/nx)*ln),((j+1)/ny*D,(1-i/nx)*ln),((j+1)/ny*D,(1-(i+1)/nx)*ln),(j/ny*D,(1-(i+1)/nx)*ln)];uv+=e if s<0 else e[::-1]
        q=put(mesh('r',v,f,uv),rm,(0,0,h));m=q.modifiers.new('s','SOLIDIFY');m.thickness=.20;m.offset=1
    put(lathe([(.16,-d*.5-.5),(.16,d*.5+.5)],10),rm,(0,0,h+rh+.14),(math.pi/2,0,0))
    if chim:put(boxm(.62,.62,1.9,0,.94),st,(w*.24,d*.12,h+rh*.35),bv=.05);put(boxm(.78,.78,.2,1.85),st,(w*.24,d*.12,h+rh*.35),bv=.05)
    dr=wood('door','#4f8a8f' if seed%2 else '#a8453a',.75,.8);put(boxm(.95,.14,1.7,.35),dr,(-w*.02,-d*.52,0),bv=.05);put(boxm(1.2,.16,.2,2.05),wd,(-w*.02,-d*.53,0),bv=.03);put(boxm(1.3,.6,.25,.0),st,(-w*.02,-d*.60,0),bv=.05)
    for sx in(-1,1):
        X=sx*w*.32;lx=M@Vector((X,-d*.515,1.25));o.extend(window(lx.x,lx.y,lx.z,a,c,None,.30,.42));put(boxm(.95,.32,.24,.86),wd,(X,-d*.57,0),bv=.03)
    o+=[]
    return o
def fence(pts,z,c,m,h=.95):
    o=[]
    for i,(x,y) in enumerate(pts):
        o.append(bev(obj('fp',boxm(.17,.17,h+.4,-.4,.9,.8),c,m,(x,y,z[i]),(random.uniform(-.05,.05),random.uniform(-.05,.05),random.uniform(0,1.5))),.03))
        if i:
            a=Vector((pts[i-1][0],pts[i-1][1],z[i-1]));b=Vector((x,y,z[i]));d=b-a
            if d.length>4:continue
            for k in(.35,.72):q=obj('fr',boxm(d.length*1.04,.09,.15,-.07,1.,.8),c,m,(a+b)/2+Vector((0,0,k*h)),(0,-math.atan2(d.z,math.hypot(d.x,d.y))+random.uniform(-.02,.02),math.atan2(d.y,d.x)));o.append(bev(q,.02))
    return o
def lamp(x,y,z,c,h=2.5):
    ir=flat('iron','#2c3038',.45,.8);return[obj('lp',lathe([(.24,-.2),(.24,.08),(.12,.2),(.065,.35),(.06,h-.1),(.12,h),(.2,h+.06),(.05,h+.09)],14),c,ir,(x,y,z)),obj('lg',lathe([(.13,h+.08),(.20,h+.46),(.02,h+.47)],8),c,mat('lampg',lambda t:{'Base Color':srgb('#ffd98a'),'Emission Color':srgb('#ffcf70'),'Emission Strength':4.}),(x,y,z)),obj('lc',lathe([(.27,h+.45),(.16,h+.62),(.03,h+.68),(.05,h+.78),(.01,h+.84)],8),c,ir,(x,y,z))]
def stall(x,y,z,a,c,col='#e5423f',col2='#fff6e4'):
    M=Matrix.Translation((x,y,z))@Matrix.Rotation(a,4,'Z');o=[];wd=wood()
    def put(me,m,loc=(0,0,0),rot=(0,0,0),bv=0):
        q=obj('s',me,c,m);q.matrix_world=M@Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4();o.append(q)
        if bv:bev(q,bv)
    put(boxm(3.6,1.0,1.05,0,1.02),wd,bv=.05);put(boxm(3.9,1.25,.14,1.05),wood('w2','#b98550',.5),bv=.04)
    for sx in(-1,1):
        for y_ in(-.5,.9):put(boxm(.15,.15,3.1,0),wd,(sx*1.75,y_,0),bv=.02)
    def aw(t):
        n=t.new('ShaderNodeSeparateXYZ');t.set(n,0,t.new('ShaderNodeTexCoord').outputs['UV']);f=t.m('GREATER_THAN',t.m('FRACT',t.m('MULTIPLY',n.outputs[0],4.)),.5);w=t.noise(9,4);return {'Base Color':t.mix(t.m('MULTIPLY',w,.3),t.mix(f,srgb(col),srgb(col2)),(.2,.12,.08)),'Roughness':.85,'Normal':bump(t,t.noise(2.2,3),.5,.15)}
    nx,ny=24,6;v=[];f=[];uv=[]
    for i in range(ny+2):
        for j in range(nx*2+1):
            u=j/(nx*2);q=min(1,i/ny);sc=.16*abs(math.sin(u*math.pi*8)) if i>ny else 0;v.append(((u-.5)*4.3,1.1-q*2.5,3.45-.95*q-.10*math.sin(q*3.14)-(.34+sc if i>ny else 0)))
    W_=nx*2+1
    for i in range(ny+1):
        for j in range(nx*2):k=i*W_+j;f.append((k+W_,k+W_+1,k+1,k));uv+=[(j/(nx*2),0)]*0+[(j/(nx*2),i),((j+1)/(nx*2),i),((j+1)/(nx*2),i+1),(j/(nx*2),i+1)]
    put(mesh('aw',v,f,uv),mat('aw'+col,aw))
    for i in range(9):
        k=random.choice(['#ff5a4a','#ffd23d','#4aa8ff','#7bd34a','#c07bff']);put(lathe([(.001,0),(.16,.04),(.21,.18),(.15,.32),(.001,.36)],12),flat('fr'+k,k,.35),(-1.5+i*.38,-.15+random.uniform(-.2,.2),1.19))
    return o
