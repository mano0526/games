# 銃：断面を おし出し → くりぬき → 角を丸める（角だけ 別の材質番号＝すれて光る所）。 x＝前, y＝左, z＝上、原点は 引き金の上
import bpy,sys,os,json,math,numpy as np; from mathutils import Vector,Matrix
S=os.environ['TS']; bpy.ops.wm.read_factory_settings(use_empty=True); CO=bpy.context.collection; ITEMS=[]
def raw(n,V,F): me=bpy.data.meshes.new(n); me.from_pydata([tuple(map(float,v)) for v in V],[],F); me.update(); o=bpy.data.objects.new(n,me); CO.objects.link(o); return o
def prof(pts,y0,y1,ax='y'):
    n=len(pts); a=sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(pts,pts[1:]+pts[:1])); pts=pts if a<0 else pts[::-1]
    f=(lambda p,t:(p[0],t,p[1])) if ax=='y' else (lambda p,t:(t,p[0],p[1])); V=[f(p,y0) for p in pts]+[f(p,y1) for p in pts]; F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]; o=raw('p',V,F); import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def bx(c,s): x,y,z=[q/2 for q in s]; return prof([(c[0]-x,c[2]-z),(c[0]+x,c[2]-z),(c[0]+x,c[2]+z),(c[0]-x,c[2]+z)],c[1]-y,c[1]+y)
def cy(a,b,r,n=28,r2=None):
    a=Vector(a); b=Vector(b); d=(b-a).normalized(); u=d.orthogonal().normalized(); v=d.cross(u); r2=r if r2 is None else r2; V=[a+(u*math.cos(t)+v*math.sin(t))*r for t in np.arange(n)/n*2*math.pi]+[b+(u*math.cos(t)+v*math.sin(t))*r2 for t in np.arange(n)/n*2*math.pi]; return raw('c',V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
def lathe(P,n=28):   # [(x,r)] を x軸のまわりに
    V=[];F=[]; k=len(P)
    for x,r in P: V+=[(x,r*math.cos(t),r*math.sin(t)) for t in np.arange(n)/n*2*math.pi]
    F=[(i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n) for i in range(k-1) for j in range(n)]; F=[f[::-1] for f in F]; return raw('l',V,F+[tuple(range(n)) if P[0][1]>0 else tuple(range(n)),tuple((k-1)*n+j for j in range(n))[::-1]])
def T(o,M): o.data.transform(M); return o
def cut(o,L):
    for c in L:
        m=o.modifiers.new('b','BOOLEAN'); m.object=c; m.operation='DIFFERENCE'; m.solver='EXACT'; bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier='b'); bpy.data.objects.remove(c)
    return o
def add(o,mat,part='body',bev=.0008,seg=2,ang=32,smooth=False):
    o.data.materials.clear(); o.data.materials.append(None); o.data.materials.append(None)
    if bev: m=o.modifiers.new('v','BEVEL'); m.width=bev; m.segments=seg; m.limit_method='ANGLE'; m.angle_limit=math.radians(ang); m.material=1; m.use_clamp_overlap=True; m.harden_normals=False
    ITEMS.append((o,mat,part)); return o
def rail(x0,x1,z,part='body',mat='gun',w=.021,flip=1,yc=0,side=None):   # 取りつけレール（みぞ）
    n=int((x1-x0)/.010); o=prof([(-w/2,0),(-w/2+.0025,.0032*flip),(w/2-.0025,.0032*flip),(w/2,0),(w/2-.003,-.004*flip),(-w/2+.003,-.004*flip)],x0,x1,'x')
    if side is None: T(o,Matrix.Translation((0,yc,z)))
    else: T(o,Matrix.Translation((0,yc,z))@Matrix.Rotation(side,4,'X'))
    add(o,mat,part,.0004,1)
    for i in range(n):
        t=prof([(-w/2+.0025,0),(-w/2+.0028,.0026*flip),(w/2-.0028,.0026*flip),(w/2-.0025,0)],x0+i*.010+.0024,x0+i*.010+.0076,'x'); T(t,Matrix.Translation((0,yc,z+.0032*flip)) if side is None else Matrix.Translation((0,yc,z))@Matrix.Rotation(side,4,'X')@Matrix.Translation((0,0,.0032*flip))); add(t,mat,part,.0004,1)
def screw(c,n=(0,1,0),r=.0035,h=.0012,part='body'):
    c=Vector(c); n=Vector(n); o=cy(c,c+n*h,r,16); cut(o,[cy(c+n*h*.4,c+n*h*2,r*.45,6)]); add(o,'steel',part,.0003,1)
def ar():
    # 上の機関部・下の機関部
    up=prof([(-.118,.012),(.112,.012),(.112,.050),(.100,.056),(-.100,.056),(-.118,.046)],-.0165,.0165); cut(up,[bx((.052,-.0165,.034),(.066,.012,.020)),bx((.052,-.010,.034),(.060,.02,.015)),bx((-.0,.0175,.052),(.19,.003,.004)),bx((-0,-.0175,.052),(.19,.003,.004))]); add(up,'gun',bev=.0014,seg=3)
    add(prof([(.022,.022),(.026,.045),(.084,.045),(.084,.022)],-.0100,-.0085),'steel','bolt',.0004,1); add(T(bx((0,0,0),(.066,.0018,.017)),Matrix.Translation((.052,-.0205,.0165))@Matrix.Rotation(-1.15,4,'X')),'gun',bev=.0004)
    add(prof([(.004,.050),(.013,.050),(.016,.026),(-.004,.026)],-.0245,-.0165),'gun',bev=.0015); add(cy((-.052,-.014,.040),(-.066,-.030,.040),.0065,20),'gun',bev=.001); add(cy((-.066,-.030,.040),(-.0685,-.033,.040),.0078,20),'gun',bev=.0008)
    lo=prof([(-.118,.012),(-.118,-.006),(-.066,-.012),(-.050,-.010),(-.030,-.012),(.028,-.012),(.030,-.052),(.040,-.058),(.094,-.054),(.100,-.046),(.102,.012)],-.0155,.0155); cut(lo,[prof([(.036,-.09),(.036,.004),(.094,.004),(.094,-.09)],-.0112,.0112)]); add(lo,'gun',bev=.0016,seg=3)
    for s in(-1,1):
        add(prof([(.034,-.048),(.036,.002),(.094,.002),(.096,-.044)],s*.0150,s*.0172),'gun',bev=.0009); [screw((x,s*.0155,z),(0,s,0),r) for x,z,r in((.097,.006,.0042),(-.104,.004,.0042),(-.036,-.003,.003),(-.012,-.003,.003))]
        add(cy((-.066,s*.0155,-.001),(-.066,s*.0195,-.001),.0058,20),'gun',bev=.0006); add(T(bx((.009,0,0),(.022,.0035,.0065)),Matrix.Translation((-.066,s*.0195,-.001))@Matrix.Rotation(.15,4,'Y')),'gun',bev=.001)
    add(prof([(.012,-.006),(.012,.010),(.024,.010),(.022,-.004),(.030,-.022),(.023,-.024)],.0155,.0190),'gun',bev=.001); add(cy((.030,-.0155,-.006),(.030,-.0205,-.006),.0055,20),'gun',bev=.0008)
    # 用心がね・引き金・にぎり
    tg=prof([(-.052,-.010),(-.056,-.036),(-.044,-.042),(.018,-.042),(.030,-.030),(.030,-.022),(.014,-.036),(-.040,-.036),(-.046,-.030),(-.044,-.010)],-.0065,.0065); add(tg,'gun',bev=.0012)
    add(prof([(-.022,-.008),(-.011,-.008),(-.013,-.018),(-.008,-.031),(-.0115,-.0325),(-.019,-.021)],-.0032,.0032),'steel','trig',.0009)
    gp=prof([(-.108,-.004),(-.054,-.010),(-.057,-.034),(-.064,-.046),(-.0625,-.062),(-.071,-.078),(-.070,-.090),(-.078,-.112),(-.119,-.108),(-.122,-.100),(-.112,-.060),(-.104,-.028),(-.116,-.012)],-.0135,.0135); add(gp,'poly',bev=.0052,seg=4)
    for s in(-1,1): 
        for i in range(8): add(T(bx((0,0,0),(.024,.0012,.0022)),Matrix.Translation((-.088-i*.0022,s*.0137,-.038-i*.0068))@Matrix.Rotation(.15,4,'Y')),'poly',bev=.0004,seg=1)
    # 装てん取っ手
    ch=prof([(-.128,.047),(-.128,.054),(-.09,.054),(-.09,.047)],-.0075,.0075); add(ch,'gun','charge',.0008); add(prof([(-.120,-.023),(-.120,.023),(-.129,.023),(-.133,.010),(-.133,-.010),(-.129,-.023)],0,.0065,'y') if 0 else T(prof([(-.120,-.023),(-.120,.023),(-.129,.025),(-.134,.010),(-.134,-.010),(-.129,-.025)],-.0033,.0033),Matrix.Translation((0,0,.0505))@Matrix.Rotation(math.pi/2,4,'X')),'gun','charge',.0012)
    # 前の筒（八角、みぞ穴つき）
    r=.0215; oc=[(r*math.sin(t+math.pi/8)*1.02,r*math.cos(t+math.pi/8)*1.12+.034) for t in np.arange(8)/8*2*math.pi]; hg=prof(oc,.113,.405,'x'); C=[cy((.10,0,.034),(.42,0,.034),.0172,24)]
    for x in np.arange(.150,.39,.040):
        for a in(0,math.pi/4,-math.pi/4,math.pi,math.pi*.75,-math.pi*.75,math.pi/2): b=bx((0,0,0),(.030,.0068,.03)); C.append(T(b,Matrix.Translation((x,0,.034))@Matrix.Rotation(a+math.pi/2 if a not in(math.pi/2,) else math.pi,4,'X')@Matrix.Translation((0,0,.024))))
    cut(hg,C); add(hg,'gun',bev=.0009,seg=2,ang=25); rail(-.112,.112,.0555); rail(.113,.403,.0585); [screw((.122,s*.0205,.034),(0,s,0),.0032) for s in(-1,1)]; add(cy((.110,0,.034),(.116,0,.034),.0215,28),'gun',bev=.001)
    # 銃身・ガス筒・制退器
    add(lathe([(.112,.0125),(.20,.0125),(.205,.0095),(.300,.0095),(.302,.0118),(.330,.0118),(.332,.0088),(.468,.0088),(.468,.0080)],28),'steel',bev=.0005,seg=1); T(ITEMS[-1][0],Matrix.Translation((0,0,.034))); add(cy((.12,0,.053),(.315,0,.053),.0028,10),'steel',bev=0); add(bx((.316,0,.046),(.026,.018,.024)),'gun',bev=.002)
    mb=lathe([(.462,.0112),(.470,.0128),(.480,.0128),(.482,.0116),(.486,.0116),(.488,.0132),(.548,.0132),(.552,.0118),(.552,.0048),(.500,.0045)],32); cut(mb,[T(bx((0,0,0),(.0075,.05,.011)),Matrix.Translation((x,0,.0)) ) for x in(.502,.518,.534)]+[bx((x,0,.013),(.004,.010,.02)) for x in(.510,.526,.542)]); T(mb,Matrix.Translation((0,0,.034))); add(mb,'steel',bev=.0006,seg=2);
    # 肩当て
    add(lathe([(-.262,.0145),(-.258,.0155),(-.122,.0155),(-.118,.0178),(-.112,.0178)],28),'gun',bev=.0006); T(ITEMS[-1][0],Matrix.Translation((0,0,.032)))
    st=prof([(-.300,.052),(-.306,.046),(-.312,-.070),(-.306,-.080),(-.290,-.080),(-.280,-.066),(-.232,-.012),(-.170,.004),(-.158,.012),(-.158,.050),(-.166,.056),(-.290,.056)],-.0185,.0185); cut(st,[prof([(-.284,.006),(-.286,-.050),(-.246,-.006),(-.236,.006)],-.03,.03),cy((-.30,0,.032),(-.14,0,.032),.0162,28),bx((-.225,.0195,.040),(.09,.006,.012)),bx((-.225,-.0195,.040),(.09,.006,.012))]); add(st,'poly','body',.0028,3)
    bt=prof([(-.300,.056),(-.314,.050),(-.321,-.010),(-.319,-.078),(-.306,-.086),(-.300,-.080),(-.306,-.070)],-.0195,.0195); add(bt,'rub',bev=.003,seg=3); [add(bx((-.3185+.001*abs(i-4)*.2,0,.034-i*.013),(.004,.030,.004)),'rub',bev=.001,seg=1) for i in range(9)]
    add(prof([(-.200,-.004),(-.200,.006),(-.176,.006),(-.178,-.006)],-.010,.010),'gun',bev=.0012)
    # 弾倉（曲がった樹脂）
    def curve(t,o): a=-t*.42; c=Vector((.0655,0,-.030)); R_=.36; return (c.x+R_*(1-math.cos(a))*1.0+o*math.cos(a)*1.0,c.z-R_*math.sin(-a)+o*math.sin(a)*-1*-1)
    ts=np.linspace(-.10,1,14); F_=[curve(t,.0275) for t in ts]; K=[curve(t,-.0275) for t in ts]; mg=prof([*F_,*K[::-1]],-.0105,.0105); add(mg,'poly','mag',.0028,3,40)
    for s in(-1,1):
        for i in range(7): 
            t=.36+i*.085; a=curve(t,.021); b=curve(t,-.021); add(cy((a[0],s*.0104,a[1]),(b[0],s*.0104,b[1]),.0016,8),'poly','mag',0)
        a=[curve(t,.0) for t in np.linspace(.30,.92,8)]; [add(cy((p[0],s*.0104,p[1]),(q[0],s*.0104,q[1]),.0016,8),'poly','mag',0) for p,q in zip(a,a[1:])]
    a=curve(1.0,.031); b=curve(1.0,-.031); c=curve(1.05,-.031); d=curve(1.05,.031); add(prof([a,b,c,d],-.0135,.0135),'poly','mag',.0018,3)
    a=curve(-.10,0); [add(cy((a[0]-.024,s*.0045,a[1]+.004+(.0) ),(a[0]+.012,s*.0045,a[1]+.004),.0048,14),'brass','mag',.0004,1) for s in(1,)]; add(lathe([(a[0]+.012,.0044),(a[0]+.020,.0030),(a[0]+.030,.0005)],14),'copper','mag',0); T(ITEMS[-1][0],Matrix.Translation((0,.0045,a[1]+.004)))
    # 照準器（ダットサイト）
    z0=.066; add(prof([(-.030,z0-.004),(.034,z0-.004),(.030,z0+.019),(-.018,z0+.019)],-.013,.013),'gun',bev=.002,seg=3); 
    hs=prof([(-.0235,z0+.018),(.0235,z0+.018),(.0235,z0+.064),(.018,z0+.0695),(-.018,z0+.0695),(-.0235,z0+.064)],.004,.030,'x'); cut(hs,[prof([(-.0212,z0+.0205),(.0212,z0+.0205),(.0212,z0+.063),(.0167,z0+.0672),(-.0167,z0+.0672),(-.0212,z0+.063)],-.05,.05,'x')]); add(hs,'gun',bev=.0009,seg=2); 
    add(prof([(-.0214,z0+.0203),(.0214,z0+.0203),(.0214,z0+.0674),(-.0214,z0+.0674)],.024,.0255,'x'),'lens',bev=0); [add(cy((x,-.012,z0+.010),(x,-.019,z0+.010),.007,20),'gun',bev=.0008) for x in(.010,)]; [screw((x,.013,z0+.006),(0,1,0),.0042) for x in(-.016,.020)]; add(bx((.004,.0135,z0+.012),(.018,.003,.008)),'rub',bev=.001)
    # 前のにぎり・照準レーザー・予備の照門
    fg=prof([(.232,.012),(.276,.012),(.270,-.004),(.268,-.054),(.262,-.062),(.240,-.062),(.234,-.054),(.238,-.004)],-.0125,.0125); add(fg,'poly',bev=.0052,seg=4); [add(lathe([(z,.0133),(z+.003,.0133)],20),'poly',bev=.0005) or T(ITEMS[-1][0],Matrix.Translation((.2515,0,-.012))@Matrix.Rotation(math.pi/2,4,'Y')) for z in(.008,.018,.028,.038)]
    pq=prof([(.300,.0645),(.385,.0645),(.385,.0795),(.379,.083),(.305,.083),(.300,.079)],-.022,.020); add(pq,'gun',bev=.0022,seg=3); [add(cy((.384,y,.0735),(.392,y,.0735),.0072,20),'gun',bev=.0008) for y in(-.010,.009)]; [add(cy((.3921,y,.0735),(.3925,y,.0735),.0052,16),'lens',bev=0) for y in(-.010,.009)]; add(bx((.342,0,.0838),(.040,.018,.002)),'rub',bev=.0007); screw((.322,.020,.0735),(0,1,0),.004)
    tube_=[(.300,.018,.074),(.27,.024,.066),(.23,.0265,.050),(.20,.0265,.046)]; [add(cy(a,b,.0021,8),'rub',bev=0) for a,b in zip(tube_,tube_[1:])]
    lt=lathe([(.300,.0115),(.302,.0125),(.352,.0125),(.356,.0155),(.384,.0155),(.386,.0145),(.386,.0125),(.380,.0125)],24); T(lt,Matrix.Translation((0,.0385,.036))); add(lt,'gun',bev=.0006); add(cy((.3795,.0385,.036),(.380,.0385,.036),.0125,20),'lens',bev=0); add(bx((.335,.027,.036),(.030,.010,.014)),'gun',bev=.0015)
def sg():
    rc=prof([(-.110,.052),(-.118,.040),(-.112,-.006),(-.030,-.014),(.100,-.014),(.112,-.006),(.112,.046),(.104,.052)],-.0185,.0185); cut(rc,[bx((.045,-.0185,.030),(.082,.016,.024)),bx((.055,0,-.016),(.085,.026,.02))]); add(rc,'gun',bev=.0035,seg=4); add(bx((.045,-.012,.030),(.080,.006,.022)),'steel','bolt',.001); add(cy((.02,-.015,.030),(.02,-.034,.030),.0042,14),'steel','bolt',.0008)
    [screw((x,s*.0185,z),(0,s,0),.0038) for s in(-1,1) for x,z in((-.020,.0),(-.085,.012),(.092,.004))]
    add(lathe([(.108,.0135),(.150,.0128),(.520,.0112),(.524,.0112),(.524,.0092),(.40,.0092)],32),'gun',bev=.0005); T(ITEMS[-1][0],Matrix.Translation((0,0,.036))); add(lathe([(.108,.0132),(.440,.0132),(.442,.0142),(.462,.0142),(.466,.0110),(.470,.0090)],28),'gun',bev=.0008); T(ITEMS[-1][0],Matrix.Translation((0,0,.0085)))
    add(prof([(.430,.0),(.456,.0),(.456,.050),(.430,.050)],-.006,.006),'gun',bev=.0015); 
    hs=lathe([(.128,.0165),(.132,.0185),(.330,.0185),(.334,.0165)],28); cut(hs,[cy((x,-.04,.004+z),(x,.04,.004+z),.0035,12) for x in np.arange(.15,.33,.018) for z in(0,)]); T(hs,Matrix.Translation((0,0,.038))@Matrix.Diagonal((1,1,1.0,1))); 
    bpy.data.objects.remove(hs)
    fo=prof([(.165,-.018),(.170,-.026),(.178,-.028),(.345,-.028),(.353,-.024),(.356,-.016),(.356,.016),(.350,.024),(.172,.024),(.165,.016)],-.0225,.0225); cut(fo,[cy((.1,0,.0085),(.5,0,.0085),.0136,28),bx((.26,0,.036),(.3,.030,.04))]); add(fo,'poly','pump',.0062,4)
    for s in(-1,1): [add(T(bx((0,0,0),(.0035,.0022,.034)),Matrix.Translation((x,s*.0226,-.003))),'poly','pump',.0009,2) for x in np.arange(.188,.342,.0105)]
    [add(bx((.150,s*.0135,.008),(.10,.003,.010)),'steel','pump',.0008) for s in(-1,1)]
    rail(-.104,.104,.0525); add(prof([(-.090,.056),(-.058,.056),(-.062,.0625),(-.086,.0625)],-.0115,.0115),'gun',bev=.0014,seg=3); gs=cy((-.082,0,.0752),(-.074,0,.0752),.0142,40); cut(gs,[cy((-.1,0,.0752),(-.05,0,.0752),.0118,40)]); add(gs,'gun',bev=.0006,seg=2); fs=prof([(.486,.045),(.512,.045),(.506,.074),(.500,.074)],-.0018,.0018); add(fs,'gun',bev=.0008); [add(prof([(.484,.045),(.516,.045),(.512,.078),(.490,.078)],s*.010-.0016,s*.010+.0016),'gun',bev=.001) for s in(-1,1)]; add(cy((.4995,0,.0745),(.4975,0,.0745),.0034,16),'dot',bev=0)
    tg=prof([(-.052,-.012),(-.056,-.038),(-.044,-.044),(.012,-.044),(.026,-.030),(.026,-.012),(.018,-.012),(.018,-.028),(.008,-.038),(-.040,-.038),(-.047,-.032),(-.044,-.012)],-.0075,.0075); add(tg,'gun',bev=.0014); add(prof([(-.022,-.010),(-.010,-.010),(-.012,-.020),(-.007,-.033),(-.011,-.0345),(-.019,-.022)],-.0034,.0034),'steel','trig',.0009)
    st=prof([(-.112,.040),(-.112,-.008),(-.062,-.016),(-.066,-.040),(-.072,-.060),(-.074,-.085),(-.082,-.106),(-.118,-.104),(-.122,-.094),(-.116,-.050),(-.130,-.028),(-.180,-.034),(-.300,-.092),(-.312,-.092),(-.306,.026),(-.296,.032),(-.200,.034),(-.150,.030)],-.0175,.0175); add(st,'poly',bev=.0066,seg=4,ang=20); add(prof([(-.308,.030),(-.330,.026),(-.336,-.092),(-.314,-.096)],-.018,.018),'rub',bev=.004,seg=3)
    sh=bx((.005,.0225,.024),(.150,.006,.030)); add(sh,'nylon',bev=.0015)
    for i in range(6):
        x=-.060+i*.026; p='shell' if i==0 else 'body'; a=cy((x,.034,-.004),(x,.034,.040),.0102,20); add(a,'shell',p,.0008); add(cy((x,.034,-.014),(x,.034,-.003),.0106,20),'brass',p,.0008); add(cy((x,.034,-.0155),(x,.034,-.0138),.0118,20),'brass',p,.0004); add(bx((x,.0275,.012),(.024,.022,.017)),'nylon','body',.002)
def pack(name):
    out={}; dg=bpy.context.evaluated_depsgraph_get()
    for o,mat,part in ITEMS:
        e=o.evaluated_get(dg); me=e.to_mesh(); 
        import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); fl=[f for f in bm.faces]
        # 角度で なめらかさを 分ける：面積の重みつき
        bm.normal_update(); idx={}; P=[];N=[];E=[];F=[]
        for f in fl:
            r=[]
            for l in f.loops:
                v=l.vert; n=Vector((0,0,0)); 
                for g in v.link_faces:
                    if g.normal.dot(f.normal)>.72: n+=g.normal*(g.calc_area()*(1. if g.material_index==0 else .02)+1e-9)
                n=n.normalized() if n.length>0 else f.normal; k=(v.index,round(n.x,2),round(n.y,2),round(n.z,2),f.material_index)
                if k not in idx: idx[k]=len(P); P.append(v.co[:]); N.append(n[:]); E.append(float(f.material_index))
                r.append(idx[k])
            F+=[(r[0],r[i],r[i+1]) for i in range(1,len(r)-1)]
        bm.free(); e.to_mesh_clear(); d=out.setdefault(f'{part}:{mat}',[[],[],[],[],0]); d[0]+=P; d[1]+=N; d[2]+=E; d[3]+=[tuple(a+d[4] for a in f) for f in F]; d[4]+=len(P)
    np.savez(f'{S}/gun_{name}.npz',**{f'{k}|{a}':np.array(v[i],'u4' if a=='F' else 'f4') for k,v in out.items() for i,a in enumerate('PNEF')}); print(name,sum(len(v[3]) for v in out.values()),list(out))
    C=dict(gun=(.035,.036,.038),poly=(.03,.03,.028),steel=(.12,.12,.12),rub=(.02,.02,.02),lens=(.05,.1,.12),brass=(.55,.38,.14),copper=(.5,.25,.12),nylon=(.10,.09,.06),shell=(.35,.03,.02),dot=(.8,.8,.8),olive=(.06,.068,.036),wood=(.17,.07,.028),blue=(.028,.032,.042))
    for o,mat,part in ITEMS:
        for i,s in enumerate(o.material_slots):
            nm=f'{mat}{i}'; m=bpy.data.materials.get(nm)
            if not m: m=bpy.data.materials.new(nm); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=C[mat]; b.inputs['Base Color'].default_value=(*[min(1,x*(1+2*i*(mat in('gun','steel','blue')))) for x in c],1); b.inputs['Metallic'].default_value=1. if mat in('brass','copper','steel') else .4 if mat=='gun' else 0; b.inputs['Roughness'].default_value=.42 if mat!='poly' else .6
            s.link='OBJECT'; s.material=m
def shot(path,frm,to,ln=60,W=900):
    sc=bpy.context.scene; c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); CO.objects.link(c); sc.camera=c; c.location=frm; c.data.lens=ln; c.data.clip_start=.01; c.rotation_euler=(Vector(to)-Vector(frm)).to_track_quat('-Z','Y').to_euler(); w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(f'{S}/hdr/industrial_sunset_02_puresky_1k.hdr'); nt.links.new(e.outputs[0],nt.nodes['Background'].inputs[0]); sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=W; sc.render.resolution_y=W//2; sc.view_settings.exposure=1.2; sc.render.film_transparent=False; sc.render.filepath=path; bpy.ops.render.render(write_still=True)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'guns2.py')).read()); exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'guns3.py')).read()); n=sys.argv[1]; dict(ar=ar,sg=sg,sm=sm,mg=mg,pi=pi,dm=dm,br=br,db=db,rv=rv)[n](); pack(n); shot(f'{S}/g_{n}.png',(.35,1.15,.35),(.1,0,0)); shot(f'{S}/g_{n}2.png',(-.45,-.75,.35),(.06,0,.02))
