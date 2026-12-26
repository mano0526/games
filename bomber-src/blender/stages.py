# 舞台2〜6。 python stages.py 番号 出力の頭 [はば] [spp] [full|sun|both]
from kit import *
NO=int(sys.argv[1]);OUT=sys.argv[2];RX=int(sys.argv[3]) if len(sys.argv)>3 else 1024;SPP=int(sys.argv[4]) if len(sys.argv)>4 else 10;MODE=sys.argv[5] if len(sys.argv)>5 else 'full'
reset(20+NO);CK={}
def hard(ms,walls=(),dz=0,jit=.008):
    for x,y in HARD0+list(walls):
        if isb(x,y):continue
        X,Y=cell(x,y);obj('b',ms[R().integers(len(ms))],(X+R().normal(0,jit),Y+R().normal(0,jit),R().uniform(-.012,.006)+dz),(0,0,R().integers(4)*math.pi/2+R().normal(0,jit)))
def rim(top,corner=None,z=0):
    for x,y in HARD0:
        if not isb(x,y):continue
        X,Y=cell(x,y);c=x in(0,W-1) and y in(0,H-1)
        if c and corner:corner(X,Y)
        else:obj('w',top[R().integers(len(top))],(X,Y,z+R().uniform(-.008,.008)),(0,0,(0 if y in(0,H-1) else math.pi/2)+R().integers(2)*math.pi))
if NO==2:# ---- 港の 市場 ----
    sun_=(-.55,.50,.80);wood=pbr('wood','wood_planks',.8,sat=.9,val=1.25,vary=.25);pale=pbr('pale','hinoki_planks',.7,sat=.8,val=1.25,vary=.22)
    pave=[pbr(f'pv{i}','marble_01',.45,sat=.75,val=v,tint=t,bump=.35,vary=.13,after=groove(wear=(.9,.84,.7),wk=.35)) for i,(v,t) in enumerate(((1.05,(1,.90,.74)),(.92,(1,.86,.68))))]
    ter=pbr('ter','terracotta_floor_tiles',.9,sat=1.05,val=1.9,bump=.3,vary=.16,after=groove(wear=(.85,.45,.28),wk=.4));blu=plain('blu',(.03,.17,.36),.18,coat=.6,bumpn=.12,bs=9,vary=.25)
    op=lambda x,y:5<=x<=9 and 4<=y<=8
    floor_tiles([*pave,ter,blu],2,pick=lambda x,y,a,b:((3 if (x+y)%2==0 and a!=b else 2) if op(x,y) else (0 if R().random()<.6 else 1)))
    st=pbr('st','white_sandstone_blocks_02',.35,sat=.6,val=1.30,tint=(1,.95,.86),bump=.4,vary=.07,after=groove((.02,.16,.36),0,wear=(.95,.90,.80),wk=.5));hard([carved(i,st,pat='tile',chip=.6)[0] for i in range(6)])
    # はめこみの 青白タイル（十字の 花）
    wl=[carved(20+i,st,.99,.86,.40,.03,'snow',30,chip=.5)[0] for i in range(4)];TM=mat('mos');m,nt,ns,L,b=TM;tc=N(nt,'ShaderNodeTexCoord');sp=N(nt,'ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],sp.inputs[0])
    def mth(o,a,b=None,c=None):
        n=N(nt,'ShaderNodeMath',operation=o)
        for i,v in enumerate((a,b,c)):
            if v is None:continue
            if isinstance(v,(int,float)):n.inputs[i].default_value=v
            else:L.new(v,n.inputs[i])
        return n.outputs[0]
    X_,Y_=sp.outputs[0],sp.outputs[1];ax,ay=mth('ABSOLUTE',X_),mth('ABSOLUTE',Y_);r=mth('SQRT',mth('ADD',mth('MULTIPLY',X_,X_),mth('MULTIPLY',Y_,Y_)));th=mth('ARCTAN2',Y_,X_);pet=mth('ADD',.10,mth('MULTIPLY',.11,mth('ABSOLUTE',mth('COSINE',mth('MULTIPLY',th,2)))));inn=mth('LESS_THAN',r,pet);cen=mth('LESS_THAN',r,.055);rg=mth('LESS_THAN',mth('ABSOLUTE',mth('SUBTRACT',mth('MAXIMUM',ax,ay),.285)),.014);dia=mth('LESS_THAN',mth('ADD',mth('ABSOLUTE',mth('SUBTRACT',ax,.215)),mth('ABSOLUTE',mth('SUBTRACT',ay,.215))),.055)
    c=N(nt,'ShaderNodeMix',data_type='RGBA');c.inputs[6].default_value=(.80,.80,.74,1);c.inputs[7].default_value=(.025,.15,.40,1);L.new(mth('MAXIMUM',mth('MAXIMUM',inn,rg),dia),c.inputs[0]);c2=N(nt,'ShaderNodeMix',data_type='RGBA');c2.inputs[7].default_value=(.85,.50,.05,1);L.new(cen,c2.inputs[0]);L.new(c.outputs[2],c2.inputs[6]);L.new(c2.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.16;b.inputs['Coat Weight'].default_value=.5
    v,nr,f=boxgrid(20,.655,.655,.03,.01);mos=mesh('mos',v,f,[m])
    for x,y in HARD0:
        if not isb(x,y):X,Y=cell(x,y);obj('mo',mos,(X,Y,.572),(R().normal(0,.004),R().normal(0,.004),0))
    # 外わく：白い石の 低い塀に 素焼きの かわら
    PL_=carved(40,st,1.12,1.12,.74,.05,'snow',40,chip=.6)[0];potm=pbr('potm','terracotta_floor_tiles',.2,sat=.9,val=2.2,bump=.1);leaf=plain('leaf',(.10,.26,.04),.5,vary=.3);flw=[plain('fl1',(.80,.05,.16),.6),plain('fl2',(.90,.42,.04),.6),plain('fl3',(.85,.80,.78),.6)]
    def cor(X,Y):
        obj('p',PL_,(X,Y,0));lathe('pot',[(0,0),(.30,0),(.40,.10),(.46,.30),(.50,.34),(.50,.42),(.43,.42),(.41,.35),(0,.35)],potm,36,loc=(X,Y,.73));
        for k in range(150):
            a=R().uniform(0,6.3);q=R().random()**.5*.52;z=1.10+.30*(1-(q/.55)**2)*R().uniform(.6,1.1);s=R().uniform(.05,.10);n=V3((math.cos(a)*q*1.6,math.sin(a)*q*1.6,1)).normalized();o=obj('lf',LF[0] if k%3 else FLW[int(X>0)+(Y>0)&1],(X+math.cos(a)*q,Y+math.sin(a)*q,z),(0,0,0),s);o.rotation_euler=(n.to_track_quat('Z','Y').to_euler());o.rotation_euler.z+=R().uniform(0,6)
    LF=[mesh('lf',[(0,-1,0),(.5,0,.12),(0,1,-.1),(-.5,0,.12)],[(0,1,2,3)],[leaf])]
    def flo(m):
        V=[];F=[]
        for k in range(5):
            a=k/5*6.283;q=len(V);V+=[(0,0,.1),(math.cos(a-.5)*.6,math.sin(a-.5)*.6,.25),(math.cos(a)*1,math.sin(a)*1,.2),(math.cos(a+.5)*.6,math.sin(a+.5)*.6,.25)];F.append((q,q+1,q+2,q+3))
        return mesh('flo',V,F,[m])
    FLW=[flo(q) for q in flw];rim(wl,cor)
    tl=[]
    for i in range(3):
        n=16;a=np.linspace(0,np.pi,n);x=np.linspace(-.5,.5,12);A,Xq=np.meshgrid(a,x,indexing='ij');r_=.105+.004*i;P=np.stack([np.cos(A)*r_*(1+.12*(Xq+.5)),Xq*.98,np.sin(A)*r_*.9],-1).reshape(-1,3);q=np.arange(n*12).reshape(n,12);tl.append(mesh('tl',P,np.stack([q[:-1,:-1],q[:-1,1:],q[1:,1:],q[1:,:-1]],-1).reshape(-1,4),[potm]))
    for x,y in HARD0:
        if isb(x,y) and not(x in(0,W-1) and y in(0,H-1)):
            X,Y=cell(x,y);h=y in(0,H-1)
            for k in range(5):t=(k-2)*.2;obj('t',tl[R().integers(3)],(X+(t if h else 0),Y+(0 if h else t),.395+R().uniform(-.006,.006)),(R().normal(0,.02),R().normal(0,.02),(0 if h else math.pi/2)),(1,.98,1))
    ground(pbr('cb','patterned_cobblestone',.22,sat=.8,val=1.7,tint=(1,.90,.76),bump=.9),amp=.10)
    C=[((.62,.04,.03),(.80,.74,.62)),((.03,.16,.42),(.80,.76,.66)),((.80,.42,.03),(.82,.77,.66)),((.05,.30,.12),(.80,.76,.66))];CL=[stripe_cloth(f'cl{i}',*c) for i,c in enumerate(C)]
    fr=[('food_apple_01',1.5),('lemon',1.6),('food_pomegranate_01',1.5)]
    def stall(x,y,w,rz,i):
        T=awning(x,y,w,1.5,1.9,CL[i%4],wood,rz,.35)
        X,Y,_=T(0,-.75,0);bx('tb',(X,Y,.0),(w*.94,1.0,.62),pale,.02,rz,10)
        for k in range(int(w/.62)):
            for q in(0,1):
                a,b,_=T(-w/2+.42+k*.62,-.55-q*.44,0);crate(a,b,.62,.92,pale,rz);n,s=fr[(i+k)%3];pile(n,a,b,.70,s,15,rz=rz)
    for x,y,w,rz,i in((-11.2,4.6,3.2,1.15,0),(-11.6,.4,3.0,1.45,2),(-11.2,-4.2,3.0,1.8,1),(11.3,3.6,3.2,-1.2,1),(11.8,-.6,3.0,-1.5,3),(11.2,-5.0,3.0,-1.8,0),(-6.0,9.6,3.6,.08,3),(-1.4,10.0,3.4,-.04,0),(3.4,9.9,3.4,.05,2),(8.6,9.2,3.2,-.25,1)):stall(x,y,w,rz,i)
    ok=lambda x,y:abs(x)<10.3 and y>-8 and y<8.4
    far(12,lambda x,y:put('wooden_barrels_01',x,y,1.1,pick='barrel'),ok=ok);far(9,lambda x,y:put('wicker_basket_01',x,y,2.6),ok=ok);far(7,lambda x,y:put('Barrel_01',x,y,1.0) if 0 else put('wooden_crate_02',x,y,1.2,pick='_crate'),ok=ok);far(8,lambda x,y:(put('planter_pot_clay',x,y,1.6)),ok=ok)
    for x in(-9.0,9.1,-8.9,9.0):
        pass
    for x,y,s in((-9.0,7.9,1.6),(9.2,7.7,1.6),(-15,8,2.0),(15.5,7,2.0),(-15.5,-1,1.8),(15.8,-3,1.8)):group('potted_plant_01',x,y,s*1.5,1)
    world('qwantani_late_afternoon_puresky',.75,60,(1,.98,1.0));sun(sun_,5.0,(1,.82,.58),1.2)
if NO==3:# ---- 夜の 遺跡 ----
    sun_=(-.50,.46,.86);dk=[pbr(f'dk{i}','rock_boulder_cracked',.5,sat=.5,val=v,tint=(.72,.84,1.0),bump=.7,vary=.2,after=groove(wear=(.42,.48,.55),wk=.4,moss=(.05,.10,.04))) for i,v in enumerate((.75,.55))]
    floor_tiles(dk,1,gap=.03,rough=.022,r=.03,tilt=.008,dz=.018,h=.14)
    hs=pbr('hs','rock_boulder_cracked',.55,sat=.35,val=.62,tint=(.70,.80,1.0),bump=.6,vary=.12,after=groove((.10,.75,1.0),emit=2.6,wear=(.55,.62,.72),wk=.5,moss=(.04,.09,.05)));hard([carved(i,hs,pat='rune',sz=.62,moss=.7,chip=1)[0] for i in range(6)])
    ws=pbr('ws','rock_boulder_cracked',.6,sat=.4,val=.72,tint=(.74,.84,1.0),bump=.8,vary=.2,after=groove(wear=(.5,.56,.66),wk=.5,moss=(.05,.11,.05)));rm=[carved(20+i,ws,.98,.96,.52,.05,'snow',40,rough=.05,chip=1.5,moss=1)[0] for i in range(6)]
    cy=plain('cy',(.05,.30,.45),.12,emit=(.05,.55,1.0),es=.75,coat=.5);mg=plain('mg',(.30,.05,.40),.15,emit=(.65,.12,1.0),es=.62,coat=.5)
    def crystal(x,y,z,s,m,rx=0,ry=0):
        n=6;a=np.arange(n)/n*6.283;V=[(math.cos(q)*.16,math.sin(q)*.16,-.1) for q in a]+[(math.cos(q)*.20,math.sin(q)*.20,.55) for q in a]+[(.02,.01,1.0)];F=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)];T=[(n+i,n+(i+1)%n,2*n,2*n) for i in range(n)]
        me=CK.setdefault(m.name,mesh('cry',V+[V[-1]],F+[(a,b,c,2*n+1) for a,b,c,_ in T],[m],smooth=False));obj('cry',me,(x,y,z),(rx,ry,R().uniform(0,6)),s)
    pl=[carved(40+i,ws,1.14,1.14,.86,.07,'snow',46,rough=.04,chip=1.4,moss=.8)[0] for i in range(2)]
    def cor(X,Y):
        obj('p',pl[int(X>0)],(X,Y,0))
        for k in range(7):a=R().uniform(0,6.3);q=.0 if k==0 else R().uniform(.12,.32);t=q*1.4;crystal(X+math.cos(a)*q,Y+math.sin(a)*q,.84,(1.05 if k==0 else R().uniform(.4,.75)),cy if X*Y<0 else mg,-math.sin(a)*t,math.cos(a)*t)
    rim(rm,cor);ground(pbr('gd','brown_mud_leaves_01',.35,sat=.5,val=.5,tint=(.7,.85,1.0),bump=.7),amp=.9)
    GA=blade_mat('g3',(.02,.09,.06),(.04,.14,.08),(.10,.26,.20),.3);OG=[patch(f'og{i}',GA,1500,.26,.026,1.1,1.2,clump=26,hv=.6) for i in range(5)];far(260,lambda x,y:obj('o',OG[R().integers(5)],(x,y,lib.gz(x,y)-.02),(0,0,R().uniform(0,6.3)),(1,1,R().uniform(.5,1.2))),xr=(7.9,19),yr=(-8.5,15))
    far(70,lambda x,y:put('fern_02',x,y,R().uniform(.9,1.8)));far(26,lambda x,y:put('rock_moss_set_01',x,y,R().uniform(.2,.5),dz=-.06));far(8,lambda x,y:put('root_cluster_01',x,y,R().uniform(.8,1.4)),m=1.2)
    cap=[plain('mc1',(.05,.35,.42),.4,emit=(.06,.75,.85),es=.85),plain('mc2',(.35,.08,.42),.4,emit=(.75,.16,.95),es=.7)];stm=plain('mst',(.45,.55,.6),.6,emit=(.1,.3,.35),es=.5)
    def mush(x,y):
        z=lib.gz(x,y);c=cap[R().integers(2)]
        for k in range(R().integers(2,6)):
            s=R().uniform(.35,1.1);X,Y=x+R().normal(0,.22),y+R().normal(0,.22);t=(R().normal(0,.15),R().normal(0,.15),0);lathe('ms',[(.05,-.05),(.035,.2),(.04,.34)],stm,10,loc=(X,Y,z),rot=t,s=s);lathe('mc',[(.03,.33),(.20,.31),(.21,.34),(.17,.42),(.09,.48),(0,.50)],c,18,loc=(X,Y,z),rot=t,s=s)
    far(58,mush);far(9,lambda x,y:[crystal(x+R().normal(0,.3),y+R().normal(0,.3),lib.gz(x,y)-.1,R().uniform(.7,1.8),cy if R().random()<.6 else mg,R().normal(0,.35),R().normal(0,.35)) for _ in range(5)],m=1.0)
    def column(x,y,h,rx=0,ry=0,lie=0):
        n=64;P=[(0,0),(.62,0),(.62,.16),(.52,.22),(.46,.30)]+[(.44-.02*t,.30+h*t) for t in np.linspace(0,1,8)]+[(0,.30+h)];o=lathe('cl',P,ws,n,loc=(x,y,lib.gz(x,y)-.05+(0.4 if lie else 0)),rot=(rx,ry,R().uniform(0,3)),flute=lambda a:-.05*np.abs(np.sin(a*8))**.6);return o
    for a in((-9.4,6.6,1.9),(-10.4,2.2,2.6),(-9.6,-2.8,1.3),(9.6,6.2,2.7),(10.4,1.2,1.5),(9.7,-3.6,2.2),(-4.4,9.0,2.3),(4.6,8.9,2.1),(0.2,9.6,1.4)):column(*a)
    column(12.6,4.0,2.4,1.45,.2,1);column(-13.0,-.4,2.6,1.5,-.7,1);group('gothic_statue',0,11.2,2.2,0)
    world('qwantani_moon_noon_puresky',.42,30,(.55,.78,1.35));sun(sun_,2.7,(.62,.78,1.0),1.0)
if NO==4:# ---- 雪の 砦 ----
    sun_=(-.62,.36,.62);walls=[(4,3),(10,3),(4,9),(10,9)];icec={(x,y) for y in range(3,10) for x in range(3,12)}
    m,nt,ns,L,b=mat('snow');tc=N(nt,'ShaderNodeTexCoord');b.inputs['Base Color'].default_value=(.80,.85,.93,1);b.inputs['Roughness'].default_value=.62;b.inputs['Subsurface Weight'].default_value=.0;b.inputs['Specular IOR Level'].default_value=.35
    n1=N(nt,'ShaderNodeTexNoise');n1.inputs['Scale'].default_value=26;n1.inputs['Detail'].default_value=8;L.new(tc.outputs['Object'],n1.inputs[0]);bp=N(nt,'ShaderNodeBump');bp.inputs['Strength'].default_value=.5;bp.inputs['Distance'].default_value=.02;L.new(n1.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal']);SN=m
    def mound(s,sx,sy,h,n=44,r=.16,rough=.06):
        v,nr,f=boxgrid(n,sx,sy,h,min(r,h*.49));q=v+s*7.7;v=v+nr*((fbm(q,2.6,3,s)-.45)*rough*2+(fbm(q,9,3,s)-.5)*.012)[:,None];return mesh(f'md{s}',v,f,[SN],col=v*0+.5)
    # 雪の 床（ふみ荒らし）
    g=np.linspace(-7,7,421);g2=np.linspace(-6,6,361);X,Y=np.meshgrid(g,g2,indexing='ij');p=np.stack([X,Y,X*0],-1);Z=(fbm(p,1.4,4,2)-.5)*.07+(fbm(p,6,3,5)-.5)*.025;
    for k in range(260):# 足あと
        x,y,a=R().uniform(-6.4,6.4),R().uniform(-5.4,5.4),R().uniform(0,6.3);c,s=math.cos(a),math.sin(a);u,w=(X-x)*c+(Y-y)*s,-(X-x)*s+(Y-y)*c;d=(u/.10)**2+(w/.055)**2;Z-=np.exp(-d**2)*.028;Z+=np.exp(-(np.sqrt(d)-1.25)**2*9)*.008
    ic=(np.abs(X)<4.5)&(np.abs(Y)<3.5);e=np.minimum(4.5-np.abs(X),3.5-np.abs(Y))+(fbm(p,2.2,3,9)-.5)*.35;Z=np.where(e>.0,Z-np.clip(e*3,0,1)*.12,Z+np.exp(-(e/.16)**2)*.035);i=np.arange(X.size).reshape(X.shape);obj('sn',mesh('sn',np.stack([X,Y,Z],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4),[SN]))
    m,nt,ns,L,b=mat('ice');tc=N(nt,'ShaderNodeTexCoord');vo=N(nt,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE');vo.inputs['Scale'].default_value=.75;wn=N(nt,'ShaderNodeTexNoise');wn.inputs['Scale'].default_value=1.6;wn.inputs['Detail'].default_value=5;L.new(tc.outputs['Object'],wn.inputs[0]);av=N(nt,'ShaderNodeVectorMath',operation='MULTIPLY_ADD');av.inputs[1].default_value=(.9,.9,0);L.new(wn.outputs['Color'],av.inputs[0]);L.new(tc.outputs['Object'],av.inputs[2]);L.new(av.outputs[0],vo.inputs[0]);mr=N(nt,'ShaderNodeMapRange');mr.inputs[2].default_value=.030;mr.inputs[3].default_value=1;mr.inputs[4].default_value=0;L.new(vo.outputs[0],mr.inputs[0])
    n2=N(nt,'ShaderNodeTexNoise');n2.inputs['Scale'].default_value=1.1;n2.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],n2.inputs[0]);cr=N(nt,'ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(.045,.24,.40,1);cr.color_ramp.elements[0].position=.3;cr.color_ramp.elements[1].color=(.24,.58,.74,1);cr.color_ramp.elements[1].position=.72;L.new(n2.outputs[0],cr.inputs[0]);x=N(nt,'ShaderNodeMix',data_type='RGBA');x.inputs[7].default_value=(.72,.88,.96,1);ml=N(nt,'ShaderNodeMath',operation='MULTIPLY');ml.inputs[1].default_value=.75;L.new(mr.outputs[0],ml.inputs[0]);L.new(ml.outputs[0],x.inputs[0]);L.new(cr.outputs[0],x.inputs[6]);L.new(x.outputs[2],b.inputs['Base Color'])
    n3=N(nt,'ShaderNodeTexNoise');n3.inputs['Scale'].default_value=5;n3.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],n3.inputs[0]);r3=N(nt,'ShaderNodeMapRange');r3.inputs[1].default_value=.42;r3.inputs[2].default_value=.7;r3.inputs[3].default_value=.05;r3.inputs[4].default_value=.42;L.new(n3.outputs[0],r3.inputs[0]);L.new(r3.outputs[0],b.inputs['Roughness']);b.inputs['Coat Weight'].default_value=.6;b.inputs['Coat Roughness'].default_value=.05;obj('ice',mesh('ice',[(-5,-4,-.045),(5,-4,-.045),(5,4,-.045),(-5,4,-.045)],[(0,1,2,3)],[m]))
    st=pbr('st4','castle_brick_02_white',.5,sat=.4,val=.62,tint=(.80,.88,1.0),bump=.7,vary=.12,after=groove(wear=(.8,.86,.95),wk=.5));bl=[carved(i,st,.90,.90,.50,.04,'snow',40,rough=.03)[0] for i in range(5)];hard(bl,walls);cp=[mound(i,.96,.96,.20,r=.10) for i in range(6)]
    for x,y in HARD0+walls:
        if not isb(x,y):X_,Y_=cell(x,y);obj('cp',cp[R().integers(6)],(X_,Y_,.44),(0,0,R().integers(4)*math.pi/2))
    rw=[carved(20+i,st,.99,.90,.40,.04,'snow',30,rough=.04)[0] for i in range(4)];pl=carved(40,st,1.12,1.12,.80,.05,'snow',40,rough=.03)[0];irn=plain('irn',(.03,.03,.035),.45,.8);glw=plain('glw',(1,.5,.12),.4,emit=(1,.42,.08),es=9);cs=[mound(30+i,1.06,1.02,.30,r=.14,rough=.09) for i in range(5)];cc=mound(50,1.24,1.24,.26,r=.12)
    def lamp(x,y,z,s=1):
        bx('lp',(x,y,z),(.26*s,.26*s,.03*s),irn,.006);bx('lg',(x,y,z+.04*s),(.17*s,.17*s,.26*s),glw,.02)
        for a in(-1,1):
            for q in(-1,1):stick('ls',(x+a*.11*s,y+q*.11*s,z),(x+a*.11*s,y+q*.11*s,z+.32*s),.013*s,irn,6)
        lathe('lt',[(.19*s,0),(.16*s,.04*s),(.05*s,.13*s),(.02*s,.17*s),(0,.17*s)],irn,4,loc=(x,y,z+.32*s),rot=(0,0,math.pi/4),smooth=False);l=link(bpy.data.objects.new('l',bpy.data.lights.new('l','POINT')));l.data.energy=26*s;l.data.color=(1,.52,.18);l.data.shadow_soft_size=.12;l.location=(x,y,z+.55*s)
    rim(rw,lambda X_,Y_:(obj('p',pl,(X_,Y_,0)),obj('c',cc,(X_,Y_,.72)),lamp(X_,Y_,.94,1.25)))
    for x,y in HARD0:
        if isb(x,y) and not(x in(0,W-1) and y in(0,H-1)):X_,Y_=cell(x,y);obj('c',cs[R().integers(5)],(X_,Y_,.30),(0,0,(0 if y in(0,H-1) else math.pi/2)+R().integers(2)*math.pi))
    ground(SN,amp=1.0,nz=.03,z=-.22);lib.gz=(lambda f:lambda x,y:f(x,y)+.06)(lib.gz);far(26,lambda x,y:obj('md',cs[R().integers(5)],(x,y,lib.gz(x,y)-.12),(0,0,R().uniform(0,6)),R().uniform(.8,2.4)),m=.6)
    for x,y,s in((-9.7,6.9,1.0),(-11.6,3.7,1.25),(-10.0,-.3,.9),(-12.4,-3.2,1.2),(-9.6,-6.0,.8),(9.8,6.5,1.1),(12.2,3.6,1.3),(9.9,.6,.85),(12.4,-2.6,1.2),(9.8,-5.8,.85),(-6.8,9.4,1.2),(-2.6,10.0,1.0),(1.8,9.5,1.25),(6.0,9.8,1.05),(-14.6,7.6,1.5),(15.0,7.0,1.5),(-16,0,1.3),(16.2,-.4,1.3),(-9.0,11.6,1.4),(9.8,11.4,1.4)):
        A=asset('pine_sapling_medium' if R().random()<.0 else 'fir_sapling_medium',None);a=max(A,key=lambda q:q[2][2]);[obj('fir',a[1],(x+R().normal(0,.10),y+R().normal(0,.10),lib.gz(x,y)-.05),(0,0,R().uniform(0,6.3)),(s*3.0/a[2][2]*q,)*3) for q in (1,.93,.86,.78)]
    snowcap('fir',.42);far(12,lambda x,y:put('rock_moss_set_02',x,y,R().uniform(.3,.6),dz=-.05));snowcap('rock_moss',.35);lg=pbr('lg','rough_wood',.8,val=.9)
    for x,y in((-9.2,2.6),(9.3,-2.6)):
        for q in range(3):
            for k in range(3-q):stick('lg',(x-.6,y+(k-(2-q)/2)*.26,.14+q*.22),(x+.6,y+(k-(2-q)/2)*.26,.14+q*.22),.125,lg,14)
        obj('c',cs[0],(x,y,.55),(0,0,0),(.9,.35,.7))
    world('snow_field_2_puresky',.27,120,(.74,.92,1.30));sun(sun_,2.55,(1,.80,.58),1.0)
if NO==5:# ---- 夏祭りの 夜 ----
    sun_=(-.46,.42,.92);bd=[pbr(f'bd{i}','hinoki_planks',.55,sat=1.0,val=v,tint=(1,.80,.56),bump=.4,vary=.14,after=groove(wear=(.75,.55,.34),wk=.3)) for i,v in enumerate((.80,.62))]
    # 板ばりの 舞台：たての板
    pk=[]
    for i in range(6):
        v,nr,f=boxgrid(16,.242,1.99,.08,.010);q=v+i*3.3+5;d=(fbm(q*[1,.2,1],9,3,i)-.5)*.010;pk.append((v+nr*d[:,None],f))
    PK=[[mesh(f'pk{i}{j}',a,f,[m],col=np.stack([a[:,0]*0,np.clip(1.1-(.121-np.abs(a[:,0]))/.012,0,1)*.7,a[:,0]*0],1)) for i,(a,f) in enumerate(pk)] for j,m in enumerate(bd)]
    for a in range(52):
        for b in range(-4,4):
            y=b*2+1+(a%2);
            if abs(y)>6:continue
            e=abs(y)==6;obj('pk',PK[int(R().random()<.4)][R().integers(6)],(-6.375+a*.25,(5.5 if y>0 else -5.5) if e else y,-.08+R().uniform(-.006,0)),(0,0,0),(1,.5 if e else 1,1))
    lc=pbr('lc','rosewood_veneer1',.6,sat=.2,val=.10,bump=.08,rough=.35,after=groove((.95,.60,.16),metal=1,rough=.28,wear=(.5,.05,.03),wk=.5));lc2=pbr('lc2','rosewood_veneer1',.6,sat=1.5,val=.75,tint=(1.5,.20,.12),bump=.10,rough=.45,after=groove((.95,.60,.16),metal=1,rough=.28,wear=(.9,.25,.12),wk=.4));hard([carved(i,lc2,pat='frame',sz=.6,r=.03,rough=.004,chip=.12)[0] for i in range(3)],jit=.004)
    vm=pbr('vm','japanese_cedar_planks',.5,sat=1.2,val=.85,tint=(1.25,.22,.10),bump=.2,rough=.7,vary=.1);gd=plain('gd',(.95,.60,.18),.25,1.0);rl=[]
    # 欄干：朱の 柱と 横木
    base=[carved(20+i,pbr(f'bs{i}','rock_boulder_dry',.7,sat=.3,val=.75,bump=.5),.99,.96,.26,.03,'snow',30,rough=.02)[0] for i in range(2)]
    def cor(X,Y):obj('p',base[0],(X,Y,0),(0,0,0),(1.12,1.12,1.2));lathe('po',[(.20,0),(.20,.86),(.23,.88),(.23,.93),(.17,.95)],vm,28,loc=(X,Y,.3));lathe('gb',[(.18,0),(.20,.05),(.13,.10),(.13,.14),(.22,.22),(.24,.32),(.17,.42),(.06,.50),(0,.56)],gd,28,loc=(X,Y,1.23))
    rim(base,cor)
    for y in(6,-6):
        for h,r_ in((.40,.055),(.62,.07)):stick('ra',(-7,y,h),(7,y,h),r_,vm,16)
        for k in range(1,14):lathe('ps',[(.075,0),(.075,.44),(.10,.46),(.10,.50),(.03,.56),(0,.57)],vm if k%2 else gd,18,loc=(-7+k,y,.24))
    for x in(-7,7):
        for h,r_ in((.40,.055),(.62,.07)):stick('ra',(x,-6,h),(x,6,h),r_,vm,16)
        for k in range(1,12):lathe('ps',[(.075,0),(.075,.44),(.10,.46),(.10,.50),(.03,.56),(0,.57)],vm if k%2 else gd,18,loc=(x,-6+k,.24))
    ground(pbr('gd5','monastery_stone_floor',.22,sat=.6,val=.95,tint=(.95,.88,1.0),bump=.9),amp=.06)
    dw=pbr('dw','brown_planks_03',.8,sat=1.2,val=.8,tint=(1,.75,.5));C=[((.70,.05,.03),(.80,.74,.64)),((.05,.10,.42),(.80,.76,.68)),((.80,.36,.03),(.80,.76,.66)),((.42,.06,.30),(.80,.76,.70))];CL=[stripe_cloth(f'cl{i}',*c) for i,c in enumerate(C)]
    pr=[plain('la',(.9,.35,.12),.6,emit=(1,.26,.05),es=1.5),plain('lb',(.95,.75,.5),.6,emit=(1,.55,.20),es=1.35)];blk=plain('blk',(.02,.018,.02),.5);LN=[]
    for m in pr:
        t=np.linspace(0,1,25);r_=.17*np.sin(np.pi*(.16+.68*t))**.6+.006*np.cos(t*24*np.pi);LN.append((m,[(float(a),float(b*.40)) for a,b in zip(r_,t)]))
    LM=[None,None]
    def lantern(x,y,z,k,s=1):
        m,P=LN[k%2]
        if LM[k%2] is None:o=lathe('ln',P,m,24);LM[k%2]=o.data;bpy.data.objects.remove(o)
        obj('ln',LM[k%2],(x,y,z-.4*s),(0,0,0),s);lathe('lk',[(0,0),(.10*s,0),(.10*s,.04*s),(0,.04*s)],blk,14,loc=(x,y,z-.02*s));lathe('lk',[(0,0),(.09*s,0),(.09*s,.03*s),(0,.03*s)],blk,14,loc=(x,y,z-.43*s))
    def string(a,b,n,sag=.5,s=1.2):
        L=[]
        for i in range(41):t=i/40;L.append((a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t-sag*4*t*(1-t)))
        for i in range(0,40,4):stick('rp',L[i],L[i+4],.012,blk,5)
        for i in range(n):t=(i+.5)/n;q=L[int(t*40)];lantern(q[0],q[1],q[2],i,s)
    P_=[(-8.6,-7.0),(-8.7,-1.2),(-8.7,4.2),(-8.6,8.2),(-3.0,8.4),(3.0,8.4),(8.6,8.2),(8.7,4.2),(8.7,-1.2),(8.6,-7.0)]
    for x,y in P_:stick('pp',(x,y,0),(x,y,3.1),.07,dw,14)
    for a,b in zip(P_[:-1],P_[1:]):string((*a,3.0),(*b,3.0),6 if abs(a[0]-b[0])<1 else 7)
    def stall(x,y,w,rz,i):
        T=awning(x,y,w,1.6,2.1,CL[i%4],dw,rz,.35);X,Y,_=T(0,-.8,0);bx('tb',(X,Y,0),(w*.95,1.0,.7),dw,.02,rz,10);l=link(bpy.data.objects.new('l',bpy.data.lights.new('l','POINT')));l.data.energy=95;l.data.color=(1,.62,.28);l.data.shadow_soft_size=.3;q=T(0,-1.0,1.35);l.location=q
        for k in range(int(w/.6)):
            a,b,_=T(-w/2+.4+k*.6,-.95,0);n=('food_apple_01','lemon','food_pomegranate_01')[(i+k)%3];crate(a,b,.70,.9,bd[0],rz);pile(n,a,b,.78,1.5,14,rz=rz)
        for k in(-1,1):q=T(k*(w/2-.3),-1.72,1.7);lantern(*q,k+1,1.0)
    for x,y,w,rz,i in((-11.4,3.4,3.4,1.2,0),(-11.8,-1.2,3.2,1.5,1),(-11.4,-5.8,3.0,1.8,2),(11.4,3.0,3.4,-1.2,2),(11.8,-1.6,3.2,-1.5,3),(11.4,-6.0,3.0,-1.8,0),(-6.4,10.6,3.6,.05,3),(-1.9,10.9,3.6,0,0),(2.6,10.9,3.6,0,1),(7.0,10.5,3.6,-.1,2)):stall(x,y,w,rz,i)
    ok=lambda x,y:abs(x)<10.4 and y<8.8;far(9,lambda x,y:put('wooden_barrels_01',x,y,1.1,pick='barrel'),ok=ok);far(6,lambda x,y:put('wooden_crate_02',x,y,1.2,pick='_crate'),ok=ok)
    world('qwantani_dusk_2_puresky',.34,200,(.72,.70,1.45));sun(sun_,2.3,(1,.72,.46),2.5)
if NO==6:# ---- からくり工場 ----
    sun_=(-.52,.40,.88);BELT={(x,3) for x in range(3,12)}|{(x,9) for x in range(3,12)}|{(3,y) for y in range(3,10)}|{(11,y) for y in range(3,10)}
    pl=[pbr('pa','concrete_floor_worn_001',.5,sat=.5,val=1.10,tint=(1,.95,.88),bump=.5,vary=.12,after=groove(wear=(.45,.43,.40),wk=.5)),pbr('pb','metal_plate',.6,sat=.35,val=2.3,tint=(.85,.92,1.05),bump=.8,rough=.8,vary=.1,after=groove(wear=(.55,.55,.55),wk=.5))]
    floor_tiles(pl,1,skip=BELT,gap=.016,rough=.004,r=.010,tilt=.002,dz=.004,pick=lambda x,y,a,b:1 if 4<=x<=10 and 4<=y<=8 else 0)
    rb=plain('rb',(.050,.052,.058),.72,bumpn=.2,bs=60);yl=pbr('yl','green_metal_rust',.5,sat=.0,val=3.0,tint=(1.0,.62,.05),bump=.3,rough=.7);stl=pbr('stl','metal_plate_02',.5,sat=.25,val=2.2,bump=.4,rough=.6);b0=mesh('b0',*[boxgrid(6,1,1,.06,.002)[k] for k in(0,2)],[rb])
    for x,y in BELT:
        X,Y=cell(x,y);obj('bt',b0,(X,Y,-.065))
    bolt=plain('bo',(.45,.42,.38),.35,.9)
    for a,b,c,d in((-4.5,3.5,4.5,3.5),(-4.5,-3.5,4.5,-3.5),(-4.5,-3.5,-4.5,3.5),(4.5,-3.5,4.5,3.5),(-3.5,2.5,3.5,2.5),(-3.5,-2.5,3.5,-2.5),(-3.5,-2.5,-3.5,2.5),(3.5,-2.5,3.5,2.5)):
        L_=max(abs(c-a),abs(d-b));v_=a==c;bx('rl',((a+c)/2,(b+d)/2,-.04),(.05 if v_ else L_+.05,L_+.05 if v_ else .05,.062),yl,.008,0,24)
        for k in range(int(L_)+1):lathe('bo',[(.0,.0),(.016,0),(.016,.012),(0,.014)][::-1],bolt,6,loc=(a if v_ else a+k,b+k if v_ else b,.034),smooth=False)
    bm=pbr('bm','blue_metal_plate',.35,sat=1.0,val=2.1,tint=(.8,1,1.05),bump=.35,rough=.75,vary=.10,after=groove((.95,.55,.04),0,wear=(.62,.62,.62),wk=.8));hard([carved(i,bm,pat='frame',sz=.6,r=.03,rough=.004,chip=.25)[0] for i in range(4)],jit=.003)
    bt=[lathe('x',[(0,.018),(.030,.018),(.034,0)],bolt,6,smooth=False).data]
    for x,y in HARD0:
        if isb(x,y):continue
        X,Y=cell(x,y)
        for a in(-1,1):
            for b in(-1,1):obj('bo',bt[0],(X+a*.29,Y+b*.29,.598),(0,0,R().uniform(0,1)),1.2)
    # しまの 帯
    m,nt,ns,L,b=mat('hz');tc=N(nt,'ShaderNodeTexCoord');sp=N(nt,'ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],sp.inputs[0]);ad=N(nt,'ShaderNodeMath',operation='ADD');L.new(sp.outputs[0],ad.inputs[0]);L.new(sp.outputs[1],ad.inputs[1]);a2=N(nt,'ShaderNodeMath',operation='ADD');L.new(ad.outputs[0],a2.inputs[0]);L.new(sp.outputs[2],a2.inputs[1]);pp=N(nt,'ShaderNodeMath',operation='PINGPONG');pp.inputs[1].default_value=.25;L.new(a2.outputs[0],pp.inputs[0]);gt=N(nt,'ShaderNodeMath',operation='GREATER_THAN');gt.inputs[1].default_value=.125;L.new(pp.outputs[0],gt.inputs[0]);x_=N(nt,'ShaderNodeMix',data_type='RGBA');x_.inputs[6].default_value=(.75,.42,.03,1);x_.inputs[7].default_value=(.035,.034,.036,1);L.new(gt.outputs[0],x_.inputs[0]);nz=N(nt,'ShaderNodeTexNoise');nz.inputs['Scale'].default_value=7;nz.inputs['Detail'].default_value=8;L.new(tc.outputs['Object'],nz.inputs[0]);mr=N(nt,'ShaderNodeMapRange');mr.inputs[1].default_value=.60;mr.inputs[2].default_value=.68;L.new(nz.outputs[0],mr.inputs[0]);x2=N(nt,'ShaderNodeMix',data_type='RGBA');x2.inputs[7].default_value=(.30,.28,.26,1);L.new(mr.outputs[0],x2.inputs[0]);L.new(x_.outputs[2],x2.inputs[6]);L.new(x2.outputs[2],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.5;HZ=m
    for s_ in(1,-1):
        bx('w',(0,6*s_,0),(13.9,.90,.42),stl,.03,0,40);bx('w',(7*s_,0,0),(.90,12.9,.42),stl,.03,0,40);bx('hz',(0,6*s_,.41),(13.8,.62,.035),HZ,.008,0,40);bx('hz',(7*s_,0,.41),(.62,12.8,.035),HZ,.008,0,40)
    br=plain('br',(.72,.42,.14),.32,1.0,bumpn=.10,bs=14);cu=plain('cu',(.75,.30,.16),.35,1.0,bumpn=.10,bs=14)
    for i,(X,Y) in enumerate(((-7,6),(7,6),(-7,-6),(7,-6))):bx('cn',(X,Y,0),(1.16,1.16,.72),bm,.05,0,20);gear('g',.50,.12,12,br,(X,Y,.72),(0,0,i*.2));gear('g',.26,.10,9,cu,(X,Y,.84),(0,0,.3));lathe('hb',[(.10,0),(.10,.10),(.05,.14),(0,.15)],br,20,loc=(X,Y,.90))
    ground(pbr('gd6','concrete_floor_worn_001',.18,sat=.5,val=.62,tint=(1,.90,.78),bump=.5),amp=.0,nz=.004)
    # まわり：大きな 歯車・管・棚
    for x,y,z,r_,t,m,rx,ry in((-10.2,3.6,1.5,1.9,22,br,0,.75),(-10.6,.1,1.0,1.2,15,cu,0,.75),(-10.3,-3.6,1.5,2.1,24,br,0,.75),(10.2,2.8,1.7,2.2,24,cu,0,-.8),(10.4,-1.4,1.1,1.4,17,br,0,-.8),(10.2,-4.9,1.4,1.8,20,br,0,-.8),(-4.6,8.9,1.3,1.7,20,cu,1.2,0),(-1.2,9.0,1.0,1.2,15,br,1.2,0),(2.6,8.9,1.5,2.0,23,br,1.2,0),(6.3,9.0,1.1,1.4,17,cu,1.2,0)):gear('G',r_,.30,t,m,(x,y,z),(rx,ry,R().uniform(0,1)));o=stick('ax',(x,y,z),(x-(math.sin(ry)*-1.0 if ry else 0),y+(1.0 if rx else 0),z),.14,stl,16)
    pp=[cu,br,stl]
    for k,(y,z) in enumerate(((10.4,.5),(10.9,1.2),(11.5,.6),(12.2,1.7),(12.9,.8))):
        stick('pi',(-20,y,z),(20,y,z),.22+.05*(k%2),pp[k%3],20)
        for q in np.arange(-18,19,3.0):lathe('fl',[(.0,0),(.38,0),(.38,.12),(0,.12)],pp[k%3],20,loc=(q+k*.4,y,z),rot=(0,math.pi/2,0))
    for s_ in(-1,1):
        for k,(x,z) in enumerate(((12.4,.5),(13.0,1.3),(13.8,.6),(14.6,1.6))):stick('pi',(s_*x,-12,z),(s_*x,16,z),.22+.05*(k%2),pp[(k+1)%3],20);[lathe('fl',[(.0,0),(.38,0),(.38,.12),(0,.12)],pp[(k+1)%3],20,loc=(s_*x,q+k*.5,z),rot=(math.pi/2,0,0)) for q in np.arange(-10,14,3.2)]
    ok=lambda x,y:abs(x)<9.6 and y>-8.2 and y<8.1;far(7,lambda x,y:put('barrel_03',x,y,.95),ok=ok);far(5,lambda x,y:put('old_tyre',x,y,1.2),ok=ok);far(3,lambda x,y:group('metal_tool_chest',x,y,1.0,R().uniform(0,6)),ok=ok);far(4,lambda x,y:put('propane_tank',x,y,1.0),ok=ok);far(5,lambda x,y:put('wooden_crate_02',x,y,1.2,pick='_crate'),ok=ok)
    lw=plain('lw',(1,.7,.35),.4,emit=(1,.50,.16),es=1.7)
    for x,y in((-8.8,6.9),(8.8,6.9),(-8.8,-6.9),(8.8,-6.9),(0,8.2)):stick('lp',(x,y,0),(x,y,2.0),.05,stl,10);lathe('lb',[(0,0),(.13,.02),(.16,.12),(.10,.24),(0,.27)],lw,18,loc=(x,y,2.0));l=link(bpy.data.objects.new('l',bpy.data.lights.new('l','POINT')));l.data.energy=45;l.data.color=(1,.62,.30);l.data.shadow_soft_size=.2;l.location=(x,y,2.6)
    world('kloofendal_43d_clear_puresky',.42,70,(1.0,.98,1.0));sun(sun_,4.2,(1,.83,.60),1.6)
c=camera(RX);c['sun']=[sun_[0],sun_[2],-sun_[1]];json.dump(c,open(OUT+'.json','w'));print('物',len(bpy.data.objects))
if MODE in('full','both'):render(OUT+'_full.exr',SPP)
if MODE in('sun','both'):render(OUT+'_sun.exr',max(8,SPP//3),'sun')
