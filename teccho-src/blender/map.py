# 港のマップ：形・当たり・灯り・小物の置き場所
from lib import *
import lib
RED=(.42,.085,.06); BLU=(.06,.16,.27); GRN=(.10,.21,.15); ORG=(.55,.20,.05); GRY=(.42,.44,.44); WHT=(.72,.72,.69); YEL=(.66,.42,.06); TEAL=(.09,.27,.27); DK=(.13,.135,.14); STL=(.36,.37,.38)
z3=np.array([0,0,1.])
# ---- 文字と印の絵（4×8ます、それぞれ 512×256）
DEC={}
def decals(path):
    from PIL import Image,ImageDraw,ImageFont,ImageFilter
    W=2048; im=Image.new('RGBA',(W,W),(255,255,255,0)); d=ImageDraw.Draw(im); f=lambda s,b=True:ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',s)
    def cell(n,x,y,w,h,fn): fn(x,y,w,h); DEC[n]=(x/W,1-(y+h)/W,(x+w)/W,1-y/W)
    def tx(s,sz,c,ls=0):
        def g(x,y,w,h): b=d.textbbox((0,0),s,font=f(sz)); d.text((x+(w-b[2]+b[0])/2-b[0],y+(h-b[3]+b[1])/2-b[1]),s,font=f(sz),fill=c)
        return g
    w8=(232,230,222,255); cell('NORDVIK',0,0,1024,256,tx('NORDVIK',215,w8)); cell('KAIRYU',1024,0,1024,256,tx('KAIRYU',235,w8)); cell('OSTMARE',0,256,1024,256,tx('OSTMARE',200,w8)); cell('LINE',1024,256,512,256,tx('LINES',150,w8))
    for i,s in enumerate(('NDVU 482 117 6','KRYU 730 254 1','OSMU 118 902 3','NDVU 660 041 9')): cell(f'id{i}',(i%2)*1024,512+(i//2)*128,1024,128,tx(s,104,w8))
    def spec(x,y,w,h):
        for i,s in enumerate(('MAX GROSS  30 480 KG','                   67 200 LB','TARE          2 230 KG','                     4 920 LB','NET          28 250 KG','CU.CAP.      33.2 CU.M')): d.text((x+10,y+8+i*40),s,font=f(33),fill=w8)
    cell('spec',0,768,512,256,spec)
    def haz(x,y,w,h):
        for i in range(-4,20): d.polygon([(x+i*64,y+h),(x+i*64+32,y+h),(x+i*64+32+h,y),(x+i*64+h,y)],fill=(24,23,20,255) if 1 else 0)
    def hazard(x,y,w,h): d.rectangle((x,y,x+w,y+h),fill=(196,140,22,255)); t=Image.new('RGBA',(w,h),(0,0,0,0)); q=ImageDraw.Draw(t); [q.polygon([(i*64,h),(i*64+34,h),(i*64+34+h,0),(i*64+h,0)],fill=(26,25,22,255)) for i in range(-5,18)]; im.paste(t,(x,y),t)
    cell('hazard',512,768,1024,128,hazard)
    def big(s,c,sz=230): return tx(s,sz,c)
    cell('n3',1536,768,256,256,big('3',w8)); cell('n7',1792,768,256,256,big('7',w8)); cell('nA',0,1024,256,256,big('A',w8)); cell('nB',256,1024,256,256,big('B',w8)); cell('nC',512,1024,256,256,big('C',w8))
    def warn(x,y,w,h):
        d.polygon([(x+w/2,y+14),(x+w-14,y+h-26),(x+14,y+h-26)],fill=(212,160,24,255),outline=(20,20,20,255),width=10); d.text((x+w/2-20,y+84),'!',font=f(130),fill=(20,20,20,255))
    cell('warn',768,1024,256,256,warn)
    def sign(x,y,w,h): d.rounded_rectangle((x+4,y+4,x+w-4,y+h-4),18,fill=(208,204,192,255),outline=(150,24,18,255),width=12); d.text((x+34,y+28),'PIER 7',font=f(92),fill=(150,24,18,255)); d.text((x+36,y+134),'AUTHORIZED PERSONNEL ONLY',font=f(30),fill=(30,30,30,255)); d.text((x+36,y+176),'HARD HAT AREA',font=f(30),fill=(30,30,30,255))
    cell('sign',1024,1024,512,256,sign); cell('swl',1536,1024,512,256,tx('SWL 12 t',118,(30,28,24,255)))
    def arrow(x,y,w,h): d.polygon([(x+20,y+100),(x+300,y+100),(x+300,y+30),(x+w-20,y+128),(x+300,y+226),(x+300,y+156),(x+20,y+156)],fill=w8)
    cell('arrow',0,1280,512,256,arrow)
    def line(x,y,w,h): d.rectangle((x,y,x+w,y+h),fill=(200,150,40,255))
    cell('line',512,1280,512,64,line); cell('lw',512,1344,512,64,lambda x,y,w,h:d.rectangle((x,y,x+w,y+h),fill=w8))
    cell('DOCK',512,1408,512,128,tx('DRY DOCK 7',84,w8))
    cell('ship',1024,1280,1024,256,tx('HALCYON BAY',140,w8)); cell('ware',0,1536,2048,256,tx('NORDVIK TERMINAL  -  SHED 7',138,(214,206,186,255)))
    for i,k in enumerate((5,10,20,30,40)): cell(f'd{k}',i*256,1792,256,256,tx(str(k),190,w8))   # 訓練場の きょり
    J=lambda z:ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',z)   # 操車場：貨車の番号と 駅名（IPAゴシック）
    def jt(t,z,c=w8):
        def g(x,y,w,h): b=d.textbbox((0,0),t,font=J(z)); d.text((x+(w-b[2]+b[0])/2-b[0],y+(h-b[3]+b[1])/2-b[1]),t,font=J(z),fill=c,stroke_width=1,stroke_fill=c)
        return g
    for i,t in enumerate(('ワム 71428','トラ 40216','タキ 3557','コキ 1186')): cell(f'y{i}',1280+(i%2)*192,1792+(i//2)*64,192,64,jt(t,36))
    cell('yk',1280,1920,192,64,jt('三ツ木駅常備',28)); cell('ys',1472,1920,192,64,jt('荷 13 t',34)); cell('yw',1280,1984,384,64,jt('線路に おりるな',40,(150,24,18,255)))
    def eki(x,y,w,h): d.rectangle((x,y,x+w,y+h),fill=(222,220,210,255)); d.rectangle((x,y+186,x+w,y+206),fill=(30,62,110,255)); jt('三ツ木',92,(24,24,26,255))(x,y+6,w,104); jt('みつぎ',34,(24,24,26,255))(x,y+128,w,44); jt('はしば',26,(24,24,26,255))(x,y+208,128,44); jt('かやの',26,(24,24,26,255))(x+w-128,y+208,128,44)
    cell('eki',1664,1792,384,256,eki)
    # はがれ・かすれ
    a=np.array(im).astype(float); r=np.random.default_rng(5); n=np.zeros((W,W)); 
    for k,g in((8,.5),(24,.7),(90,.8),(400,.6)): t=Image.fromarray((r.random((k,k))*255).astype('u1')).resize((W,W),Image.BICUBIC); n+=np.array(t)/255.*g
    n/=2.6; n[1792:,1280:]=np.maximum(n[1792:,1280:],.385); a[...,3]*=np.clip((n-.30)/.10,0,1)*.93; a[...,:3]=np.where(a[...,3:]>0,a[...,:3]*(.80+.3*n[...,None]),a[...,:3]); Image.fromarray(np.clip(a,0,255).astype('u1')).save(path)
DT=[(1,1,1)] # 文字の色（明るいコンテナには 濃い紺）
def decal(name,P,off=.004,N=None):
    P=np.asarray(P,float); nv,nu=P.shape[:2]; N=nrm(np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0))) if N is None else N; u0,v0,u1,v1=DEC[name]; ax=P[0,-1]-P[0,0]; tt=(P[0]-P[0,0])@ax/max(ax@ax,1e-9); A,B=np.meshgrid(u0+(u1-u0)*tt,np.linspace(v0,v1,nv)); i=(np.arange(nv-1)[:,None]*nu+np.arange(nu-1)[None]).ravel(); mesh('decal',(P+N*off).reshape(-1,3),np.concatenate([np.c_[i,i+1,i+nu+1],np.c_[i,i+nu+1,i+nu]]),np.stack([A,B],-1).reshape(-1,2),tint=DT[0],N=N.reshape(-1,3))
def dquad(name,c,u,v,w,h,off=.006,k=2): c,u,v=[np.asarray(q,float) for q in(c,u,v)]; a=np.linspace(-.5,.5,k); decal(name,c+a[None,:,None]*w*u+a[:,None,None]*h*v,off)
decals(__import__('os').environ.get('DECAL','/tmp/decal.png'))
# ---- コンテナ
def container(x,y,z,yaw,L,tint,brand,cid,doors=(0,0),open_=False,nocol=False,far=False):
    """長さ L（6.06/12.19）。doors＝(＋x がわの開き角, −x がわ)"""
    W,H=2.438,2.591; m='paint'
    with at(T(x,y,z,yaw)):
        fr=.11
        for sx in(-1,1):
            for sy in(-1,1):
                box((sx*(L/2-.08),sy*(W/2-.07),H/2),(.16,.14,H-.24),m,tint,.012,lm=False)
                for zz in(.06,H-.06):   # すみの金具（穴つき）
                    box((sx*(L/2-.09),sy*(W/2-.08),zz),(.185,.168,.122),m,[t*.8 for t in tint],.014,lm=False)
                    for dx,dy,nn in((sx*.0935,0,(sx,0,0)),(0,sy*.085,(0,sy,0))):
                        t=np.linspace(0,2*np.pi,13)[:-1]; nn=np.array(nn,float); uu=np.array([-nn[1],nn[0],0]); c=np.array([sx*(L/2-.09)+dx*1.0,sy*(W/2-.08)+dy,zz])+nn*.0012; V=c+np.cos(t)[:,None]*uu*.034*1.5+np.sin(t)[:,None]*z3*.034; mesh('black',V,[[0,k,k+1] for k in range(1,11)],V[:,:2],(.02,.02,.02),0,np.repeat(nn[None],12,0))
        for sy in(-1,1):
            box((0,sy*(W/2-.045),H-.05),(L-.32,.07,.09),m,tint,.01,lm=False,step=.8); box((0,sy*(W/2-.05),.08),(L-.32,.08,.15),m,tint,.01,lm=False,step=.8)
            for px in((-1.03,1.03) if L<7 else (-1.05,1.05)): box((px,sy*(W/2-.03),.075),(.36,.012,.11),'black',(.03,.03,.03),.002,lm=False)
            P=corr((-sy*-(L/2-.16)*1 if sy<0 else (L/2-.16),sy*(W/2-.028),.155) if sy>0 else (-(L/2-.16),sy*(W/2-.028),.155),(-sy,0,0),z3,L-.32,H-.25,m,tint,nv=4)
            if open_ and not far: corr((-(L/2-.16),sy*(W/2-.066),.155) if sy>0 else ((L/2-.16),sy*(W/2-.066),.155),(sy,0,0),z3,L-.32,H-.25,m,[t*.55+.12 for t in tint],nv=4)
            # 社名は 波に そわせて
            if brand and not far:
                DT[0]=(.045,.085,.13) if tint is GRY else (1,1,1)
                w=min(L*.62,1.0*len(brand)*.62); cx=0; X0=P[0,:,0]; Y0=P[0,:,1]; o=np.argsort(X0); xs=np.unique(np.r_[np.linspace(cx-w/2,cx+w/2,30),X0[(X0>cx-w/2)&(X0<cx+w/2)]]); xs=xs[::-1] if sy>0 else xs; ys=np.interp(xs,X0[o],Y0[o]); hh=w/4; zs=np.linspace(1.30-hh/2,1.30+hh/2,3); decal(brand,np.stack([np.broadcast_to(xs,(3,len(xs))),np.broadcast_to(ys,(3,len(xs))),np.broadcast_to(zs[:,None],(3,len(xs)))],-1),.005,np.broadcast_to(np.array([0,sy,0.]),(3,len(xs),3)))
                ex=(L/2-1.05)*sy*-1; xs=np.unique(np.r_[ex-.62,ex+.62,X0[(X0>ex-.62)&(X0<ex+.62)]]); xs=xs[::-1] if sy>0 else xs; ys=np.interp(xs,X0[o],Y0[o]); zs=np.array([2.16,2.31]); decal(cid,np.stack([np.broadcast_to(xs,(2,len(xs))),np.broadcast_to(ys,(2,len(xs))),np.broadcast_to(zs[:,None],(2,len(xs)))],-1),.005,np.broadcast_to(np.array([0,sy,0.]),(2,len(xs),3))); DT[0]=(1,1,1)
        corr((-(L/2-.12),-(W/2-.08),H-.018),(1,0,0),(0,1,0),L-.24,W-.16,m,[t*.85 for t in tint],depth=.02,pitch=.21,nv=2)
        if open_:
            corr((-(L/2-.12),(W/2-.08),H-.05),(1,0,0),(0,-1,0),L-.24,W-.16,m,[t*.55+.12 for t in tint],depth=.02,pitch=.21,nv=2)
            A,B=np.meshgrid(np.linspace(-L/2+.05,L/2-.05,9),np.linspace(-W/2+.09,W/2-.09,3)); patch('plank',np.stack([A,B,A*0+.155],-1),np.stack([B,A],-1),(.62,.55,.48),0,np.broadcast_to(z3,(*A.shape,3)),(L,W))
        for sx in(-1,1):
            box((sx*(L/2-.06),0,H-.07),(.12,W-.3,.14),m,tint,.01,lm=False); box((sx*(L/2-.06),0,.085),(.12,W-.3,.15),m,tint,.01,lm=False)
            an=doors[0 if sx>0 else 1]
            if sx<0 and not open_ and an==0: corr((-(L/2-.02),(W/2-.15),.16),(0,-1,0),z3,W-.3,H-.3,m,tint,nv=2); continue
            for s in(-1,1):   # 左右の とびら
                w=W/2-.15; hinge=np.array([sx*(L/2-.03),s*(W/2-.145),0]); ang=an*(1 if s*sx<0 else -1)*-1
                with at(T(*hinge,math.atan2(-s,0) if 1 else 0)):  # x軸＝とびらの はば方向（中心へ）
                    out=np.array([0,1.,0])*(1 if (s>0)==(sx>0) else -1)
                    with at(T(yaw=(-1 if out[1]>0 else 1)*-an if an else 0)):
                        box((w/2,0,H/2),(w-.01,.045,H-.32),m,tint,.008,uvr=0)
                        for zz in(.42,.95,1.55,2.12): box((w/2,out[1]*.028,zz),(w-.12,.02,.05),m,[t*.9 for t in tint],.006,lm=False)
                        for q in(.27,.80):
                            seg((q*w,out[1]*.066,.10),(q*w,out[1]*.066,H-.10),.0165,'steel',STL,8)
                            for zz in(.17,.62,1.25,1.9,H-.19): box((q*w,out[1]*.05,zz),(.11,.05,.07),m,[t*.75 for t in tint],.008,lm=False)
                            box((q*w+(.13 if q<.5 else -.13),out[1]*.082,1.10),(.34,.014,.035),'steel',STL,.004,lm=False)
                        for zz in(.35,1.0,1.65,2.25): seg((0,out[1]*.03,zz-.07),(0,out[1]*.03,zz+.07),.022,m,tint,8)
                        for e in((0.012,H/2),(w-.012,H/2)): box((e[0],out[1]*.012,e[1]),(.02,.05,H-.34),'black',(.03,.03,.03),.006,lm=False)
                        if not far and s>0:
                            u=np.array([-out[1],0,0]); dquad(cid,(w*.53,out[1]*.024,2.28),u,z3,.92,.115); dquad('spec',(w*.53,out[1]*.024,1.83),u,z3,.52,.26)
        if not nocol:
            if open_:
                for sy in(-1,1): solid((0,sy*(W/2-.05),H/2),(L,.1,H))
                solid((0,0,H-.03),(L,W,.07)); solid((0,0,.075),(L-.05,W,.15))
                for sx,an in((1,doors[0]),(-1,doors[1])):
                    if an>2.4:
                        for s in(-1,1): solid((sx*(L/2-.55),s*(W/2+.045),H/2),(1.1,.05,H))
            else: solid((0,0,H/2),(L,W,H))
# ---- 地面
def ground():
    def g(x0,x1,y0,y1,mat,z=0,st=1.): 
        A,B=np.meshgrid(np.linspace(x0,x1,int((x1-x0)/st)+1),np.linspace(y0,y1,int((y1-y0)/st)+1)); patch(mat,np.stack([A,B,A*0+z],-1),np.stack([A,B],-1),(1,1,1),0,np.broadcast_to(z3,(*A.shape,3)),(x1-x0,y1-y0))
    with at(dens=1.3): g(-24,24,-14.4,-4,'conc'); g(-24,24,-3.7,17,'cobble')
    with at(dens=1.05): g(-38,-24,-14.4,9,'conc'); g(-32,-24,9,17,'conc'); g(24,38,-14.4,17,'conc')
    for sx in(-1,1):   # 横の 置き場との 境目
        y=-3.7
        while y<17: l=min(rng.uniform(.85,1.25),17-y); box((sx*24,y+l/2,-.09),(.292,l-.008,.2),'granite',[rng.uniform(.8,1.05)]*3,.014,skip='b',step=0); y+=l
    with at(dens=.45): g(-60,-38,-14.4,30,'conc',-.002,4); g(-38,-32,9,30,'conc',-.002,3); g(-32,-24,17,30,'conc',-.002,4); g(38,64,-14.4,30,'conc',-.002,4); g(24,38,17,30,'conc',-.002,4); g(-24,24,17,44,'conc',-.002,4)
    x=-24.
    while x<24:   # 境目の みかげ石
        l=rng.uniform(.85,1.25); l=min(l,24-x); box((x+l/2,-3.85,-.09),(l-.008,.292,.2),'granite',[rng.uniform(.8,1.05)]*3,.014,skip='b',step=0,yaw=rng.normal(0,.002)); x+=l
    x=-60.
    while x<60:   # 岸の ふち石
        l=rng.uniform(1.4,1.9); box((x+l/2,-14.72,-.06),(l-.012,.62,.30),'granite',[rng.uniform(.72,1.)]*3,.03,skip='b',step=.6); x+=l
    for k in range(-6,7): A,B=np.meshgrid(np.linspace(k*10-5,k*10+5,11),np.linspace(-2.9,-.12,5)); patch('conw',np.stack([A,A*0-14.95,B],-1),np.stack([A,B],-1),(.8,.8,.8),0,None,(10,2.8))
    for yy in(-13.35,-6.35):   # クレーンの レール
        for dx in range(-5,5): bar((dx*8,yy,.012),((dx+1)*8,yy,.012),.07,.05,'steel',(.42,.36,.31)); 
        for s in(-1,1): bar((-40,yy+s*.075,-.001),(40,yy+s*.075,-.001),.045,.012,'steel',(.25,.19,.15))
    for x in(-34,-27,-20,-13.5,-7.2,13.5,27.5,34): bollard(x,-14.2)
    for i,x in enumerate(np.arange(-35.2,36,4.4)):  # 岸の タイヤ（防舷材）
        PROP.append(('old_tyre',T(x,-15.12,-.62,0,0,0,1.55),None))
    dquad('line',(-14,-11.9,.002),(1,0,0),(0,1,0),14,.13,.004,14); dquad('line',(12,-11.9,.002),(1,0,0),(0,1,0),16,.13,.004,16)
    dquad('n7',(-1.2,-11,.002),(1,0,0),(0,1,0),1.6,1.9,.004,3); dquad('arrow',(1.2,2.2,.03),(0,1,0),(-1,0,0),2.2,1.1,.006,4)
    for x0,x1 in((-40,0.60),(2.50,7.15),(9.25,16.95),(18.95,25.00),(26.90,40)): solid(((x0+x1)/2,-15.05,4),(x1-x0,.3,9),0,1)     # 海へは 落ちない（見えない かべ。船へ わたる 橋の 所だけ あける）
def bollard(x,y):
    t=np.linspace(0,1,14); pr=[(.21,0),(.21,.03),(.165,.045),(.14,.10),(.135,.26),(.15,.31),(.215,.345),(.235,.385),(.225,.43),(.16,.462),(.0,.47)]; V=[];U=[]
    for r,z in pr:
        for a in np.linspace(0,2*np.pi,25): V.append((x+r*math.cos(a),y+r*math.sin(a),z)); U.append((a*.2,z+r))
    i=(np.arange(len(pr)-1)[:,None]*25+np.arange(24)[None]).ravel(); mesh('steel',V,np.concatenate([np.c_[i,i+1,i+26],np.c_[i,i+26,i+25]]),U,(.17,.15,.14),.2); solid((x,y,.22),(.36,.36,.44))
    for k in range(3):   # まいた ロープ
        a=np.linspace(0,2*np.pi,30); tube(np.c_[x+.158*np.cos(a),y+.158*np.sin(a),.13+k*.042+.006*np.sin(a*2+k)],.021,'rope',(1,1,1),7)
# ---- 倉庫 A（中に入れる）
def shedA():
    X0,X1,Y0,Y1=-22,-6,4.2,17; H=6.4; BR=(.70,.60,.56)
    wall((X0,Y0),(X1,Y0),0,H,.42,'brick','plaster',[(5.0,9.4,0,4.0),(1.2,3.4,2.6,4.6),(11.2,14.6,2.6,4.6)],BR)
    wall((X1,Y0),(X1,Y1),0,H,.42,'brick','plaster',[(2.6,5.0,1.05,2.7),(8.0,10.0,0,2.75),(10.35,11.85,3.2,5.35)],BR)
    wall((X1,Y1),(X0,Y1),0,H,.42,'brick','plaster',[(3,5.4,3.6,5.4),(9,11.4,3.6,5.4)],BR); wall((X0,Y1),(X0,Y0),0,H,.42,'brick','plaster',[(4.6,6.2,3.2,5.4),(8.6,11,3.4,5.2),(1.6,3.6,0,2.75)],BR)
    with at(dens=1.1):
        A,B=np.meshgrid(np.linspace(X0+.2,X1-.2,17),np.linspace(Y0+.2,Y1-.2,14)); patch('conc',np.stack([A,B,A*0+.035],-1),np.stack([A,B],-1),(.92,.9,.88),0,np.broadcast_to(z3,(*A.shape,3)),(X1-X0,Y1-Y0))
    for a in((X0+5.0,X0+9.4,Y0),): box(((a[0]+a[1])/2,Y0,.012),(4.4,.44,.05),'granite',(.8,.8,.8),.01)
    box((X1,Y0+9,.012),(.44,2,.05),'granite',(.8,.8,.8),.01)
    # 石の まぐさ・窓台・帯
    for x,w in((X0+7.2,5.0),(X0+2.3,2.8),(X0+12.9,4.0)): z=4.0 if w==5.0 else 4.6; box((x,Y0-.19,z+.17),(w,.16,.34),'granite',(.86,.83,.78),.02,col=False)
    for x,w in((X0+2.3,2.6),(X0+12.9,3.8)): box((x,Y0-.24,2.54),(w,.26,.12),'granite',(.8,.78,.74),.02)
    for y,w,z in((Y0+3.8,2.8,2.87),(Y0+9,2.5,2.92),(Y0+11.1,2.0,5.5)): box((X1+.19,y,z),(.16,w,.32),'granite',(.86,.83,.78),.02)
    box((X1+.24,Y0+3.8,.99),(.26,2.7,.12),'granite',(.8,.78,.74),.02)
    box(((X0+X1)/2,Y0-.1,6.2),(X1-X0+.6,.32,.18),'granite',(.7,.68,.65),.03); box((X1+.1,(Y0+Y1)/2,6.2),(.32,Y1-Y0+.3,.18),'granite',(.7,.68,.65),.03)
    for x in(X0+.1,X0+4.3,X0+10.2,X1-.05): box((x,Y0-.24,3.05),(.5,.14,6.1),'brick',(.92,.9,.9),.012,col=True)
    window(X0+2.3,Y0,3.6,2.2,2.0,0,4,3); window(X0+12.9,Y0,3.6,3.4,2.0,0,6,3)
    window(X1,Y0+3.8,1.875,2.4,1.65,math.pi/2,4,3,.35); 
    for x in(X1-4.2,X1-10.2): window(x,Y1,4.5,2.4,1.8,math.pi,4,3)
    window(X0,Y1-9.8,4.3,2.4,1.8,-math.pi/2,4,3)
    for y,w,z in((Y1-5.4,2.1,5.55),(Y1-2.6,2.5,2.92)): box((X0-.19,y,z),(.16,w,.32),'granite',(.86,.83,.78),.02)
    box((X0,Y1-2.6,.012),(.44,2,.05),'granite',(.8,.8,.8),.01)
    deck(-25.6,-22.21,10.6,12.8,3.2,rail='wns',gap={'s':(-25.5,-24.3)}); stairs((-24.9,6.2,0),(-24.9,10.6,3.2),1.1)   # 西の 外階段
    for x,y in((-25.45,10.75),(-25.45,12.65),(-22.5,12.65)): ibeam((x,y,0),(x,y,3.05),.14,.14,'steel',DK); solid((x,y,1.5),(.16,.16,3))
    # 巻き上げ戸（半分あいている）
    x0,x1=X0+5.0,X0+9.4; n=22; zz=np.linspace(2.75,4.05,n*2+1); prof=np.where(np.arange(n*2+1)%2==0,0,.022)
    for s,fl in((1,False),(-1,True)):
        A,B=np.meshgrid(np.linspace(x0,x1,8),zz); patch('shutter',np.stack([A,np.broadcast_to((Y0+.05-prof*s-.004*s)[:,None],A.shape),B],-1),np.stack([A,B],-1),(.75,.78,.78),0,None,(4.4,1.5),flip=fl)
    box(((x0+x1)/2,Y0+.05,2.71),(4.4,.06,.10),'steel',(.3,.3,.3),.01); solid(((x0+x1)/2,Y0+.05,3.4),(4.4,.08,1.4))
    for x in(x0+.03,x1-.03): box((x,Y0+.05,2.0),(.10,.14,4.0),'steel',(.28,.27,.26),.01)
    # 屋根：骨と波板
    ym=(Y0+Y1)/2; hr=9.0; ov=.7; sl=math.atan2(hr-H,ym-Y0); Ls=(ym-Y0)/math.cos(sl)+ov; 
    for s in(-1,1):
        y0=ym-s*0; v=np.array([0,-s*math.cos(sl),-math.sin(sl)]); o=np.array([X1+.5,ym,hr+.25]) if s<0 else np.array([X0-.5,ym,hr+.25])
        for k in range(4):
            LL=(X1-X0+1)/4; q=o+np.array([-LL*k if s<0 else LL*k,0,.012*(k%2)]); u=np.array([-1 if s<0 else 1,0,0.])
            # n = u×v が 外（上）向きに なるように
            if np.cross(u,v)[2]<0: q=q+u*LL; u=-u
            corr(q,u,v,LL,Ls,'corr',(.62,.6,.58),depth=.028,pitch=.12,flat=.022,nv=5); q2=q+u*LL-np.array([0,0,.035]); corr(q2,-u,v,LL,Ls,'corr',(.5,.48,.47),depth=.028,pitch=.12,flat=.022,nv=5)
    tube([(X0-.55,ym,hr+.28),(X1+.55,ym,hr+.28)],.14,'corr',(.5,.48,.46),10)
    for x in np.linspace(X0+2.6,X1-2.6,5):
        a=np.array([x,Y0+.2,H-.1]); b=np.array([x,Y1-.2,H-.1]); c=np.array([x,ym,hr+.05]); ibeam(a,b,.14,.18,'steel',DK); ibeam(a+z3*.12,c,.14,.18,'steel',DK); ibeam(c,b+z3*.12,.14,.18,'steel',DK); bar(c,(x,ym,H),.08,.08,'steel',DK)
        for t in(.33,.66): 
            for e in(a,b): p=e+(c-e)*t; bar(p,(x,p[1],H),.07,.07,'steel',DK); bar(p,(x,(p[1]+ym)/2 if t>.5 else p[1]+(ym-e[1])*.33,H),.06,.06,'steel',DK)
    for t in(.18,.5,.82):
        for s in(-1,1): y=ym+s*(ym-Y0)*t; z=hr-(hr-H)*t+.17; ibeam((X0,y,z),(X1,y,z),.08,.12,'steel',DK)
    # けた（切り妻の 三角の壁）
    for x,s in((X0,-1),(X1,1)):
        n=12; Y=np.linspace(Y0-.2,Y1+.2,n*2+1); Z=H+(hr+.2-H)*(1-np.abs(Y-ym)/(ym-Y0+.2)); 
        for q,mt,fl in((.21,'brick',s<0),(-.21,'plaster',s>0)): P=np.stack([np.stack([np.full_like(Y,x+s*q),Y,H+(Z-H)*t],-1) for t in np.linspace(0,1,5)]); patch(mt,P,np.stack([P[...,1],P[...,2]],-1),BR if mt=="brick" else (1,1,1),0,None,(Y1-Y0,2.6),flip=fl)
    # 中二階（z=3.2）：西と北
    deck(-21.7,-18.2,8.2,16.7,3.2,rail='se',gap={'s':(-20.9,-19.7),'e':(14.6,16.7)}); deck(-18.2,-6.21,14.6,16.7,3.2,rail='s')
    stairs((-20.3,3.0+.9,0),(-20.3,8.2,3.2),1.1)
    for x,y in((-18.4,8.5),(-18.4,14.8),(-14.5,14.8),(-10.2,14.8),(-6.6,14.8),(-21.4,8.5)): ibeam((x,y,0),(x,y,3.05),.16,.16,'steel',DK); box((x,y,.05),(.3,.3,.03),'steel',DK,.006,lm=False); solid((x,y,1.5),(.18,.18,3)); bolts([(x+a,y+b,.065) for a in(-.11,.11) for b in(-.11,.11)],z3,'steel')
    # 外の足場（東の 上の戸口）
    deck(-5.79,-3.4,14.55,16.5,3.2,rail='nes',gap={'s':(-4.6,-3.4)}); stairs((-4.0,10.2,0),(-4.0,14.55,3.2),1.1)
    for x,y in((-3.55,14.7),(-3.55,16.35),(-5.6,16.35)): ibeam((x,y,0),(x,y,3.05),.14,.14,'steel',DK); solid((x,y,1.5),(.16,.16,3))
    dquad('ware',((X0+X1)/2+.2,Y0-.215,5.45),(1,0,0),z3,9.6,1.2,.008,12); dquad('n7',(X1+.215,Y0+6.6,4.5),(0,1,0),z3,1.3,1.5,.008,3)
    dquad('sign',(X0+10.9-.75,Y0-.32,1.9),(1,0,0),z3,.44,.22,.006); dquad('warn',(X1+.215,Y0+7.6,1.75),(0,1,0),z3,.32,.32,.006)
    # とい・管・電線
    for x,y in((X1+.31,Y0+.4),(X1+.31,Y1-1.0)): tube([(x+.1,y,6.35),(x+.1,y,6.2),(x,y,6.0),(x,y,.25),(x+.12,y,.12)],.052,'steel',(.33,.36,.35),10)
    seg((X0-.3,Y0-.62,6.4),(X1+.6,Y0-.62,6.35),.075,'steel',(.33,.36,.35),10)
    for p in((X0+4.05,X0+4.05),): tube([(X0+4.7,Y0-.26,4.9),(X0+4.7,Y0-.26,1.6)],.016,'steel',(.4,.4,.4),7)
    PROP.append(('utility_box_01',T(X0+4.55,Y0-.48,0),None)); PROP.append(('exterior_aircon_unit',T(X1+.28,Y0+6.4,2.55,math.pi/2),0)); solid((X0+4.55,Y0-.45,.55),(.55,.45,1.1))
def window(cx,cy,cz,w,h,yaw,nx,nz,broken=.12):
    """鉄の さんの窓。ガラスは 汚れ・割れ"""
    with at(T(cx,cy,cz,yaw)):
        for x in np.linspace(-w/2,w/2,nx+1): e=x in(-w/2,w/2); bar((x,0,-h/2),(x,0,h/2),.055 if e else .028,.05,'steel',(.17,.21,.20))
        for z in np.linspace(-h/2,h/2,nz+1): bar((-w/2,0,z),(w/2,0,z),.05,.055 if abs(abs(z)-h/2)<.01 else .028,'steel',(.17,.21,.20))
        a,b=w/nx,h/nz
        for i in range(nx):
            for j in range(nz):
                if rng.random()<broken: continue
                x=-w/2+a*(i+.5); z=-h/2+b*(j+.5); t=rng.normal(0,.006,2); q=np.array([[-a/2,0,-b/2],[a/2,0,-b/2],[a/2,0,b/2],[-a/2,0,b/2]])+[x,0,z]; q[:,1]+=q[:,0]*0+t[0]*np.array([-1,1,1,-1])+t[1]*np.array([-1,-1,1,1])
                mesh('glass',q,[[0,1,2],[0,2,3]],q[:,[0,2]]+rng.random(2)*5,(.6,.66,.64)); mesh('glass',q,[[2,1,0],[3,2,0]],q[:,[0,2]]+rng.random(2)*5,(.6,.66,.64))
        solid((0,0,0),(w,.06,h),0,2)
def deck(x0,x1,y0,y1,z,rail='',gap={}):
    cx,cy=(x0+x1)/2,(y0+y1)/2; w,d=x1-x0,y1-y0; box((cx,cy,z-.015),(w,d,.03),'plate',(1,1,1),.004,step=.8); solid((cx,cy,z-.08),(w,d,.16))
    for y in(y0+.05,y1-.05): ibeam((x0,y,z-.12),(x1,y,z-.12),.09,.18,'steel',DK)
    for x in np.arange(x0+.05,x1,max(.9,w/8)): ibeam((x,y0,z-.10),(x,y1,z-.10),.07,.13,'steel',DK)
    for s in rail:
        a,b={'s':((x0,y0),(x1,y0)),'n':((x0,y1),(x1,y1)),'w':((x0,y0),(x0,y1)),'e':((x1,y0),(x1,y1))}[s]; ax=0 if s in 'sn' else 1; lo,hi=(a[ax],b[ax]); g=gap.get(s); rs=[(lo,hi)] if not g else [(lo,g[0]),(g[1],hi)]
        for p,q in rs:
            if q-p<.25: continue
            f=lambda t:np.array([t,a[1],z]) if ax==0 else np.array([a[0],t,z]); railing(f(p+.03),f(q-.03))
def railing(a,b,col=True):
    a,b=np.asarray(a,float),np.asarray(b,float); L=np.linalg.norm(b-a); n=max(1,round(L/1.35)); K=(.60,.42,.10)
    for t in np.linspace(0,1,n+1): p=a+(b-a)*t; seg(p,p+z3*1.05,.021,'steel',K,8); box(p+z3*.008,(.09,.09,.012),'steel',DK,.003,lm=False)
    seg(a+z3*1.05,b+z3*1.05,.023,'steel',K,10); seg(a+z3*.56,b+z3*.56,.018,'steel',K,8); d=(b-a)/L; bar(a+z3*.06,b+z3*.06,.006,.11,'steel',K)
    if col and abs(d[2])<.01: c=(a+b)/2; solid((c[0],c[1],c[2]+.52),(L,.05,1.05),math.atan2(d[1],d[0]),3)
def stairs(a,b,w):
    a,b=np.asarray(a,float),np.asarray(b,float); d=b-a; run=math.hypot(d[0],d[1]); h=np.array([d[0],d[1],0])/run; s=np.array([-h[1],h[0],0]); n=max(3,round(d[2]/.2)); 
    for q in(-1,1): o=s*q*(w/2); bar(a+o-z3*.03-h*.1,b+o-z3*.03,.016,.22,'steel',DK)
    for i in range(1,n): p=a+d*(i/n); box(p-h*.0,(.27,w-.02,.028),'plate',(1,1,1),.005,yaw=math.atan2(h[1],h[0]),step=0); bar(p-h*.133+s*(w/2-.02)-z3*.02,p-h*.133-s*(w/2-.02)-z3*.02,.006,.05,'steel',(.6,.42,.10))
    for q in(-1,1):
        o=s*q*(w/2); K=(.60,.42,.10); m=max(2,round(np.linalg.norm(d)/1.1))
        for t in np.linspace(.04,.97,m+1): p=a+d*t+o; seg(p,p+z3*.98,.020,'steel',K,8)
        for zz,r in((.98,.022),(.52,.017)): seg(a+d*.02+o+z3*zz,b+o+z3*zz,r,'steel',K,8)
        c=(a+b)/2+o; 
        for i in range(4): p=a+d*((i+.5)/4)+o; solid((p[0],p[1],p[2]+.5),(run/4,.05,1.),math.atan2(h[1],h[0]),3)
    ramp(a-h*.05,b,w,1)
# ---- 倉庫 B（中は 荷の棚。床は 台と 同じ 1.1m）と 荷さばき台
BF=1.1; BH=(13.55,14.65,14.2,15.35); BS=((16.3,18.7,13.7,15.3),(7.4,9.4,12.0,13.4))   # 床・屋上への 穴・天窓
def shedB():
    X0,X1,Y0,Y1=6.4,24.4,8.2,17; H=7.6
    wall((X0,Y0),(X1,Y0),0,H,.42,'brickw','brickw',[(2.4,5.4,1.12,4.1),(8.0,11.0,1.12,4.1),(13.6,15.0,1.12,3.4),(2.8,5.0,5.0,6.5),(8.4,10.6,5.0,6.5),(13.2,15.4,5.0,6.5)]); wall((X0,Y1),(X0,Y0),0,H,.42,'brickw','brickw',[(2.0,4.4,3.6,5.6),(5.4,7.8,3.6,5.6),(5.75,7.25,BF,3.2)]); wall((X1,Y0),(X1,Y1),0,H,.42,'brickw','brickw',[(6.55,8.05,BF,3.2)]); wall((X1,Y1),(X0,Y1),0,H,.42,'brickw','brickw')
    solid(((X0+X1)/2,(Y0+Y1)/2,BF/2),(X1-X0,Y1-Y0,BF))
    for x,z0 in((X0+3.9,1.12),(X0+9.5,3.1)):   # 1つ目は しまり、2つ目は 半分 あいている
        n=max(16,int((4.1-z0)*20)); zz=np.linspace(z0,4.1,n+1); A,B=np.meshgrid(np.linspace(x-1.5,x+1.5,6),zz); pr=np.where(np.arange(n+1)%2==0,0,.02)
        for q in(0,1): patch('shutter2',np.stack([A,np.broadcast_to((Y0+.02+q*.012-pr)[:,None],A.shape),B],-1),np.stack([A,B],-1),(1,1,1),0,None,(3,4.1-z0),flip=q>0)
        box((x,Y0+.0,z0+.05),(3,.07,.1),'steel',DK,.01); solid((x,Y0,(z0+4.1)/2),(3,.12,4.1-z0))
    solid((X0+14.3,Y0,2.26),(1.4,.12,2.28)); storeB(X0,X1,Y0,Y1,H)
    box((X0+14.3,Y0+.05,2.26),(1.4,.06,2.28),'paint',(.16,.24,.22),.01); 
    for z in(1.5,2.3,3.0): box((X0+13.68,Y0-.0,z),(.05,.05,.14),'steel',STL,.006,lm=False)
    seg((X0+14.85,Y0-.05,2.0),(X0+14.85,Y0-.05,2.3),.014,'steel',(.6,.6,.6),8)
    for x in(X0+3.9,X0+9.5,X0+14.3): window(x,Y0,5.75,2.2,1.5,0,4,2,.2); box((x,Y0-.2,6.66),(2.6,.14,.3),'granite',(.8,.78,.74),.02); box((x,Y0-.24,4.95),(2.5,.24,.12),'granite',(.8,.78,.74),.02)
    for y in(Y1-3.2,Y1-6.6): window(X0,y,4.6,2.4,2.0,-math.pi/2,4,3,.2); box((X0-.2,y,5.75),(.14,2.8,.3),'granite',(.8,.78,.74),.02); box((X0-.24,y,3.54),(.24,2.7,.12),'granite',(.8,.78,.74),.02)
    box(((X0+X1)/2,Y0-.12,7.5),(X1-X0+.5,.4,.24),'granite',(.7,.68,.65),.03); box((X0-.12,(Y0+Y1)/2,7.5),(.4,Y1-Y0+.5,.24),'granite',(.7,.68,.65),.03)
    roofB(X0,X1,Y0,Y1,H)
    # 台（z=1.1）
    x0,x1,y0,y1=8.2,21.4,5.0,7.99; box(((x0+x1)/2,(y0+y1)/2,.55),(x1-x0,y1-y0,1.1),'conw',(.9,.9,.9),.03,skip='bn',col=True)
    A,B=np.meshgrid(np.linspace(x0+.06,x1-.06,14),np.linspace(y0+.06,y1,5)); patch('conc',np.stack([A,B,A*0+1.104],-1),np.stack([A,B],-1),(1,1,1),0,np.broadcast_to(z3,(*A.shape,3)),(x1-x0,y1-y0)); bar((x0,y0+.02,1.09),(x1,y0+.02,1.09),.08,.05,'steel',(.6,.44,.1)); dquad('hazard',((x0+x1)/2,y0-.002,.93),(1,0,0),z3,x1-x0,.2,.006,14)
    for i in range(6): box((x0-.16-i*.28,6.5,.5-i*.0917),(.29,1.6,1.0-i*.183),'conw',(.85,.85,.85),.012,skip='b')
    ramp((x0-1.72,6.5,0),(x0,6.5,1.1),1.6); railing((x0-1.6,7.35,.0),(x0,7.35,1.1),False)
    n=6; V=np.array([[x1,y0+.5,0],[x1+2.4,y0+.5,0],[x1,y0+.5,1.1]]); A,B=np.meshgrid(np.linspace(0,1,6),np.linspace(5.5,7.9,4)); patch('conc',np.stack([x1+2.55*A,B,1.1*(1-A)+.004],-1),np.stack([x1+2.55*A,B],-1),(1,1,1),0,None,(2.8,2.4)); mesh('conw',[(x1,5.5,0),(x1+2.55,5.5,0),(x1,5.5,1.1)],[[0,1,2]],[(0,0),(2.5,0),(0,1.1)]); ramp((x1+2.6,6.7,0),(x1,6.7,1.1),2.4)
    for x in(9.3,11.3,14.9,16.9): box((x,y0-.07,.75),(.25,.14,.42),'rubber',(.07,.07,.07),.03)
    # ひさし
    for k in range(3): corr((8.0+k*4.4,5.0,4.28),(1,0,0),(0,math.cos(.09),math.sin(.09)),4.45,3.2,'corr',(.52,.5,.48),depth=.028,pitch=.12,flat=.022,nv=3); corr((12.45+k*4.4,5.0,4.245),(-1,0,0),(0,math.cos(.09),math.sin(.09)),4.45,3.2,'corr',(.45,.43,.42),depth=.028,pitch=.12,flat=.022,nv=3)
    for x in np.linspace(8.2,21.1,5): ibeam((x,5.0,4.16),(x,8.0,4.43),.08,.12,'steel',DK); seg((x,5.1,4.2),(x,7.98,6.3),.014,'steel',DK,6)
    bar((8.0,5.02,4.18),(21.3,5.02,4.18),.06,.12,'steel',DK)
    PROP.append(('modular_industrial_pipes_01',T(X0-.34,Y0+.7,0),None)) if 0 else None
    tube([(X0-.18,9.0,7.1),(X0-.18,9.0,.4),(X0-.3,9.0,.2)],.055,'steel',(.33,.36,.35),10); tube([(X0-.24,16.4,.3),(X0-.24,16.4,3.0),(X0-.24,12.1,3.0),(X0-.24,12.1,6.8)],.03,'steel',(.42,.2,.12),8); tube([(X0-.23,16.2,.3),(X0-.23,16.2,2.88),(X0-.23,12.2,2.88)],.02,'steel',(.4,.4,.4),8)
    for y in np.arange(12.6,16.2,1.2): box((X0-.23,y,2.94),(.05,.04,.22),'steel',DK,.004,lm=False)
    PROP.append(('exterior_aircon_unit',T(X0-.28,14.0,2.0,-math.pi/2),1)); dquad('nC',(X0-.215,Y0+.9,2.6),(0,-1,0),z3,.9,1.0,.008); dquad('nB',(X0+6.7,Y0-.215,3.0),(1,0,0),z3,.9,1.0,.008)
def binB(x,y,z,c,a=0.):   # 鉄の 荷箱（港の 名札の 色）
    k=((.12,.25,.38),(.46,.40,.16),(.34,.37,.36))[c]; solid((x,y,z+.42),(1.06,.98,.84),a)
    with at(T(x,y,z,a)):
        box((0,0,.45),(1.0,.92,.70),'paint',k,.012); [box((q,w,.42),(.07,.07,.84),'steel',tuple(v*.8 for v in k),.006,lm=False) for q in(-.49,.49) for w in(-.45,.45)]
        for w in(-.47,.47): [bar((-.5,w,h),(.5,w,h),.03,.05,'steel',tuple(v*.8 for v in k)) for h in(.12,.45,.79)]
        for w in(-.51,.51): [bar((w,-.45,h),(w,.45,h),.03,.05,'steel',tuple(v*.8 for v in k)) for h in(.12,.45,.79)]
        dquad('n'+'ABC'[c],(0,-.462,.45),(1,0,0),z3,.34,.38,.004)
def storeB(X0,X1,Y0,Y1,H):   # 倉庫 B の 中：まん中の 棚で 通路が 2本に 分かれる。入口は 路地（西）・台（南）・東の 階段の 下・屋上の はしご
    F=BF; C=H-.3; up,bm=(.13,.19,.29),(.58,.27,.08); hs=[(a-X0,b-X0,c-Y0,d-Y0) for a,b,c,d in(BH,*BS)]
    pan((X0,Y0,F+.004),(1,0,0),(0,1,0),X1-X0,Y1-Y0,'conc',(.84,.83,.80),(0,0,1)); pan((X0,Y0,C),(1,0,0),(0,1,0),X1-X0,Y1-Y0,'paint',(.60,.62,.58),(0,0,-1),hs); pan((X0,Y0,H),(1,0,0),(0,1,0),X1-X0,Y1-Y0,'conc',(.6,.6,.6),(0,0,1),hs)
    xs=sorted({X0,X1,BH[0],BH[1]})   # 屋上の 当たり（はしごの 穴だけ あける。天窓は ふさぐ）
    for a,b in zip(xs,xs[1:]):
        for c,d in(((Y0,Y1),) if (a,b)!=BH[:2] else ((Y0,BH[2]),(BH[3],Y1))): solid(((a+b)/2,(c+d)/2,H-.15),(b-a,d-c,.3))
    for a,b,c,d in(BH,*BS):   # 穴の 内がわ
        for x,n in((a,1.),(b,-1.)): pan((x,c,C),(0,1,0),z3,d-c,.3,'conc',(.7,.7,.7),(n,0,0))
        for y,n in((c,1.),(d,-1.)): pan((a,y,C),(1,0,0),z3,b-a,.3,'conc',(.7,.7,.7),(0,n,0))
    for x in(8.2,11.4,13.0,15.5,19.6,22.2): ibeam((x,Y0+.21,C-.13),(x,Y1-.21,C-.13),.12,.26,'steel',(.34,.36,.35))
    # 屋上への はしご と、上の 手すり
    x=(BH[0]+BH[1])/2; rungs((x,BH[3]-.08),(0,-1),F+.2,H+.02,.85); climb((x,BH[3]-.6,F),(x,BH[3]+.85,H))
    for a,b in(((BH[0]-.06,BH[2]-.06),(BH[1]+.06,BH[2]-.06)),((BH[0]-.06,BH[2]-.06),(BH[0]-.06,BH[3]-.05)),((BH[1]+.06,BH[2]-.06),(BH[1]+.06,BH[3]-.05))): railing((*a,H),(*b,H))
    for a,b,c,d in BS:   # 天窓（ふちと ガラス。上には のれない）
        for q,w in(((a+b)/2,c-.05),((a+b)/2,d+.05)): box((q,w,H+.2),(b-a+.2,.1,.4),'steel',(.36,.37,.38),.01)
        for q in(a-.05,b+.05): box((q,(c+d)/2,H+.2),(.1,d-c,.4),'steel',(.36,.37,.38),.01)
        for t in np.linspace(0,1,5): bar((a+(b-a)*t,c,H+.37),(a+(b-a)*t,d,H+.37),.05,.05,'steel',(.17,.21,.20))
        q=np.array([[a,c,H+.36],[b,c,H+.36],[b,d,H+.36],[a,d,H+.36]]); mesh('glass',q,[[0,1,2],[0,2,3]],q[:,:2],(.6,.66,.64)); mesh('glass',q,[[2,1,0],[3,2,0]],q[:,:2],(.6,.66,.64)); solid(((a+b)/2,(c+d)/2,H+.2),(b-a+.2,d-c+.2,.4))
    # 入口：石の ふち・開いた 鉄の戸・外の 階段
    for x,s,y in((X0,-1,10.5),(X1,1,15.5)):
        box((x+s*.19,y,3.36),(.16,2.0,.3),'granite',(.8,.78,.74),.02); [box((x-s*.02,y+q*.74,(F+3.2)/2),(.30,.06,2.1),'steel',(.28,.27,.26),.008,lm=False) for q in(-1,1)]; stairs((x+s*2.3,y,0),(x+s*.21,y,F),1.4)
        box((x-s*.95,y-.80,F+1.02),(1.36,.05,2.0),'paint',(.16,.24,.22),.012); solid((x-s*.95,y-.80,F+1.02),(1.36,.06,2.0)); [box((x-s*.4,y-.80,F+z),(.16,.07,.08),'steel',DK,.006,lm=False) for z in(.4,1.7)]
    # 棚：2つ（まん中は 通りぬけ）
    ya,yb=11.95,13.05; ym=(ya+yb)/2
    for xa,xb in((8.9,13.7),(16.3,21.1)):
        for x in(xa,(xa+xb)/2,xb):
            for y in(ya,yb): bar((x,y,F),(x,y,F+4.7),.09,.09,'steel',up); box((x,y,F+.012),(.18,.18,.024),'steel',DK,.004,lm=False)
            solid((x,ym,F+2.35),(.1,1.1,4.7)) if x!=(xa+xb)/2 else [solid((x,y,F+2.35),(.1,.1,4.7)) for y in(ya,yb)]
            for z in np.arange(.25,4.4,.75): seg((x,ya,F+z),(x,yb,F+z+.5),.014,'steel',up,5)
        for z in(1.62,3.24):
            for y in(ya,yb): bar((xa,y,F+z-.07),(xb,y,F+z-.07),.05,.13,'steel',bm)
            box(((xa+xb)/2,ym,F+z-.01),(xb-xa-.1,1.0,.03),'plank',(.62,.58,.52),.004); solid(((xa+xb)/2,ym,F+z-.06),(xb-xa,1.1,.14))
    G=[(9.65,0,1.1),(13.1,0,.95),(17.0,0,1.05),(19.3,0,.95),(9.6,1.62,1.0),(20.35,1.62,.95),(12.2,3.24,.9),(18.0,3.24,1.1)]
    for x,z,a in G: crate(x,ym+rng.uniform(-.03,.03),F+z,a,rng.uniform(-.05,.05))
    for x,z,c in((10.85,0,0),(12.0,0,1),(18.15,0,2),(20.4,0,0),(12.9,1.62,2),(17.1,1.62,1),(10.0,3.24,1),(20.2,3.24,0)): binB(x,ym,F+z,c)
    for x,y,z,a in((12.9,12.2,3.24,.2),(13.2,12.75,3.24,-.3),(16.75,12.3,3.24,.1),(16.8,12.8,3.24,.5),(11.1,12.4,3.24,.3),(19.15,12.6,3.24,-.2)): PROP.append(('cardboard_box_01',T(x,y,F+z,a),None))
    for x,z in((11.0,1.62),(11.6,1.62),(18.6,1.62),(19.25,1.62)): PROP.append(('barrel_03',T(x,ym,F+z,x),None)); solid((x,ym,F+z+.46),(.55,.55,.93))
    # 通路の 遮蔽物（はしからはしまで 見通せないように）
    for x,y,z,a,w in((11.6,9.15,0,1.2,.08),(11.5,10.3,0,1.1,-.1),(11.6,9.5,1.2,1.0,.3),(19.0,10.6,0,1.25,.1),(20.2,10.7,0,1.1,-.12),(10.6,15.9,0,1.2,.05),(10.7,14.75,0,1.1,.2),(18.4,15.0,0,1.2,-.08),(18.5,16.1,0,1.15,.1),(23.35,10.65,0,1.1,-.06)): crate(x,y,F+z,a,w)
    binB(23.3,9.4,F,1,.1); binB(18.4,15.5,F+1.2,2,.3); binB(20.6,8.95,F,0); binB(20.6,8.95,F+.86,1,.06); binB(13.0,16.25,F,2); binB(8.6,8.95,F,0,-.05)
    for x,y in((7.2,15.9),(7.8,16.2),(7.1,15.2),(22.3,8.9)): PROP.append(('barrel_03',T(x,y,F,x+y),None)); solid((x,y,F+.46),(.55,.55,.93))
    PROP.append(('industrial_storage_cart',T(15.2,15.9,F,.2),None)); solid((15.2,15.9,F+.6),(1.5,1.,1.3),.2); PROP.append(('hand_truck',T(13.3,8.85,F,1.4),None)); PROP.append(('steel_frame_shelves_03',T(21.9,16.4,F,0),None)); solid((21.9,16.4,F+1.1),(2.4,.7,2.2)); PROP.append(('korean_fire_extinguisher_01',T(17.75,8.6,F,0),None))
    # 蛍光灯（つり下げ）・配管・床の 線
    for x,y in((7.7,10.1),(10.8,10.1),(14.9,10.1),(18.2,10.1),(21.9,10.1),(7.7,14.9),(11.4,14.9),(15.4,14.0),(19.0,14.9),(22.3,14.9)):
        for q in(-.8,.8): seg((x+q,y,4.95),(x+q,y,C),.008,'steel',DK,5)
        box((x,y,4.92),(2.0,.42,.06),'steel',(.5,.5,.48),.006,lm=False); [box((x,y+q,4.87),(1.85,.15,.04),'lampw',(1.,.92,.78),.004,lm=False) for q in(-.115,.115)]
    for x,s_,y in((X0,-1,10.5),(X1,1,15.5)): box((x+s_*.30,y,3.62),(.16,.62,.16),'steel',DK,.02,lm=False); box((x+s_*.33,y,3.525),(.20,.54,.05),'lampw',(1.,.84,.6),.01,lm=False)
    for r_,z,c in((.07,6.6,(.42,.24,.12)),(.05,6.42,(.20,.34,.40))): tube([(X0+.3,Y1-.42,z),(X1-.3,Y1-.42,z)],r_,'steel',c,10)
    for y in(11.55,13.45): dquad('line',(15,y,F+.007),(1,0,0),(0,1,0),13.6,.10,.004,14)
def roofB(X0,X1,Y0,Y1,H):   # 屋上：低い ふち（しゃがむと かくれる）・室外機・水の タンク
    K=(.62,.58,.55)
    for a,b in(((X0,Y0+.02),(X1,Y0+.02)),((X0+.02,Y0),(X0+.02,15.3)),((X0+.02,16.5),(X0+.02,Y1)),((X1,Y1-.02),(X0,Y1-.02)),((X1-.02,9.05),(X1-.02,Y1))):
        a=np.array(a,float); b=np.array(b,float); c=(a+b)/2; d=b-a; L=np.hypot(*d); yw=math.atan2(d[1],d[0]); box((c[0],c[1],H+.34),(L+.2,.26,.68),'brickw',K,.015,yaw=yw,skip='b',col=True); box((c[0],c[1],H+.72),(L+.26,.36,.09),'granite',(.7,.68,.65),.02,yaw=yw)
    for x,y,w,d,h in((11.2,12.8,2.6,1.5,1.25),(17.6,11.2,1.6,2.8,1.15),(20.6,14.6,2.4,1.3,1.3)):   # 換気の 箱
        box((x,y,H+h/2+.08),(w,d,h),'paint',(.42,.44,.43),.03,col=True,step=.8); box((x,y,H+h+.14),(w+.16,d+.16,.08),'steel',(.36,.37,.38),.01)
        for i in range(6): box((x,y-d/2-.012,H+.32+i*.14),(w*.8,.03,.05),'steel',DK,.004,lm=False)
        for sx in(-1,1): box((x+sx*(w/2-.15),y,H+.05),(.12,d+.2,.1),'steel',DK,.01,lm=False)
    x,y=8.6,10.4   # 水の タンク
    for a in(-.75,.75):
        for b in(-.75,.75): ibeam((x+a,y+b,H),(x+a,y+b,H+1.5),.10,.10,'steel',DK); solid((x+a,y+b,H+.75),(.14,.14,1.5))
    box((x,y,H+1.52),(1.9,1.9,.08),'steel',DK,.01); tube([(x,y,H+1.56),(x,y,H+1.6),(x,y,H+3.1),(x,y,H+3.45)],[.9,.92,.92,.12],'paint',(.30,.36,.36),28); solid((x,y,H+2.3),(1.7,1.7,1.6))
    for z in(1.9,2.4,2.9): a=np.linspace(0,2*np.pi,30); tube(np.c_[x+.93*np.cos(a),y+.93*np.sin(a),np.full(30,H+z)],.018,'steel',DK,6)
    tube([(x+.95,y,H+1.9),(x+1.15,y,H+1.9),(x+1.15,y,H+.12),(14.5,y,H+.12)],.045,'steel',(.33,.36,.35),8)
    for yy in(9.4,): tube([(14.0,yy+.6,H+.0),(14.0,yy+.6,H+2.6)],.03,'steel',(.5,.5,.5),7); seg((13.5,yy+.6,H+2.3),(14.5,yy+.6,H+2.3),.015,'steel',(.5,.5,.5),6)
    # 東の 外階段（2つ折り）
    deck(24.62,28.1,14.2,16.6,3.8,rail='ne'); stairs((25.4,9.0,0),(25.4,14.2,3.8),1.25); stairs((27.3,14.2,3.8),(27.3,9.0,7.62),1.25); deck(24.2,28.1,6.7,9.0,7.62,rail='wes')
    railing((26.1,14.25,3.8),(26.6,14.25,3.8)); railing((24.75,14.2,3.8),(24.75,16.5,3.8)); railing((24.75,8.95,7.62),(26.6,8.95,7.62))
    for x,y_,z in((24.8,16.45,3.65),(28.0,16.45,3.65),(28.0,14.35,3.65),(28.0,6.85,7.47),(24.85,6.85,7.47),(28.0,8.85,7.47)): ibeam((x,y_,0),(x,y_,z),.16,.16,'steel',DK); solid((x,y_,z/2),(.18,.18,z)); box((x,y_,.02),(.34,.34,.04),'steel',DK,.006,lm=False)
    seg((28.0,6.85,.3),(28.0,8.85,7.2),.016,'steel',DK,6); seg((28.0,8.85,.3),(28.0,6.85,7.2),.016,'steel',DK,6)
    # 路地の はしご（西）
    rungs((X0-.42,15.9),(-1,0),.3,H+.02); climb((X0-.85,15.9,0),(X0+.75,15.9,H))
# ---- 門形クレーン
def crane(far=False,north=True):
    Y=YEL
    for sx in(-1,1):
        for y in(-13.35,-6.35):
            box((sx*4.6,y,.62),(2.4,.46,.34),'yellow',(1,1,1),.02); 
            for w in(-.8,.8):
                a=np.linspace(0,2*np.pi,21); c=np.array([sx*4.6+w,y,.27]); tube([c+np.array([0,-.10,0]),c+np.array([0,.10,0])],.25,'steel',(.3,.26,.23),20,cap=True); box((sx*4.6+w,y,.34),(.62,.34,.34),'yellow',(1,1,1),.02)
            box((sx*4.6,y,3.9),(.62,.62,6.3),'yellow',(1,1,1),.018); 
            if not far: solid((sx*4.6,y,.4),(2.5,.5,.9)); solid((sx*4.6,y,3.9),(.64,.64,6.4))
            for z in(1.2,2.6,4.0,5.4): box((sx*4.6,y,z),(.68,.68,.05),'yellow',(1,1,1),.006,lm=False)
            bolts([(sx*4.6+a*.36,y+b*.36,.80) for a in(-1,1) for b in(-1,1)],z3,'steel',.022,.02)
        box((sx*4.6,-9.85,6.75),(.6,7.6,.75),'yellow',(1,1,1),.018); ibeam((sx*4.6,-13.35,1.9),(sx*4.6,-6.35,1.9),.22,.26,'yellow') if 0 else None
        for a,b in(((-13.2),(-9.85)),((-6.5),(-9.85))): tube([(sx*4.6,a,4.4),(sx*4.6,b,6.4)],.09,'yellow',(1,1,1),10)
    for y in(-13.35,-6.35): box((0,y,6.75),(9.8,.55,.75),'yellow',(1,1,1),.018); [tube([(sx*4.4,y,4.6),(sx*2.3,y,6.4)],.085,'yellow',(1,1,1),10) for sx in(-1,1)]
    dquad('swl',(0,-6.35+.277,6.75),(-1,0,0),z3,2.0,.9,.004); dquad('swl',(0,-13.35-.277,6.75),(1,0,0),z3,2.0,.9,.004); dquad('hazard',(4.6,-6.35+.312,1.9),(-1,0,0),z3,.6,.16,.004); dquad('hazard',(-4.6,-6.35+.312,1.9),(-1,0,0),z3,.6,.16,.004)
    A,B=np.meshgrid(np.linspace(-4.6,4.6,9),np.linspace(-13.2,-6.5,7)); box((0,-9.85,7.15),(9.4,7.2,.05),'plate',(1,1,1),.005)
    for a,b in(((-4.6,-13.4),(4.6 if far else 3.9,-13.4)),((-4.6 if far else -3.9,-6.3),(4.6,-6.3)),((-4.6,-13.4),(-4.6,-6.3)),((4.6,-13.4),(4.6,-6.3))): railing((*a,7.18),(*b,7.18),not far)
    if not far:
        solid((0,-9.85,7.09),(9.4,7.2,.18)); solid((0,-9.85,7.5),(2.6,2.6,.8))
        with at(T(0,-9.85,7.8,.55)): solid((.6,0,1.4),(6.,2.9,2.8))
    # 旋回台・機械室・運転台
    tube([(0,-9.85,7.17),(0,-9.85,7.75)],1.5,'yellow',(.8,.8,.8),36,cap=True); bolts([(1.42*math.cos(a),-9.85+1.42*math.sin(a),7.75) for a in np.linspace(0,2*np.pi,24,endpoint=False)],z3,'steel',.03,.03)
    with at(T(0,-9.85,7.8,.55)):
        box((.6,0,.14),(6.0,2.9,.28),'yellow',(1,1,1),.02); box((1.9,.1,1.55),(3.1,2.5,2.5),'paint',GRY,.03); box((-1.3,-1.0,1.35),(1.5,1.0,2.1),'paint',(.55,.36,.08),.03)
        for q in((-2.06,-1.0,1.7),): box(q,(.03,.8,1.0),'glass2',(.05,.06,.07),.004,lm=False)
        box((-1.3,-1.52,1.7),(1.2,.03,1.0),'glass2',(.05,.06,.07),.004,lm=False); box((3.6,0,.75),(.9,2.7,1.2),'conw',(.55,.55,.55),.03)
        for i in range(9): box((1.0+i*.24,-1.16,1.5),(.03,.03,1.5),'steel',DK,.004,lm=False)
        # ジブ（はり）：格子
        a=np.array([-1.6,0,.7]); b=np.array([-19.5,0,17.5]); lattice(a,b,1.15,.35,24); m=np.array([1.2,0,6.2]); 
        for s in(-.55,.55): bar((-.6,s,2.6 if 0 else .3),m+[0,s*.4,0],.12,.12,'yellow'); bar((2.8,s,.3),m+[0,s*.4,0],.12,.12,'yellow')
        for s in(-.2,.2): seg(m+[0,s,0],b+[0,s*.6,0],.014,'steel',DK,6,div=4)
        tip=b; hk=np.array([tip[0]-.1,0,3.2])
        for s in(-.12,.12): seg(tip+[0,s,0],hk+[0,s,.45],.010,'steel',DK,6,div=4)
        box(hk+[0,0,.35],(.42,.30,.5),'yellow',(1,1,1),.04,lm=False); t=np.linspace(-.6,4.0,18); tube(np.c_[hk[0]+.17*np.sin(t),np.zeros(18),hk[2]-.18-.17*np.cos(t)*1-.0],np.linspace(.055,.025,18),'steel',(.3,.25,.2),10)
        box(tip+[0,0,.1],(.5,.7,.5),'yellow',(1,1,1),.02,lm=False)
    # はしご
    if not far:
        if north: rungs((-4.6,-5.93),(0,1),.3,7.2); climb((-4.6,-5.5,0),(-4.35,-7.0,7.18))
        rungs((4.6,-13.77),(0,-1),.3,7.2); climb((4.6,-14.2,0),(4.35,-12.7,7.18))
def rungs(p,n,z0,z1,over=1.0):   # はしごの 形。n＝のぼる人の いる向き。上に 手すりが のびる
    n=np.array([*n,0.]); p=np.array([*p,0.]); s=np.array([-n[1],n[0],0]); K=(.62,.43,.10)
    for q in(-.22,.22): tube([p+s*q+z3*z0,p+s*q+z3*z1,p+s*q*1.25+z3*(z1+over*.85),p+s*q*1.3+z3*(z1+over)-n*.12,p+s*q*1.3+z3*(z1+over*.9)-n*.42],.02,'steel',K,8)
    for z in np.arange(z0+.2,z1+.05,.29): seg(p-s*.22+z3*z,p+s*.22+z3*z,.013,'steel',K,6)
    for z in np.arange(z0+.5,z1,1.6):
        for q in(-.22,.22): bar(p+s*q+z3*z,p+s*q+z3*z-n*.22,.03,.012,'steel',DK)
def lattice(a,b,w0,w1,n):
    a,b=np.asarray(a,float),np.asarray(b,float); d=nrm(b-a); s=np.array([0,1.,0]); t=np.cross(d,s); f=lambda i,p,q:a+(b-a)*(i/n)+(s*p+t*q)*(w0+(w1-w0)*i/n)/2; C=[(-1,-1),(1,-1),(1,1),(-1,1)]
    for p,q in C: tube([f(i,p,q) for i in range(0,n+1,2)],.052,'yellow',(1,1,1),8)
    for i in range(n):
        for k in range(4): p,q=C[k],C[(k+1)%4]; seg(f(i,*(p if i%2 else q)),f(i+1,*(q if i%2 else p)),.024,'yellow',(1,1,1),6,div=9)
# ---- まわりの 仕切り
def bounds():
    rngs=((-38,-14.4,9.0),)
    for x,y0,y1 in rngs:
        for i,y in enumerate(np.arange(y0,y1,2.3)): w=min(2.28,y1-y); box((x-.1,y+w/2,1.4),(.18,w,2.8),'conw',[rng.uniform(.8,1.)]*3,.02,skip='b'); box((x-.1,y,1.45),(.26,.18,2.9),'conw',(.75,.75,.75),.02,skip='b')
    solid((-38.1,-3,4),(.3,25,9)); solid((-35,9.15,4.2),(6.2,.3,8.5)); solid((-32.15,12.5,4.2),(.3,7.4,8.5))
    wall((-22.2,15.6),(-32,15.6),0,3.2,.4,'brickw','brickw'); box((-27,15.6,3.28),(10,.5,.16),'granite',(.8,.78,.74),.03); solid((-27,15.8,5),(10,.3,10),0,1)
    fence((38.1,-14.4),(38.1,16.8)); solid((38.1,1,2),(.2,32,5)); solid((38.1,1,8),(.2,32,8),0,1)
    wall((38,16.9),(24.4,16.9),0,3.0,.4,'brickw','brickw'); box((31.2,16.9,3.08),(13.6,.5,.16),'granite',(.8,.78,.74),.03); solid((31.2,17.1,6),(14,.3,12),0,1)
    # 路地の 奥の門
    wall((6.4,17.2),(-6,17.2),0,3.6,.4,'brickw','brickw',[(4.6,7.8,0,3.0)]); 
    for i in range(27): x=-1.35+i*.115; seg((x,17.2,.08),(x,17.2,2.9),.011,'steel',DK,6)
    for z in(.2,1.5,2.85): bar((-1.4,17.2,z),(1.8,17.2,z),.05,.04,'steel',DK)
    box((.2,17.2,3.75),(13,.5,.16),'granite',(.8,.78,.74),.03); solid((0,17.2,2),(13,.4,5)); solid((-14,17.3,3),(18,.3,8)); solid((0,17.2,8),(13,.3,8),0,1)
def fence(a,b):
    a=np.array([*a,0.]); b=np.array([*b,0.]); L=np.linalg.norm(b-a); n=round(L/2.4); d=(b-a)/L
    for t in np.linspace(0,1,n+1): p=a+(b-a)*t; seg(p,p+z3*2.7,.03,'steel',(.4,.42,.42),10); tube([p+z3*2.7,p+z3*3.05+np.array([-.28,0,0])],.02,'steel',(.4,.42,.42),6)
    for z in(.08,2.65): seg(a+z3*z,b+z3*z,.018,'steel',(.4,.42,.42),8)
    for k in range(3): o=np.array([-.08-.095*k,0,2.8+.11*k]); P=catenary(a+o,b+o,.03,40); tube(P,.0035,'steel',(.35,.33,.32),4)
    k=n; A,B=np.meshgrid(np.linspace(0,L,k*2+1),np.linspace(.08,2.65,5)); P=a+A[...,None]*d+B[...,None]*z3; i=(np.arange(4)[:,None]*(2*k+1)+np.arange(2*k)[None]).ravel(); F=np.concatenate([np.c_[i,i+1,i+2*k+2],np.c_[i,i+2*k+2,i+2*k+1]]); mesh('mesh',P.reshape(-1,3),F,np.stack([A,B],-1).reshape(-1,2))
# ---- 船（貨物船の 船体）
SHIPM='hull'; SHIPC=(1,1,1)
def pan(o,u,v,Lu,Lv,mat,tint,n,holes=(),st=1.6):   # 穴の あいた 平らな面。holes＝(u0,u1,v0,v1)
    o,u,v,n=[np.array(q,float) for q in(o,u,v,n)]; fl=np.dot(np.cross(u,v),n)<0; U=sorted({0,Lu,*[min(max(q,0),Lu) for h in holes for q in h[:2]]}); W=sorted({0,Lv,*[min(max(q,0),Lv) for h in holes for q in h[2:]]})
    for a,b in zip(U[:-1],U[1:]):
        for c,d in zip(W[:-1],W[1:]):
            if any(h[0]-.001<=a and b<=h[1]+.001 and h[2]-.001<=c and d<=h[3]+.001 for h in holes) or b-a<.004 or d-c<.004: continue
            A,V=np.meshgrid(np.linspace(a,b,max(2,int((b-a)/st)+2)),np.linspace(c,d,max(2,int((d-c)/st)+2))); P=o+A[...,None]*u+V[...,None]*v; patch(mat,P,np.stack([P@np.abs(u),P@np.abs(v)],-1),tint,0,np.broadcast_to(n,P.shape),(b-a,d-c),flip=bool(fl))
SD=((-15.2,-13.7),(9.2,10.7)); SF,SC=2.6,6.10; SH=(-1.9,2.7,-2.0,2.0)   # 港の船：岸がわの 口（x）・中の 床と 天井・甲板の 穴
def ship(x0,y0,yaw,gap=()):   # gap＝手すりを あける 所（岸がわ）。あれば 甲板に のれる
    with at(T(x0,y0,-1.6,yaw)):
        L,Bm,D=46,9.,6.4; S=np.linspace(0,1,34); Q=np.linspace(0,1,9)
        def pt(s,q,sd):
            wb=Bm/2*np.clip(1-max(0,(s-.72)/.28)**2.2,0,1)*np.clip(1-max(0,(.10-s)/.10)**2*.35,0,1); fl=(.62+.38*q**.55) if s<.72 else (.62+.38*q**.55)*(1-(s-.72)/.28*(1-q)*.9); sh=D*(1+.28*max(0,(s-.6)/.4)**2+.05*max(0,(.2-s)/.2)); return (-L/2+L*s+(q*2.2*max(0,(s-.8)/.2)),sd*wb*fl,q*sh)
        for sd in(-1,1):
            for a,b,cut in ([(0,1,0)] if sd<0 or not gap else [(p,q,c) for p,q,c in zip((0,*[(x+L/2)/L for h in SD for x in h]),(*[(x+L/2)/L for h in SD for x in h],1),(0,1,0,1,0))]):
                sx=[a,*[t for t in S if a+.004<t<b-.004],b]
                for qa,qb in(((0,1),) if not cut else ((0,SF/D),(4.95/D,1))):
                    qs=[qa,*[t for t in Q if qa+.02<t<qb-.02],qb]; P=np.array([[pt(s,q,sd) for s in sx] for q in qs]); patch(SHIPM,P,np.stack([P[...,0],P[...,2]],-1),SHIPC,0,None,(max(.6,30*(b-a)),6*(qb-qa)),flip=sd>0)
            for q in(.55,.995): tube([np.array(pt(s,q,sd))+[0,sd*.03,0] for s in S],.07,'paint',(.12,.05,.04) if q<.9 else (.5,.5,.48),6)
            R=[np.array(pt(s,1,sd))*[1,.985,1] for s in S]
            G=[(R[0][0],R[-1][0])] if sd<0 or not gap else [(p,q) for p,q in zip((R[0][0],*[g[1] for g in gap]),(*[g[0] for g in gap],R[-1][0]))]; RX=np.array(R)
            for i in range(0,33):
                if any(p-.01<=R[i][0]<=q+.01 for p,q in G): seg(R[i],R[i]+z3*1.0,.02,'paint',(.6,.6,.58),5)
            for p,q in G:
                X=np.array([p,*[r[0] for r in R if p<r[0]<q],q]); W_=np.stack([X,np.interp(X,RX[:,0],RX[:,1]),np.interp(X,RX[:,0],RX[:,2])],-1)
                for z in(.5,1.0): tube([r+z3*z for r in W_],.017,'paint',(.6,.6,.58),5)
                if gap: [seg(W_[j],W_[j]+z3*1.0,.024,'paint',(.6,.6,.58),6) for j in(0,-1)]
                if gap:
                    for u,v in zip(W_,W_[1:]): c=(u+v)/2; d=v-u; solid((c[0],c[1],c[2]+.52),(np.hypot(d[0],d[1])+.02,.07,1.08),math.atan2(d[1],d[0]),3)
        for a,b in(((0,1),) if not gap else ((0,(SH[0]+L/2)/L),((SH[0]+L/2)/L,(SH[1]+L/2)/L),((SH[1]+L/2)/L,1))):
            sx=[a,*[t for t in S if a+.004<t<b-.004],b]; hole=gap and abs(a-(SH[0]+L/2)/L)<1e-6
            for lo,hi in(((-1,1),) if not hole else ((-1,SH[2]/4.41),(SH[3]/4.41,1))): dk=np.array([[np.array(pt(s,1,1))*[1,.98*w,1]-[0,0,.05] for s in sx] for w in np.linspace(lo,hi,3)]); patch('paint',dk,dk[...,:2],(.20,.10,.08),0,None,(max(1,24*(b-a)),6))
        P=np.array([[pt(0,q,sd) for sd in(-1,-.5,0,.5,1)] for q in Q]); patch(SHIPM,P,P[...,1:],SHIPC,0,None,(5,5),flip=True)
        if gap: shipdeck(D); shiphold(D)
        dquad('ship',(15.2,-3.42,5.6),(.985,.17,0),(0,-.12,.99),6.5,1.4,.30,2)
        with at(T(-15.5,0,D)):   # 船橋
            box((0,0,1.4),(9,7.2,2.8),'paint',WHT,.04); box((.6,0,4.0),(6.6,6.6,2.5),'paint',WHT,.04); box((1.4,0,6.3),(4.6,7.6,2.3),'paint',WHT,.04); box((-2.2,0,7.2),(1.8,1.8,3.8),'paint',(.45,.10,.07),.05); tube([(1.5,0,7.4),(1.5,0,13)],.12,'paint',WHT,8); bar((1.5,-1.6,11),(1.5,1.6,11),.08,.08,'paint',WHT)
            for y in np.linspace(-3.1,3.1,7): box((3.71,y,6.6),(.04,.75,.8),'glass2',(.05,.06,.07),.004,lm=False)
            for zz,xx,ln in((1.6,4.5,3),(4.2,3.9,3)):
                for y in np.linspace(-2.4,2.4,ln+1): t=np.linspace(0,2*np.pi,15); tube(np.c_[np.full(15,xx+.02),y+.22*np.cos(t),zz+.22*np.sin(t)],.03,'paint',WHT,6); box((xx+.01,y,zz),(.02,.34,.34),'lampw',(1,.72,.42),.01,lm=False)
            for y in(-3.61,): 
                for x in np.linspace(-3.4,3.4,5): box((x,y,1.7),(.4,.03,.4),'lampw' if x>0 else 'glass2',(1,.72,.42) if x>0 else (.05,.06,.07),.01,lm=False)
            for z,x0_,x1_ in((2.8,-4.5,4.5),(5.25,-2.7,3.9)): railing((x0_,-3.55,z),(x1_,-3.55,z),False)
        for i,x in enumerate((-6,6.2) if gap else (-6,0,6.2)): box((x,0,D+.55),(5.4,5.6,1.1),'paint',(.22,.26,.24),.04)
        for x in(-3,9.8): tube([(x,0,D),(x,0,D+9)],[.22,.12],'paint',(.62,.5,.2),10); tube([(x,0,D+1.2),(x+5.6,1.0,D+6.5)],.09,'paint',(.62,.5,.2),8); seg((x,0,D+8.8),(x+5.6,1.0,D+6.5),.02,'steel',DK,5,div=3)
def shipdeck(D):   # 甲板の 当たりと、かくれる物（船の 中の 座標）
    solid((-6.15,0,(SF-.75)/2),(34.7,8.6,SF+.75)); solid((13.35,0,(SF-.75)/2),(4.3,7.8,SF+.75));   # 船首は 細い（前は 海の上に 見えない 床があった）
    zc=(SF+D)/2; h=D-.05-SF
    solid((-20.25,0,zc),(6.5,8.6,h)); solid((13.35,0,zc),(4.3,7.8,h)); solid((-2.9,-3.95,zc),(28.2,.9,h))
    for a,b in zip((-17.,*[q[1] for q in SD]),(*[q[0] for q in SD],11.2)): solid(((a+b)/2,3.95,zc),(b-a,.9,h))
    for a,b in SD: solid(((a+b)/2,3.95,(4.95+D-.05)/2),(b-a,.9,D-.05-4.95))
    t=D-.05-SC; zt=SC+t/2
    solid(((-17.+SH[0])/2,0,zt),(SH[0]+17.,8.6,t)); solid(((SH[1]+11.2)/2,0,zt),(11.2-SH[1],8.6,t)); [solid(((SH[0]+SH[1])/2,(p+q)/2,zt),(SH[1]-SH[0],q-p,t)) for p,q in((-4.3,SH[2]),(SH[3],4.3))]
    e=lambda x:D*(1+.28*max(0,((x+23)/46-.6)/.4)**2)-.05
    X=[4.6,7.5,10,12.2,14.4]
    for a,b in zip(X,X[1:]): ramp((a,0,e(a)),(b,0,e(b)),8.6); solid(((a+b)/2,0,(e(a)+D-.4)/2-.1),(b-a,7.6,e(a)-D+.2)) if e(a)-D>.25 else None
    solid((-15.5,0,D+1.4),(9,7.2,2.8)); solid((-14.9,0,D+4),(6.6,6.6,2.5)); solid((-14.1,0,D+6.3),(4.6,7.6,2.3))
    for sy in(-1,1): box((-11.1,sy*4.0,D+.6),(.12,.86,1.2),'paint',WHT,.02); solid((-11.1,sy*4.0,D+2),(.12,.9,4))   # 船橋の 横は 行き止まり
    for x in(-6,6.2): solid((x,0,D+.55 if x<5 else D+.6),(5.4,5.6,1.1 if x<5 else 1.2))
    for x in(-3,9.8): solid((x,0,D+3),(.44,.44,6))
    box((14.2,0,e(14.2)+.62),(.14,6.9,1.3),'paint',(.5,.5,.48),.02); solid((14.2,0,D+3),(.14,8.6,5)); 
    for y in(-2.4,0,2.4): bar((14.3,y,e(14.2)+1.1),(15.0,y,e(14.9)),.08,.08,'paint',(.5,.5,.48))
    tube([(12.4,-1.3,e(12.4)+.45),(12.4,1.3,e(12.4)+.45)],[.36,.36],'steel',(.25,.27,.27),20,cap=True); [box((12.4,s*1.4,e(12.4)+.42),(.8,.14,.9),'paint',(.12,.22,.20),.03) for s in(-1,1)]; solid((12.4,0,e(12.4)+.45),(.8,3.0,.9))
    for x,y,s,a in((-9.6,-2.4,1.15,.2),(-9.5,-2.4,.8,.7)):
        with at(T(0,0,D+(1.15 if s<1 else 0))): crate(x,y,0,s,a)
    for x,y,a in((2.95,-3.55,.1),(-9.3,2.9,.4)):
        with at(T(0,0,D)): pallets(x,y,a,6)
    for x,y in((9.0,2.6),(9.6,3.1),(-3.1,-3.6)): PROP.append(('barrel_03',STATE['M']@T(x,y,e(x) if x>5 else D,rng.random()*6),None)); solid((x,y,(e(x) if x>5 else D)+.46),(.55,.55,.93))
def shiphold(D):   # 船の中（床は 岸より 1m 上）：西＝機関室、東＝船倉。まん中の 階段で 甲板へ
    GR,BR_,W_=(.56,.60,.55),(.46,.24,.13),3.5; H=SC-SF; xm=-10.5; dr=(-.6,.7); st=.36
    pan((-17,-W_,SF),(1,0,0),(0,1,0),28.2,2*W_,'plate',(.7,.66,.62),(0,0,1)); pan((-17,-W_,SC),(1,0,0),(0,1,0),28.2,2*W_,'paint',(.50,.52,.48),(0,0,-1),[(SH[0]+17,SH[1]+17,SH[2]+W_,SH[3]+W_)])
    for a,b,c in((-17.,xm-.06,GR),(xm+.06,11.2,BR_)):
        pan((a,-W_,SF),(1,0,0),z3,b-a,H,'paint',c,(0,1,0)); pan((a,W_,SF),(1,0,0),z3,b-a,H,'paint',c,(0,-1,0),[(p-a,q-a,0,4.95-SF) for p,q in SD if a<p<b]); pan((a,-W_,SF),(0,1,0),z3,2*W_,H,'paint',c,(1,0,0),[(dr[0]+W_,dr[1]+W_,0,2.05)] if a>-17 else []); pan((b,-W_,SF),(0,1,0),z3,2*W_,H,'paint',c,(-1,0,0),[(dr[0]+W_,dr[1]+W_,0,2.05)] if b<11 else [])
    for a,b in((-W_,dr[0]),(dr[1],W_)): solid((xm,(a+b)/2,SF+H/2),(.13,b-a,H))
    solid((xm,(dr[0]+dr[1])/2,SF+(2.05+H)/2),(.13,dr[1]-dr[0],H-2.05)); [bar((xm,y,SF),(xm,y,SF+2.05),.06,.17,'steel',(.36,.34,.30)) for y in dr]; bar((xm,dr[0],SF+2.05),(xm,dr[1],SF+2.05),.17,.06,'steel',(.36,.34,.30)); box((xm+.5,dr[0]-.05,SF+1.0),(.86,.05,1.92),'paint',(.20,.30,.30),.02)
    for a,b in SD:   # 口の ふち（外板と 中の かべの あいだ）
        n=lambda z:4.5*(.62+.38*(z/D)**.55)*(1 if a<0 else .985)-.02; Zs=(SF,3.2,3.8,4.4,4.95)
        for x,s in((a,1.),(b,-1.)): P=np.array([[(x,W_-.02+(n(z)-W_+.02)*k,z) for k in(0,.5,1)] for z in Zs]); patch('paint',P,P[...,1:],BR_,0,np.broadcast_to(np.array([s,0,0]),P.shape),(.7,2.35),flip=s<0); tube([(x,n(z)-.01,z) for z in Zs],.055,'steel',(.28,.18,.12),8)
        tube([(x,n(4.95)-.01,4.95) for x in np.linspace(a,b,4)],.06,'steel',(.28,.18,.12),8); pan((a,W_-.02,SF+.002),(1,0,0),(0,1,0),b-a,n(SF)-W_+.02,'plate',(.7,.66,.62),(0,0,1)); pan((a,W_-.02,4.94),(1,0,0),(0,1,0),b-a,n(4.95)-W_+.02,'paint',BR_,(0,0,-1))
    for x in(-15.9,-13.0,-9.0,-6.4,-3.8,5.0,7.6,10.9): [bar((x,sd*(W_-.09),SF),(x,sd*(W_-.09),SC),.02,.17,'steel',(.36,.34,.30)) for sd in(-1,1)]; ibeam((x,-W_,SC-.1),(x,W_,SC-.1),.09,.19,'steel',(.36,.34,.30))
    stairs((SH[1]-.05,1.,SF),(SH[0],1.,D-.05),1.2)
    # 甲板の 穴の ふち（階段の 上がり口だけ あける）
    zz=D-.05; hx=(SH[0]+SH[1])/2
    for x in SH[:2]: box((x+(.03 if x>hx else -.03),0,zz-.12),(.06,4.0,.34),'steel',(.36,.34,.30),.006,lm=False)
    for y in SH[2:]: box((hx,y+(.03 if y>0 else -.03),zz-.12),(SH[1]-SH[0]+.12,.06,.34),'steel',(.36,.34,.30),.006,lm=False); [box(((p+q)/2,y+(.05 if y>0 else -.05),D+.42),(q-p,.08,.84),'paint',(.22,.26,.24),.015,col=True) for p,q in(((SH[0]-.1,SH[1]+.1),) if y>0 else ((SH[0]-.1,.55),(2.05,SH[1]+.1)))]
    box((SH[1]+.05,0,D+.42),(.08,4.0,.84),'paint',(.22,.26,.24),.015,col=True); box((SH[0]-.05,-.85,D+.42),(.08,2.24,.84),'paint',(.22,.26,.24),.015,col=True)
    # 機関室：大きな エンジンと 配管
    with at(T(-14.4,-1.9,SF)): box((0,0,.18),(3.4,1.5,.36),'steel',(.20,.20,.20),.02); box((0,0,.85),(3.0,1.1,1.0),'paint',(.20,.36,.30),.04); [box((-1.15+q*.58,0,1.50),(.42,.8,.34),'steel',(.40,.40,.38),.03) for q in range(5)]; tube([(-1.4,.0,1.85),(1.4,.0,1.85)],.13,'steel',(.42,.22,.12),14,cap=True); tube([(1.2,0,1.85),(1.2,0,3.45)],.13,'steel',(.42,.22,.12),14); solid((0,0,.9),(3.4,1.5,1.8)); tube([(1.7,0,.85),(1.95,0,.85)],.5,'steel',(.25,.24,.23),28,cap=True)
    for r,z,c in((.06,5.55,(.42,.24,.12)),(.045,5.38,(.20,.34,.40)),(.035,5.25,(.55,.44,.12))): tube([(-16.9,-W_+.2,z),(-10.7,-W_+.2,z)],r,'paint',c,10); tube([(-10.3,-W_+.2,z),(11.1,-W_+.2,z)],r,'paint',c,10)
    box((-16.65,1.0,SF+.9),(.6,1.8,1.8),'paint',(.20,.30,.30),.02,col=True); [box((-16.34,.45+q*.55,SF+1.3),(.02,.36,.36),'glass2',(.05,.06,.07),.004,lm=False) for q in range(3)]
    crate(-11.4,2.5,SF,1.1,.12)
    # 船倉：荷の 山（まっすぐ 見通せないように）
    for x,y,z,s,a in((-7.9,-1.5,0,1.25,.1),(-7.8,-2.75,0,1.1,-.1),(-7.9,-2.0,1.25,1.0,.3),(-5.0,2.5,0,1.2,-.06),(-3.2,-2.7,0,1.25,.15),(-.05,-1.3,0,1.2,.04),(1.3,-1.3,0,1.25,0),(1.3,-1.3,1.25,1.1,.05),(4.6,2.6,0,1.25,.05),(4.5,1.3,0,1.1,.2),(4.6,2.3,1.25,1.0,-.2),(6.9,-1.6,0,1.25,-.1),(6.8,-2.8,0,1.15,.08),(9.6,-2.6,0,1.1,.3)): crate(x,y,SF+z,s,a)
    pallets(-5.2,-1.0,.2,4) if 0 else None
    for x,y in((-9.6,2.9),(-9.0,3.0),(.2,-2.9),(.9,-3.0)): PROP.append(('barrel_03',T(16+x,-22.5+y,-1.6+SF,x),None)); solid((x,y,SF+.46),(.55,.55,.93))
    for x,y,w in((-14.4,.6,1.8),(-11.9,-1.0,1.2),(-7.0,.4,1.8),(-4.6,.2,1.4),(4.6,-.6,1.8),(8.6,.6,1.8)): box((x,y,SC-.04),(w+.08,.34,.06),'steel',DK,.006,lm=False); box((x,y,SC-.085),(w,.24,.03),'lampw',(1.,.84,.62),.004,lm=False)
def shipramps():   # 岸から 船の 口へ：わたし板（0→1.0m）と 手すり
    for a,b in SD:
        x=16+(a+b)/2; w=1.35; y0,y1=-14.75,-18.55; z=SF-1.6; q=[(x-w/2,y0,.03),(x+w/2,y0,.03)]
        n=9; P=np.array([[(x+sx*w/2,y0+(y1-y0)*t,.04+(z-.04)*t) for sx in(-1,0,1)] for t in np.linspace(0,1,n)]); patch('plank',P,P[...,[1,0]],(.8,.74,.66),0,None,(w,3.9)); patch('plank',P-[0,0,.07],P[...,[1,0]],(.5,.46,.42),0,None,None,flip=True)
        ramp((x,y0,0.),(x,y1,z),w)
        for sx in(-1,1): bar((x+sx*w/2,y0,-.0),(x+sx*w/2,y1,z-.04),.05,.12,'steel',(.36,.34,.30)); railing((x+sx*(w/2+.02),y0-.15,.05),(x+sx*(w/2+.02),y1+.45,z-.1))
        for t in np.linspace(.08,.92,11): box((x,y0+(y1-y0)*t,.055+(z-.04)*t),(w-.1,.05,.03),'plank',(.6,.54,.48),.004,lm=False)
def gangways():   # 岸から 船へ：東は 階段、西は はしご。橋で わたる（床 z=4.8）
    Z=4.8
    deck(16.9,19.0,-14.5,-13.0,Z,rail='wn'); stairs((25.4,-13.75,0),(19.0,-13.75,Z),1.25); deck(17.25,18.65,-18.35,-14.5,Z,rail='we')
    for x,y in((17.05,-13.15),(18.85,-13.15),(17.05,-14.35),(18.85,-14.35)): ibeam((x,y,0),(x,y,Z-.15),.16,.16,'steel',DK); solid((x,y,2.3),(.18,.18,4.6)); box((x,y,.02),(.36,.36,.04),'steel',DK,.006,lm=False)
    for y in(-13.15,-14.35): seg((17.05,y,.2),(18.85,y,4.5),.016,'steel',DK,6)
    deck(7.2,9.2,-14.5,-13.2,Z,rail='we'); railing((7.2,-13.25,Z),(7.75,-13.25,Z)); railing((8.65,-13.25,Z),(9.2,-13.25,Z)); deck(7.5,8.9,-18.35,-14.5,Z,rail='we')
    for x,y in((7.35,-13.35),(9.05,-13.35),(7.35,-14.35),(9.05,-14.35)): ibeam((x,y,0),(x,y,Z-.15),.14,.14,'steel',DK); solid((x,y,2.3),(.16,.16,4.6)); box((x,y,.02),(.34,.34,.04),'steel',DK,.006,lm=False)
    rungs((8.2,-13.1),(0,1),.25,Z+.02); climb((8.2,-12.65,0),(8.2,-14.0,Z))
# ---- 遠くの物
def far():
    with at(lm=True,dens=.22,far=True):
        for x,y,yaw,L,t,b,n in((41.6,-7,1.5708,12.19,BLU,None,3),(44.6,-6,1.5708,12.19,ORG,None,2),(41.9,4.5,1.5708,6.06,GRN,None,2),(45,6,1.5708,6.06,RED,None,3),(48.5,-5,1.5708,12.19,GRY,None,4),(51.5,-6,1.5708,12.19,RED,None,3),(-41.4,-7,1.5708,12.19,RED,None,2),(-44.4,-6,1.5708,12.19,TEAL,None,3),(-48,-7,1.5708,12.19,BLU,None,4),(-41.4,4,1.5708,6.06,GRY,None,1)):
            for k in range(n): container(x,y,k*2.595,yaw+rng.normal(0,.008),L,[TEAL,RED,BLU,ORG,GRY,GRN][(int(x*3)+k)%6] if k else t,None,'id0',nocol=True,far=True)
        for x,y,w,d,h,m in((-42,17,20,16,8.5,'brick'),(-9,36,26,14,10,'brickw'),(22,33,22,12,12.5,'brick'),(54,16,18,22,9,'brickw'),(48,36,16,16,17,'plaster')):
            box((x,y,h/2),(w,d,h),m,[rng.uniform(.6,.85)]*3,.03,skip='b',step=5); 
            for i in range(int(w/3)):
                for j in range(int((h-2)/3)):
                    q=(x-w/2+1.7+i*3,y-d/2-.02,2.6+j*3); lit=rng.random()<.16; box(q,(1.5,.05,1.7),'lampw' if lit else 'glass2',(1,.66,.34) if lit else (.05,.06,.07),.01,lm=False); box((q[0],q[1]-.04,q[2]-.95),(1.8,.16,.12),'granite',(.7,.7,.7),.01,lm=False)
        for x in(-62,64):
            with at(T(x,0,0,.5 if x<0 else -.7)): crane(True)
        # 沖の 防波堤と 灯台
        A=np.linspace(-95,30,60); B=np.linspace(-1,1,4); P=np.stack([np.stack([A,np.full_like(A,-88)+b*4+np.sin(A*.9)*.4,np.where(abs(b)<.5,1.0,-2.0)+rng.normal(0,.25,60)],-1) for b in B]); patch('conw',P,P[...,:2],(.5,.5,.5),0,None,(20,3)); tube([(30,-88,0),(30,-88,2),(30,-88,2.2),(30,-88,11),(30,-88,11.2),(30,-88,12.2),(30,-88,12.4),(30,-88,14)],[2.4,2.4,1.5,1.0,1.5,1.5,.8,.7],'paint',(.62,.12,.09),18); box((30,-88,14.4),(1.1,1.1,1),'lampr',(1,.12,.06),.05,lm=False)
def flags():   # 旗ざお（布は ゲームで 計算）
    seg((-23.6,-13.6,0),(-23.6,-13.6,9.5),.05,'paint',WHT,10); seg((29.2,-13.9,0),(29.2,-13.9,9.5),.05,'paint',WHT,10); solid((-23.6,-13.6,1.5),(.14,.14,3)); solid((29.2,-13.9,1.5),(.14,.14,3)); seg((-5.8,4.9,5.7),(-4.2,4.9,6.5),.025,'steel',DK,8)
def lamp(x,y,z,dx,dy,dz,k,e,deg=62,kind='flood'): LAMP.append(dict(p=[x,y,z],d=[float(q) for q in nrm(np.array([dx,dy,dz],float))],c=k,e=e,a=deg,k=kind))
WARM=[1,.56,.24]; COLD=[.74,.88,1.]
def yards():   # 東西の コンテナ置き場
    # 西
    container(-29.6,-10.0,0,0,6.06,RED,'NORDVIK','id2'); container(-29.9,-10.1,2.595,.03,6.06,GRY,'OSTMARE','id0')
    container(-27.4,-1.4,0,math.pi/2,12.19,TEAL,'KAIRYU','id3'); container(-27.4,-4.4,2.595,math.pi/2+.02,6.06,ORG,'KAIRYU','id1')
    container(-33.0,3.6,0,0,6.06,BLU,'NORDVIK','id1',doors=(3.9,3.9),open_=True)
    rungs((-27.4,4.95),(0,1),.25,2.62,.8); climb((-27.4,5.4,0),(-27.4,3.9,2.595))      # 北の はしから 1段目へ
    rungs((-27.4,-1.2),(0,1),2.8,5.2,.8); climb((-27.4,-.75,2.595),(-27.4,-2.2,5.19))   # 1段目から 2段目へ
    for x,y,z,s,a in((-34.2,-9.0,0,1.25,.1),(-35.4,-9.2,0,1.2,-.15),(-34.6,-9.1,1.25,1.0,.3),(-24.9,1.6,0,1.2,.2),(-30.6,6.9,0,1.15,.1),(-30.5,12.9,0,1.25,.1),(-29.2,13.4,0,1.1,-.2),(-25.0,-11.2,0,1.2,.15)): crate(x,y,z,s,a)
    pallets(-31.2,-3.0,.2,6); pallets(-35.6,-1.2,1.4,4)
    # 東
    container(30.5,-4.4,0,math.pi/2,12.19,RED,'NORDVIK','id0'); container(30.5,-7.4,2.595,math.pi/2-.02,6.06,TEAL,'KAIRYU','id3')
    container(34.3,8.6,0,math.pi/2,6.06,GRY,'OSTMARE','id2',doors=(3.9,3.9),open_=True); container(34.4,-10.6,0,.03,6.06,ORG,'KAIRYU','id1')
    rungs((30.5,1.95),(0,1),.25,2.62,.8); climb((30.5,2.4,0),(30.5,.9,2.595)); rungs((30.5,-4.2),(0,1),2.8,5.2,.8); climb((30.5,-3.75,2.595),(30.5,-5.2,5.19))
    for x,y,z,s,a in((35.6,-3.6,0,1.25,.1),(35.5,-2.3,0,1.15,-.1),(35.6,-3.0,1.25,1.0,.4),(26.4,-1.9,0,1.2,.15),(30.0,8.4,0,1.2,.2),(31.2,13.6,0,1.25,-.1),(30.0,13.8,0,1.1,.2),(26.6,-9.4,0,1.2,.1)): crate(x,y,z,s,a)
    pallets(33.4,2.4,.15,6); pallets(27.6,4.6,1.3,5)
    for n,L in(('concrete_road_barrier',((-33.4,-5.9,.2),(-24.9,-6.6,1.5),(-29.6,9.6,.1),(26.2,3.0,1.4),(33.9,-6.4,.1),(34.6,4.0,.2))),('concrete_road_barrier_02',((-31.6,-13.0,1.5),(-35.0,6.6,.1),(24.6,-7.6,1.5),(32.4,-13.0,1.6),(31.8,11.0,.1)))):
        for x,y,a in L: PROP.append((n,T(x,y,0,a),None)); solid((x,y,.41 if n[-1]=='r' else .55),(1.52,.6,.82) if n[-1]=='r' else (1.57,.44,1.1),a)
    for x,y in((-24.7,-8.6),(-25.2,-8.9),(36.8,1.0),(37.0,1.7),(28.6,11.4),(-36.8,2.2)): PROP.append(('barrel_03',T(x,y,0,rng.random()*6),None)); solid((x,y,.46),(.55,.55,.93))
    PROP.append(('covered_car',T(34.8,13.6,0,1.5),None)); solid((34.8,13.6,.45),(1.75,4.2,.9),1.5); solid((34.6,13.6,1.05),(1.5,2.2,.5),1.5)
    PROP.append(('industrial_storage_cart',T(-28.6,7.6,0,.6),None)); solid((-28.6,7.6,.6),(1.5,1.,1.3),.6)
    for x,y,yw in((-37.86,-2.5,-math.pi/2),(-37.86,-9.5,-math.pi/2)): dquad('nC',(x+.06,y,1.9),(0,1,0),z3,.9,1.0,.006)
    for x,y in((-30.5,-6.2),(28.0,-12.2),(32.6,5.6)):   # 高い 照明の 柱（明るさは 焼きつけ）
        seg((x,y,0),(x,y,8.2),.085,'steel',(.33,.35,.35),12); box((x,y,.06),(.46,.46,.12),'conw',(.8,.8,.8),.02); solid((x,y,2),(.22,.22,4)); bar((x-.7,y,8.1),(x+.7,y,8.1),.08,.08,'steel',DK)
        for q in(-.5,.5): box((x+q,y-.1,8.0),(.42,.34,.12),'steel',DK,.01,lm=False); box((x+q,y-.1,7.925),(.38,.30,.02),'lampw',WARM,.003,lm=False)
    dquad('nA',(-29.2,2.4,.004),(0,1,0),(-1,0,0),1.7,1.9,.004,3); dquad('nB',(28.0,-6.2,.004),(0,-1,0),(1,0,0),1.7,1.9,.004,3)
    dquad('line',(-31,-11.9,.002),(1,0,0),(0,1,0),13,.13,.004,14); dquad('line',(31,-11.9,.002),(1,0,0),(0,1,0),13,.13,.004,14)
def build():
    ground(); shedA(); shedB(); bounds(); flags()
    with at(dens=.6): crane()
    # コンテナの ならび
    container(-15.2,-7.0,0,0,6.06,RED,'NORDVIK','id0'); container(-14.3,-7.15,2.595,.035,6.06,GRY,'OSTMARE','id2')
    container(-20.9,-9.6,0,math.pi/2,6.06,TEAL,'KAIRYU','id1')
    container(-7.4,-1.25,0,0,6.06,ORG,'KAIRYU','id1',doors=(3.9,3.9),open_=True)
    container(12.4,-9.4,0,0,12.19,BLU,'NORDVIK','id3'); container(15.6,-9.3,2.595,-.03,6.06,RED,'NORDVIK','id0')
    container(20.2,-1.0,0,math.pi/2,6.06,GRN,'OSTMARE','id2'); container(9.4,-1.6,0,.12,6.06,GRY,'OSTMARE','id2')
    # 足場：コンテナの 上へ
    with at(T(9.4,-1.6,0,.12)):
        deck(-4.55,-3.05,-1.2,1.2,2.6,rail='wn'); stairs((-3.8,-5.2,0),(-3.8,-1.2,2.6),1.1); [ (ibeam((x,y,0),(x,y,2.45),.12,.12,'steel',DK),solid((x,y,1.2),(.14,.14,2.4))) for x in(-4.45,-3.2) for y in(-1.1,1.1)]
        for s in(-1,1): seg((-4.45,s*1.1,.2),(-3.2,s*1.1,2.4),.015,'steel',DK,6)
        for i,(x,y) in enumerate(((-.4,-.98),(.35,-.98),(1.1,-.98),(-.02,-.98),(.72,-.98))): PROP.append(('cement_bag',T(9.4,-1.6,0,.12)@T(x,y,2.6+(.17 if i>2 else 0),1.57+rng.normal(0,.12)),None))
        solid((.35,-.98,2.8),(2.2,.5,.62))
    ship(16,-22.5,0.0,gap=((-8.55,-7.05),(1.2,2.7))); gangways(); shipramps(); yards(); far()
    # 遮蔽物
    for x,y,a in((-1.9,-9.2,.25),(2.1,-8.4,-.15),(-11,-11.5,1.4),(5.2,-3.0,1.2)): PROP.append(('concrete_road_barrier',T(x,y,0,a),None)); solid((x,y,.41),(1.52,.6,.82),a)
    for x,y,a in((1.6,8.2,.1),(-2.0,5.2,.35),(16.5,1.6,-.2),(-21.5,-2.4,1.5)): PROP.append(('concrete_road_barrier_02',T(x,y,0,a),None)); solid((x,y,.55),(1.57,.44,1.1),a)
    # 木箱の 大きな山（板ばり）
    for x,y,z,s,a in((-12.2,8.4,.035,1.25,.12),(-12.0,9.75,.035,1.25,-.05),(-12.15,9.0,1.285,1.1,.3),(-9.0,6.3,.035,1.2,.2),(-16.0,12.2,.035,1.25,-.1),(-14.7,12.3,.035,1.1,.15),(14.2,6.9,1.1,1.1,.1),(18.6,6.6,1.1,1.2,-.15),(4.6,14.3,0,1.25,.1),(4.7,13.0,0,1.1,-.1),(4.65,13.9,1.25,.95,.4),(-17.3,-5.15,0,1.2,.04),(16.8,-7.55,0,1.2,.05),(3.0,-12.6,0,1.2,.3)): crate(x,y,z,s,a)
    for x,y,a in((-3.9,-12.0,.3),(17.0,-5.3,.1)): pallets(x,y,a,5)
    ropes(); 
    P=lambda n,*a,o=None:PROP.append((n,T(*a),o))
    for x,y in((-9.2,8.6),(-8.5,8.9),(-8.9,9.3),(17.9,-12.7),(18.6,-12.5)): P('barrel_03',x,y,.0 if y<0 else .035,rng.random()*6); solid((x,y,.46),(.55,.55,.93))
    P('covered_car',2.6,.6,0,.15); solid((2.6,.6,.45),(1.75,4.2,.9),.15); solid((2.6,.8,1.05),(1.5,2.2,.5),.15)
    P('portable_generator',6.3,-11.6,0,.4); solid((6.3,-11.6,.3),(.8,.6,.6),.4); P('hand_truck',-7.0,3.6,0,2.8); P('lifebuoy',-4.6,-6.0,1.75,0); P('worn_metal_rack',-20.9,6.0,.035,1.57); solid((-20.9,6.0,.95),(.6,.92,1.9)); P('steel_frame_shelves_03',-12.6,14.0,.035,0) ; solid((-12.6,14.0,1.1),(2.4,.7,2.2))
    P('industrial_storage_cart',-8.4,12.0,.035,1.2); solid((-8.4,12,.6),(1.5,1.,1.3),1.2); P('fire_hydrant',5.6,8.6,0,.3); solid((5.6,8.6,.4),(.4,.4,.8)); P('water_manhole_cover',.6,3.6,.0,0); P('water_manhole_cover',-9.5,-10.2,.0,0)
    P('metal_trash_can',5.6,12.2,0,1.6); solid((5.7,12.2,.4),(.6,1.2,.8)); P('old_military_crate',11.6,7.2,1.1,.0); solid((11.6,7.2,1.2),(1.8,.9,.3)); P('wooden_military_crate',9.2,7.3,1.1,1.5); solid((9.2,7.3,1.35),(.5,1.2,.5)); P('ladder_sectioned_01',-17.6,16.2,.035,0)
    for i in range(3): P('old_tyre',6.9,2.9,.09+.165*i,i,math.pi/2*1.0 if 1 else 0)
    solid((6.9,2.9,.25),(.6,.6,.5))
    P('ocean_buoy',-8.6,-13.1,.62,.6,.0,1.35); P('lateral_sea_marker',-14,-34,-1.4,0); P('ocean_buoy',3,-27,-1.3,0); P('trashbag',5.75,13.3,0,.4); P('trashbag',5.7,13.75,0,2.4); P('power_box_01',-5.7,8.0,1.3,1.57); P('korean_fire_extinguisher_01',-7.0,4.7,.035,0)
    P('modular_industrial_pipes_01',10,30,-20,0) if 0 else None
    # こわせる物
    B=lambda n,x,y,z=0,a=0:BRK.append(dict(m=n,p=[x,y,z],a=a))
    for a in(('Barrel_01',-10.6,-6.9),('Barrel_01',5.9,-6.4),('Barrel_01',17.2,3.6),('Barrel_01',-13.6,6.4,.035),('Barrel_01',.9,12.6),('Barrel_02',-11.2,-6.6),('Barrel_02',6.5,-6.0),('Barrel_02',-3.0,12.4),('small_lpg_tank',12.8,7.4,1.1),('small_lpg_tank',-17.3,-9.0),('plastic_crate_01',13.0,6.6,1.1,.3),('plastic_crate_01',-10.2,6.5,.035,.5),('plastic_crate_01',-10.25,6.45,.30,.9),('plastic_crate_03',2.0,-11.4,0,.4),('plastic_crate_03',-16.6,-4.6,0,1.1),('cardboard_box_01',-15.2,10.9,.035,.4),('cardboard_box_01',-15.0,10.4,.035,1.2),('cardboard_box_01',-19.4,12.0,3.2,.2),('cardboard_box_01',4.5,12.0,0,.7),('metal_jerrycan_green',7.2,-11.0,0,.8),('metal_jerrycan_green',-19.2,13.5,3.2,.3),('industrial_pastic_container',10.6,6.3,1.1,.5),('industrial_pastic_container',-5.2,3.1,0,.1)): B(*a)
    # 灯り
    PROP.append(('flood_lights',T(-.6,-12.6,0,2.7),'stand')); solid((-.6,-12.6,.8),(.35,.35,1.6)); lamp(-.6,-12.55,1.95,.25,1,-.12,COLD,260,64); PROP.append(('flood_lights',T(19.6,-6.0,0,.9),'stand')); solid((19.6,-6,.8),(.35,.35,1.6)); lamp(19.55,-5.95,1.95,-1,.35,-.14,COLD,220,64)
    fl(0,-6.0,6.45,0,.45,-1,COLD,420,70); fl(-4.6,-9.4,6.3,-.75,.3,-1,COLD,260,66)
    hang(-14,8.2,5.55,620); hang(-10.6,12.2,5.55,480); walll(-14.8,3.7,4.85,0,190); walll(6.0,11.0,4.3,1,210); walll(14.4,7.9,3.75,0,170); walll(-5.6,6.1,4.2,2,170)
def fl(x,y,z,dx,dy,dz,c,e,deg):
    lamp(x,y,z,dx,dy,dz,c,e,deg); d=nrm(np.array([dx,dy,dz],float)); yaw=math.atan2(dy,dx); p=math.atan2(-dz,math.hypot(dx,dy))
    with at(T(x,y,z,yaw,p)): box((-.10,0,0),(.12,.46,.34),'steel',DK,.015,lm=False); box((-.035,0,0),(.012,.40,.28),'lampc',COLD,.004,lm=False); [box((-.2,q,0),(.09,.014,.30),'steel',DK,.003,lm=False) for q in np.linspace(-.18,.18,8)]
    seg((x,y,z+.1),(x,y,z+.45),.02,'steel',DK,8)
def hang(x,y,z,e):
    lamp(x,y,z-1.33,0,.02,-1,WARM,e,78,'hang'); PROP.append(('hanging_industrial_lamp',T(x,y,z,0),None)); tube([(x,y,z-1.14),(x,y,z-1.24)],[.03,.045],'lampw',WARM,10,cap=True)
def walll(x,y,z,f,e):
    d=[(0,-1),(-1,0),(1,0)][f]; lamp(x+d[0]*.42,y+d[1]*.42,z-.12,d[0]*.42,d[1]*.42,-1,WARM,e,76,'wall'); a=np.array([x-d[0]*.1,y-d[1]*.1,z]); D=np.array([*d,0.]); tube([a,a+D*.12+z3*.16,a+D*.34+z3*.2,a+D*.52+z3*.10,a+D*.52],.016,'steel',DK,8); t=np.linspace(0,1,8); c=a+D*.52
    tube([c-z3*(.02+.17*q) for q in t],.035+.17*t**1.5,'steel',(.12,.17,.15),20); tube([c-z3*(.188-.165*q) for q in t],.03+.17*(1-t)**1.5,'lampw',[q*.35 for q in WARM],20); tube([c-z3*.07,c-z3*.13,c-z3*.17,c-z3*.19],[.03,.045,.035,.005],'lampw',[1,.62,.3],12)
def crate(x,y,z,s,a):
    solid((x,y,z+s/2),(s,s,s),a)
    with at(T(x,y,z,a)):
        n=7; w=s/n; c=rng.uniform(.75,1.0)
        for f in range(5):
            R=[T(),T(yaw=math.pi/2),T(yaw=math.pi),T(yaw=-math.pi/2),None][f]
            for i in range(n):
                k=c*rng.uniform(.8,1.12); q=(i+.5)*w-s/2
                if f<4:
                    with at(R): box((q,-s/2+.022,s/2),(w-.006,.022,s-.02),'plank',(k,k*.97,k*.93),.004,skip='nb',step=0)
                else: box((q,0,s-.012),(w-.006,s-.03,.022),'plank',(k,k*.97,k*.93),.004,skip='b',step=0)
        for f in range(4):
            with at([T(),T(yaw=math.pi/2),T(yaw=math.pi),T(yaw=-math.pi/2)][f]):
                k=c*.9
                for zz in(.055,s-.055): box((0,-s/2+.004,zz),(s,.03,.10),'plank',(k,k,k),.006,uvr=1,lm=False)
                for q in(-1,1): box((q*(s/2-.055),-s/2+.0035,s/2),(.10,.03,s-.21),'plank',(k,k,k),.006,lm=False)
                bar((-s/2+.13,-s/2+.004,.13),(s/2-.13,-s/2+.004,s-.13),.09,.024,'plank',(k,k,k)) 
                bolts([(q*(s/2-.055),-s/2-.011,zz) for q in(-1,1) for zz in(.035,.075,s-.035,s-.075)],(0,-1,0),'steel',.006,.003)
def pallets(x,y,a,n):
    solid((x,y,n*.0725),(1.2,1.0,n*.145),a)
    for k in range(n):
        with at(T(x+rng.normal(0,.02),y+rng.normal(0,.02),k*.145,a+rng.normal(0,.04))):
            c=rng.uniform(.6,1.0)
            for i in range(7): box((-.55+i*1.1/6,0,.133),(.115,1.0,.022),'plank',[c*rng.uniform(.8,1.1)]*3,.004,step=0,lm=k==n-1)
            for q in(-.45,0,.45): box((0,q,.111),(1.2,.10,.022),'plank',[c]*3,.004,uvr=1,lm=False,step=0); [box((r,q,.06),(.12,.10,.08),'plank',[c*.8]*3,.005,lm=False,step=0) for r in(-.53,0,.53)]; box((0,q,.011),(1.2,.10,.022),'plank',[c*.8]*3,.004,uvr=1,lm=False,step=0)
def ropes():
    for x,y,r in((-17.6,-12.9,.42),(9.6,-13.2,.36)):   # とぐろを巻いた 綱
        t=np.linspace(0,2*np.pi*13,420); R=r-.045*((t/(2*np.pi))%4)-.02; Z=.028+.05*np.floor(t/(2*np.pi)/4)+.004*np.sin(t*1.7); tube(np.c_[x+R*np.cos(t),y+R*np.sin(t),Z],.026,'rope',(1,1,1),7)
    tube(catenary((-13.5,-14.35,.2),(-4.6,-18.55,3.3),.7,40),.035,'rope',(1,1,1),8); tube(catenary((13.5,-14.35,.2),(10.0,-18.2,3.4),.6,30),.035,'rope',(1,1,1),8); tube(catenary((27.5,-14.35,.2),(33.0,-19.6,4.6),.9,40),.035,'rope',(1,1,1),8)
    tube(catenary((-5.7,9.6,6.0),(6.2,12.0,6.9),.55,30),.014,'black',(.03,.03,.03),6); tube(catenary((-5.7,9.9,6.0),(6.2,12.3,6.9),.7,30),.010,'black',(.03,.03,.03),6); tube(catenary((-5.7,5.4,6.1),(-4.3,-6.4,7.0),.6,30),.014,'black',(.03,.03,.03),6)
GRID=[-38.,32,-27.,19,2.5]; PZ=[.35,2.,5.4,8.6]   # 港の 光の格子（ゲーム側の HARB の grid・pz と 同じ数）
