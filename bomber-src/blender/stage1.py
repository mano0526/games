# ステージ1 はらっぱ：石積みの庭あと。朝の光・草・野の花。 python stage1.py 出力の頭 [はば] [spp] [full|sun|both]
from lib import *
OUT=sys.argv[1];RX=int(sys.argv[2]) if len(sys.argv)>2 else 1408;SPP=int(sys.argv[3]) if len(sys.argv)>3 else 24;MODE=sys.argv[4] if len(sys.argv)>4 else 'full'
reset(11);import lib;rng=lib.rng
SUN=(-.62,.42,.86)
# ---- 石 ----
def stone_after(nt,L,b,c,tc,h):
    at=N(nt,'ShaderNodeAttribute',attribute_name='Col');sp=N(nt,'ShaderNodeSeparateColor');L.new(at.outputs[0],sp.inputs[0])
    # 角の すれ＝明るく、くぼみ＝土で 暗く
    e=N(nt,'ShaderNodeMix',data_type='RGBA');e.inputs[7].default_value=(.62,.55,.42,1);ml=N(nt,'ShaderNodeMath',operation='MULTIPLY');ml.inputs[1].default_value=.55;L.new(sp.outputs[1],ml.inputs[0]);L.new(ml.outputs[0],e.inputs[0]);L.new(c,e.inputs[6])
    d=N(nt,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY');d.inputs[7].default_value=(.34,.27,.19,1);L.new(sp.outputs[2],d.inputs[0]);L.new(e.outputs[2],d.inputs[6])
    # こけ
    ns=N(nt,'ShaderNodeTexNoise');ns.inputs['Scale'].default_value=22;ns.inputs['Detail'].default_value=6;L.new(tc.outputs['Object'],ns.inputs[0]);ad=N(nt,'ShaderNodeMath',operation='MULTIPLY_ADD');ad.inputs[1].default_value=.9;L.new(ns.outputs[0],ad.inputs[0]);ad.inputs[2].default_value=-.45;s2=N(nt,'ShaderNodeMath',operation='ADD');L.new(ad.outputs[0],s2.inputs[0]);L.new(sp.outputs[0],s2.inputs[1]);mr=N(nt,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');mr.inputs[1].default_value=.38;mr.inputs[2].default_value=.92;L.new(s2.outputs[0],mr.inputs[0])
    mc=N(nt,'ShaderNodeMix',data_type='RGBA');mc.inputs[6].default_value=(.028,.052,.008,1);mc.inputs[7].default_value=(.13,.17,.022,1);n2=N(nt,'ShaderNodeTexNoise');n2.inputs['Scale'].default_value=48;n2.inputs['Detail'].default_value=5;L.new(tc.outputs['Object'],n2.inputs[0]);L.new(n2.outputs[0],mc.inputs[0])
    o=N(nt,'ShaderNodeMix',data_type='RGBA');L.new(mr.outputs[0],o.inputs[0]);L.new(d.outputs[2],o.inputs[6]);L.new(mc.outputs[2],o.inputs[7])
    # こけは もり上がる
    bp=N(nt,'ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=.03;m3=N(nt,'ShaderNodeMath',operation='MULTIPLY');L.new(mr.outputs[0],m3.inputs[0]);L.new(n2.outputs[0],m3.inputs[1]);a3=N(nt,'ShaderNodeMath',operation='ADD');L.new(mr.outputs[0],a3.inputs[0]);L.new(m3.outputs[0],a3.inputs[1]);L.new(a3.outputs[0],bp.inputs['Height']);old=b.inputs['Normal'].links[0].from_socket;L.new(old,bp.inputs['Normal']);L.new(bp.outputs[0],b.inputs['Normal'])
    return o.outputs[2]
STONE=pbr('stone','rock_boulder_dry',.8,sat=.7,val=1.12,tint=(1,.94,.82),rough=1,bump=.5,vary=.10,after=stone_after)
WALL=pbr('wall','rock_boulder_dry',.7,sat=.75,val=.86,tint=(1,.93,.80),rough=1,bump=.6,vary=.18,after=stone_after)
def block(s,sx=.93,sy=.93,sz=.6,r=.055,carve=1,n=54,moss=.5,chip=1):
    v,nr,f=boxgrid(n,sx,sy,sz,r);q=v+s*13.7;top=nr[:,2]>.7;d=np.zeros(len(v))
    d+=(fbm(q,9,4,s)-.5)*.022+(fbm(q,2.2,3,s+3)-.5)*.03
    ed=np.clip(1-np.max(np.abs(nr),1),0,1)/.42;ch=fbm(q,4.2,3,s+9);c=np.clip((ch-.54)*7,0,1)*np.clip(ed*1.6,0,1)*chip;d-=c*.05
    crack=np.abs(fbm(q,2.6,3,s+21)-.5);ck=np.clip(1-crack/.012,0,1)*(vn(q,1.3,s+5)>.5);d-=ck*.018
    gr=np.zeros(len(v))
    if carve:
        u=np.maximum(np.abs(v[:,0]),np.abs(v[:,1]))*(.93/sx);R=np.hypot(v[:,0],v[:,1]);th=np.arctan2(v[:,1],v[:,0])
        g=np.clip(1-np.abs(u-.335)/.028,0,1);g=g*g*(3-2*g)
        pt=.115+.075*np.abs(np.cos(th*4));fl=np.clip((pt-R)/.018,0,1);dot=np.clip((.045-R)/.012,0,1);ring=np.clip(1-np.abs(R-.225)/.02,0,1);rec=np.clip((.30-u)/.02,0,1)
        t=top.astype(float);d-=t*(g*.026+rec*.020);d+=t*(fl*.024-dot*.02+ring*.014);gr=t*np.maximum(g,rec*.45*(1-fl)*(1-ring))
    v=v+nr*d[:,None]
    low=np.clip(1-v[:,2]/.16,0,1);mm=fbm(q,1.7,3,s+31);ms=np.clip((mm-.62+.18*moss)*3.2+gr*.35+low*.55,0,1)*np.where(top,1,.75)+np.clip(low-.3,0,1)*.4
    dirt=np.clip(gr*.75+ck*.9+low*.6+c*.15,0,1);wear=np.clip(ed*1.2,0,1)*(1-c)*np.clip((vn(q,6,s+2)-.25)*2,0,1)+c*.35
    return mesh(f'blk{s}',v,f,[STONE if carve else WALL],col=np.stack([np.clip(ms,0,1),np.clip(wear,0,1),dirt],1))
BL=[block(i,moss=[.2,.6,.95,.35,.75,.5,.1,.85][i]) for i in range(8)]
def isb(x,y):return x in(0,W-1) or y in(0,H-1)
HARD=[(x,y) for y in range(H) for x in range(W) if isb(x,y) or(x%2==0 and y%2==0)]
for x,y in HARD:
    if isb(x,y):continue
    X,Y=cell(x,y);obj('b',BL[rng.integers(8)],(X+rng.normal(0,.008),Y+rng.normal(0,.008),rng.uniform(-.02,.012)),(rng.normal(0,.008),rng.normal(0,.008),rng.integers(4)*math.pi/2+rng.normal(0,.012)))
# ---- 外の壁：二段の 石積み ＋ かさ石 ----
WC=[block(20+i,.985,.99,.30,.05,0,40,.55,1) for i in range(6)];WL=[block(30+i,1.0*w,.94,.40,.05,0,40,.6,1) for i,w in enumerate((.62,.8,1.0,.72,.9))];WLw=(.62,.8,1.0,.72,.9)
def wallrow(x0,y0,dx,dy,n):
    L=n;t=0
    while t<L-.05:
        k=rng.integers(5);w=min(WLw[k],L-t);X=x0+dx*(t+w/2);Y=y0+dy*(t+w/2);obj('w',WL[k],(X,Y,rng.uniform(-.03,0)),(0,0,0 if dx else math.pi/2),(w/WLw[k]*.99,1,1));t+=w
for y0 in(6,-6):wallrow(-7.5,y0,1,0,15)
for x0 in(-7,7):wallrow(x0,-5.5,0,1,11)
for x,y in HARD:
    if isb(x,y) and not(x in(0,W-1) and y in(0,H-1)):
        X,Y=cell(x,y);obj('c',WC[rng.integers(6)],(X,Y,.37+rng.uniform(-.015,.02)),(rng.normal(0,.012),rng.normal(0,.012),rng.integers(4)*math.pi/2+rng.normal(0,.02)))
PIL=[block(50+i,1.12,1.12,.78,.07,0,56,.7) for i in range(2)];CAP=[block(54+i,1.26,1.26,.2,.06,1,60,.6) for i in range(4)]
for i,(sx,sy) in enumerate(((-7,6),(7,6),(-7,-6),(7,-6))):obj('p',PIL[i%2],(sx,sy,-.03));obj('q',CAP[i],(sx,sy,.74),(0,0,i*math.pi/2))
# ---- 地面 ----
def ground_h(X,Y):
    ax,ay=np.maximum(np.abs(X)-7.6,0),np.maximum(np.abs(Y)-6.6,0);d=np.hypot(ax,ay);p=np.stack([X,Y,X*0],-1);return np.clip(d/3,0,1)**1.5*((fbm(p,.22,3,4)-.42)*1.6+.10*d*(Y>0)*.6)-.015*(d<.01)
gx=np.linspace(-26,26,521);gy=np.linspace(-13,20,331);GX,GY=np.meshgrid(gx,gy,indexing='ij');GZ=ground_h(GX,GY)+(fbm(np.stack([GX,GY,GX*0],-1),6,3,8)-.5)*.02;i=np.arange(GX.size).reshape(GX.shape);gf=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4)
SOIL=pbr('soil','brown_mud_leaves_01',.35,sat=.85,val=.62,coord='Object',bump=.6);obj('ground',mesh('g',np.stack([GX,GY,GZ],-1).reshape(-1,3),gf,[SOIL]))
def gz(x,y):return float(ground_h(np.array(x,float),np.array(y,float)))
# ---- 草 ----
GA=blade_mat('ga',(.15,.29,.03),(.24,.37,.05),(.46,.53,.13),.32);GB=blade_mat('gb',(.085,.20,.028),(.13,.27,.04),(.28,.41,.08),.32);GL=blade_mat('gl',(.08,.17,.02),(.20,.27,.04),(.46,.46,.13),.38)
FA=[patch(f'fa{i}',GA,5200,.052,.017,.9,1.0,hv=.35) for i in range(6)];FB=[patch(f'fb{i}',GB,5200,.066,.016,.7,1.0,hv=.4) for i in range(6)]
hs=set(HARD)
for y in range(1,H-1):
    for x in range(1,W-1):
        if (x,y) in hs:continue
        X,Y=cell(x,y);S=FA if (x+y)%2 else FB;obj('f',S[rng.integers(6)],(X,Y,-.004),(0,0,rng.integers(4)*math.pi/2))
DM,_n,_s,_L,_p=mat('daisy');_p.inputs['Base Color'].default_value=(.86,.85,.78,1);_p.inputs['Roughness'].default_value=.7;DY_,_n,_s,_L,_p=mat('daisyc');_p.inputs['Base Color'].default_value=(.75,.45,.02,1)
def daisy(i):
    n=9+i;v=[(0,0,.062)];f=[];mi=[]
    for k in range(n):
        a=k/n*6.283;b=.30;R=.036;r=.011
        q=len(v);v+=[(math.cos(a)*r,math.sin(a)*r,.062),(math.cos(a-b*.5)*R*.75,math.sin(a-b*.5)*R*.75,.066),(math.cos(a)*R,math.sin(a)*R,.060),(math.cos(a+b*.5)*R*.75,math.sin(a+b*.5)*R*.75,.066)];f.append((q,q+1,q+2,q+3));mi.append(0)
    for k in range(8):
        a=k/8*6.283;b=(k+1)/8*6.283;q=len(v);v+=[(0,0,.076),(math.cos(a)*.013,math.sin(a)*.013,.066),(math.cos(b)*.013,math.sin(b)*.013,.066),(0,0,.076)];f.append((q,q+1,q+2,q+3));mi.append(1)
    return mesh('daisy',v,f,[DM,DY_],mi=mi)
DS=[daisy(i) for i in range(3)]
for k in range(34):
    x=rng.integers(1,W-1);y=rng.integers(1,H-1)
    if (x,y) in hs:continue
    X,Y=cell(x,y);cx,cy=rng.uniform(-.38,.38,2)
    for j in range(rng.integers(1,5)):obj('ds',DS[rng.integers(3)],(X+cx+rng.normal(0,.07),Y+cy+rng.normal(0,.07),rng.uniform(-.01,.01)),(rng.normal(-.1,.2),rng.normal(0,.2),rng.uniform(0,6)),rng.uniform(.8,1.3))
# かたいブロックの 足もとの 草（ふちだけ）
TF=[patch(f'tf{i}',GL,60,.17,.016,1.0,.16,hv=.5) for i in range(5)]
for x,y in HARD:
    if isb(x,y):continue
    X,Y=cell(x,y)
    for k in range(rng.integers(5,9)):
        a=rng.integers(4)*math.pi/2;t=rng.uniform(-.46,.46);c,s=math.cos(a),math.sin(a);obj('t',TF[rng.integers(5)],(X+c*.475-s*t,Y+s*.475+c*t,-.01),(0,0,rng.uniform(0,6.3)),rng.uniform(.5,1.05))
for k in range(210):# 外壁の 内がわ
    s=rng.integers(4);t=rng.uniform(-1,1);X,Y={0:(t*6.4,5.47),1:(t*6.4,-5.47),2:(-6.47,t*5.4),3:(6.47,t*5.4)}[int(s)];obj('t',TF[rng.integers(5)],(X,Y,-.01),(0,0,rng.uniform(0,6.3)),rng.uniform(.5,1.1))
# 外の 草はら
OG=[patch(f'og{i}',[GA,GL,GB,GL][i%4],2600,.24,.022,1.0,1.25,clump=38,hv=.55) for i in range(8)]
def outside(x,y,m=.15):return abs(x)>7.5+m or abs(y)>6.5+m
for X in np.arange(-19,19.1,.82):
    for Y in np.arange(-8.6,15.6,.82):
        x=X+rng.uniform(-.2,.2);y=Y+rng.uniform(-.2,.2)
        if not outside(x,y,.35):continue
        pd=abs((x+13.2)-1.4*math.sin(y*.42))  # 左の 小道
        if pd<.75:continue
        s=rng.uniform(.55,1.25)*(.6 if pd<1.3 else 1);obj('o',OG[rng.integers(8)],(x,y,gz(x,y)-.02),(0,0,rng.uniform(0,6.3)),(1,1,s))
# ---- 岩・木・花・道具 ----
def put(n,x,y,s=1,rz=None,pick=None,skip=(),k=None,dz=0,rx=0,ry=0):
    A=asset(n,pick,skip);a=A[rng.integers(len(A)) if k is None else k%len(A)];return obj(n,a[1],(x,y,gz(x,y)+dz),(rx,ry,rng.uniform(0,6.3) if rz is None else rz),s)
def far(n,f,xr=(7.9,16.5),yr=(-7.4,13.5),m=.3):
    c=0
    while c<n:
        x=rng.uniform(-xr[1],xr[1]);y=rng.uniform(*yr)
        if outside(x,y,m) and abs((x+13.2)-1.4*math.sin(y*.42))>.8:f(x,y);c+=1
far(26,lambda x,y:put('rock_moss_set_01',x,y,rng.uniform(.12,.42),dz=-.06));far(30,lambda x,y:put('rock_moss_set_02',x,y,rng.uniform(.10,.36),dz=-.05))
far(230,lambda x,y:put('celandine_01',x,y,rng.uniform(3.2,5.2),pick='LOD1'))
far(150,lambda x,y:put('periwinkle_plant',x,y,rng.uniform(1.6,2.6),pick='LOD1'))
far(70,lambda x,y:put('dandelion_01',x,y,rng.uniform(4,6),pick='LOD1'));far(60,lambda x,y:put('weed_plant_02',x,y,rng.uniform(4,7),pick='LOD1'));far(26,lambda x,y:put('fern_02',x,y,rng.uniform(.8,1.5)))
far(46,lambda x,y:put('shrub_04',x,y,rng.uniform(3,5.5),pick='LOD1'));far(26,lambda x,y:put('shrub_03',x,y,rng.uniform(2.2,3.6),pick='LOD1'))
T=[('tree_small_02_LOD1')]
for x,y,s,r in((-11.2,8.9,1.05,.4),(12.2,8.2,1.15,2.2),(-17.0,4.6,1.2,4.0),(16.4,2.6,1.0,1.1),(4.6,11.6,.95,3.3),(-3.8,12.2,1.05,5.1),(17.2,-4.2,.9,.2),(-17.0,-3.6,.85,2.0)):
    for o in asset('tree_small_02',None,('leaves_','LOD0')):
        if o[0].endswith('LOD1'):obj('tree',o[1],(x,y,gz(x,y)-.1),(0,0,r),s)
tone('tree_small_02',1.1,1.5);tone('periwinkle',1.15,1.25);tone('celandine',1.1,1.3)
put('wooden_barrels_01',9.3,3.6,1.25,.3,pick='barrel');put('wicker_basket_01',9.4,-1.0,3.2,.5);put('watering_can_metal_01',-9.2,-2.6,3.2,2.2);put('wooden_crate_02',10.2,.6,1.5,.35,pick='_crate');put('wooden_lantern_01',9.2,5.1,1.7,.5)
put('tree_stump_01',-10.0,1.9,1.1,.8);put('stone_fire_pit',-10.6,-5.0,1.0,0)
# 小道
PATH=[block(70+i,.62,.5,.14,.05,0,26,.35,1) for i in range(5)]
for t in np.arange(-8,15,.46):
    for q in(-.33,.33):
        y=t+rng.uniform(-.08,.08);x=-13.2+1.4*math.sin(y*.42)+q+rng.uniform(-.08,.08);obj('pt',PATH[rng.integers(5)],(x,y,gz(x,y)-.07),(0,0,rng.uniform(-.5,.5)),rng.uniform(.8,1.15))
# 壁の上の 花・つた
for k in range(70):
    s=rng.integers(4);t=rng.uniform(-1,1);X,Y={0:(t*7,6.42),1:(t*7,-6.45),2:(-7.45,t*6),3:(7.45,t*6)}[int(s)];n=('periwinkle_plant','celandine_01','fern_02')[rng.choice(3,p=[.5,.35,.15])];A=asset(n,None if n=='fern_02' else 'LOD1');a=A[rng.integers(len(A))];obj('iv',a[1],(X,Y,rng.uniform(.1,.55)),(rng.uniform(-.5,.5),rng.uniform(-.5,.5),rng.uniform(0,6.3)),{'periwinkle_plant':1.8,'celandine_01':3.6,'fern_02':.7}[n]*rng.uniform(.7,1.2))
world('kloofendal_48d_partly_cloudy_puresky',.85,40,(.92,1,1.12));sun(SUN,4.6,(1,.86,.66),1.0)
c=camera(RX);c['sun']=[SUN[0],SUN[2],-SUN[1]];json.dump(c,open(OUT+'.json','w'))
print('物',len(bpy.data.objects))
if MODE in('full','both'):render(OUT+'_full.exr',SPP)
if MODE in('sun','both'):render(OUT+'_sun.exr',max(8,SPP//3),'sun')
