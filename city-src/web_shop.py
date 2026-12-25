"""店の中の絵： python web_shop.py 行… で w/sh_{行}_{b|f}.png を描き、python web_shop.py pack で ../city-web/data/ にまとめる
行 0コンビニ 1食堂 2洗濯 3本・レコード 4電器 5服 6ビルの受付。b＝奥（高さ4.1m） f＝手前（高さ2.05m、すける）。横16mでつながる"""
import bpy,sys,math,random,os,numpy as np
from PIL import Image,ImageDraw,ImageFont
from paths import *
from mathutils import Vector
D=bpy.data; DAT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../city-web/data/')
FT='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
if not os.path.exists(FT): import glob; FT=[x for x in glob.glob('/usr/share/fonts/**/*.ttf',recursive=True) if 'Bold' in x and 'Mono' not in x][0]
def labels():
    """商品の箱の絵 8×8。落ち着いた色を多めに、同じ品を何個も並べて使う"""
    r=random.Random(9); N=8; Z=128; im=Image.new('RGB',(N*Z,N*Z)); d=ImageDraw.Draw(im)
    W=['OATS','SALTINES','COFFEE','TIDE UP','CHIPS','RICE','SOUP','BEANS','COOKIES','SUGAR','TEA','PASTA','CRUNCH','MILK','SOAP','JUICE','NUTS','CORN','GUM','CEREAL']
    B=[(196,34,30),(24,52,120),(230,226,214),(240,190,40),(20,92,58),(120,72,36),(30,30,34),(200,96,24),(214,214,216),(110,24,40),(60,120,170),(236,220,180)]
    for i in range(N*N):
        x,y=i%N*Z,i//N*Z; b=r.choice(B); c=r.choice([q for q in B if abs(sum(q)-sum(b))>200]); d.rectangle((x,y,x+Z,y+Z),fill=b); k=r.randrange(4)
        if k==0: d.rectangle((x,y+Z*.62,x+Z,y+Z),fill=c)
        if k==1: d.ellipse((x+16,y+34,x+Z-16,y+Z-20),fill=c)
        if k==2: d.polygon([(x,y+Z),(x+Z,y+Z*.45),(x+Z,y+Z)],fill=c)
        if k==3: d.rectangle((x+10,y+10,x+Z-10,y+Z*.42),fill=c)
        t=r.choice(W); f=ImageFont.truetype(FT,int(min(30,150/len(t)))); q=(250,248,240) if sum(b)<380 else (30,24,24); d.text((x+Z/2,y+Z*.27),t,font=f,fill=q,anchor='mm',stroke_width=2,stroke_fill=b if k!=3 else c); [d.rectangle((x+20,y+Z-16+j*5,x+Z-r.randrange(20,60),y+Z-14+j*5),fill=q) for j in range(2)]
    im.save(OUT+'labels.png')
    im=Image.new('RGB',(1024,512)); d=ImageDraw.Draw(im)  # テレビの画面
    for i in range(8):
        x,y=i%4*256,i//4*256; a=np.array(r.choice([(20,70,150),(190,90,30),(20,110,70),(130,30,80),(200,190,170)]),'f4'); g=np.linspace(1.2,.35,256)[:,None,None]*a; im.paste(Image.fromarray(np.broadcast_to(np.clip(g,0,255),(256,256,3)).astype('u1')),(x,y))
        for _ in range(5): X,Y,w=x+r.randrange(200),y+90+r.randrange(110),r.randrange(20,90); d.rectangle((X,Y,min(X+w,x+255),y+255),fill=tuple(int(v*r.uniform(.2,.8)) for v in a))
        d.rectangle((x+14,y+206,x+190,y+236),fill=(235,235,235)); d.ellipse((x+150,y+30,x+200,y+80),fill=(250,240,210))
    im.save(OUT+'screens.png')
MT={}
def mat(n,c,ro=.5,me=0.,em=0.,tex=None):
    if n in MT: return MT[n]
    m=D.materials.new(n); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=ro; b.inputs['Metallic'].default_value=me
    if tex: i=t.nodes.new('ShaderNodeTexImage'); i.image=D.images.load(tex); t.links.new(i.outputs[0],b.inputs['Base Color']); 
    if em: b.inputs['Emission Color'].default_value=(*c,1); b.inputs['Emission Strength'].default_value=em; tex and t.links.new(i.outputs[0],b.inputs['Emission Color'])
    MT[n]=m; return m
class G:
    def __init__(s): s.v=[];s.f=[];s.m=[];s.u=[];s.ms=[]
    def mi(s,m):
        if m not in s.ms: s.ms.append(m)
        return s.ms.index(m)
    def box(s,x,y,z,w,d,h,m,uv=None):
        """x=左右の中心 y=奥行きの中心（手前が−） z=下"""
        k=len(s.v); a,b=x-w/2,x+w/2; c,e=y-d/2,y+d/2; s.v+=[(a,c,z),(b,c,z),(b,e,z),(a,e,z),(a,c,z+h),(b,c,z+h),(b,e,z+h),(a,e,z+h)]
        for f in((0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7),(3,2,1,0)): s.f.append([k+i for i in f]); s.m.append(s.mi(m)); u=uv or(0,0,1,1); s.u+=[(u[0],u[1]),(u[2],u[1]),(u[2],u[3]),(u[0],u[3])]
    def lathe(s,x,y,z,pr,m,n=14,uv=None):
        k=len(s.v)
        for r,h in pr:
            for i in range(n): a=2*math.pi*i/n; s.v.append((x+r*math.cos(a),y+r*math.sin(a),z+h))
        for j in range(len(pr)-1):
            for i in range(n):
                i2=(i+1)%n; s.f.append([k+j*n+i,k+j*n+i2,k+j*n+n+i2,k+j*n+n+i]); s.m.append(s.mi(m)); s.u+=[(0,0)]*4
        s.f.append([k+(len(pr)-1)*n+i for i in range(n)]); s.m.append(s.mi(m)); s.u+=[(0,0)]*n
    def ringy(s,x,y,z,r0,r1,m,n=28):
        k=len(s.v); [s.v.append((x+r*math.cos(2*math.pi*i/n),y+o,z+r*math.sin(2*math.pi*i/n))) for r,o in((r0,0),(r1,0),(r1,.05)) for i in range(n)]
        for j in range(2):
            for i in range(n): i2=(i+1)%n; s.f.append([k+j*n+i,k+j*n+i2,k+j*n+n+i2,k+j*n+n+i]); s.m.append(s.mi(m)); s.u+=[(0,0)]*4
    def obj(s,n='o',bev=0.):
        me=D.meshes.new(n); me.from_pydata(s.v,[],s.f); [me.materials.append(m) for m in s.ms]; me.polygons.foreach_set('material_index',s.m); l=me.uv_layers.new(); l.data.foreach_set('uv',[q for p in s.u for q in p]); o=D.objects.new(n,me); bpy.context.collection.objects.link(o)
        if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=2
        return o
r=random.Random(3)
def goods(g,x0,x1,y,z,mh,lab,face=(2,6),sz=(.10,.24)):
    x=x0
    while x<x1-.08:
        w=r.uniform(*sz); h=min(mh*.94,w*r.uniform(1.,1.7)); i=r.randrange(64); u=((i%8+.03)/8,(i//8+.03)/8,(i%8+.97)/8,(i//8+.97)/8)
        for _ in range(r.randint(*face)):
            if x+w>x1: x=x1; break
            if r.random()>.06: g.box(x+w/2,y+r.uniform(0,.03),z,w*.95,.14,h,lab,u)
            x+=w
def bottles(g,x0,x1,y,z,mh,cols):
    x=x0+.05
    while x<x1-.05:
        m=r.choice(cols); h=min(mh*.92,r.uniform(.24,.33)); q=r.uniform(.032,.043); n=r.randint(3,9)
        for _ in range(n):
            if x>x1-.05: break
            g.lathe(x,y,z,[(q,0),(q,h*.60),(q*.42,h*.78),(q*.38,h)],m,10); g.box(x,y-q*.92,z+h*.18,q*1.5,.01,h*.28,LB,(0,.9,.01,.91)); x+=q*2.25
def common():
    global LB,GL,WHT,STL,DK,WD,LABEL
    LB=mat('紙',(.75,.70,.58)); WHT=mat('白',(.72,.72,.70),.45); STL=mat('鉄',(.6,.61,.62),.3,1.); DK=mat('黒',(.025,.025,.028),.4); WD=mat('木',(.17,.08,.035),.45); LABEL=mat('商品',(1,1,1),.4,tex=OUT+'labels.png')
def scene(k,lay):
    g=G(); s=G(); B=lay=='b'; common(); bot=[mat('瓶緑',(.02,.10,.035),.12),mat('瓶茶',(.13,.045,.01),.12),mat('瓶白',(.55,.60,.60),.1),mat('瓶琥',(.38,.15,.02),.12),mat('瓶赤',(.28,.02,.02),.2),mat('瓶青',(.03,.10,.3),.15)]
    W=16; wl={0:(.62,.63,.60),1:(.20,.07,.045),2:(.36,.50,.52),3:(.30,.24,.16),4:(.10,.11,.13),5:(.60,.54,.47),6:(.34,.31,.27)}[k]
    if B: g.box(8,.5,-.2,W+4,.1,4.6,mat('壁%d'%k,wl,.7))
    if k==0 and B: # 飲み物の冷蔵庫
        cool=mat('冷光',(.86,.95,1.),em=5.); n=20
        for i in range(n):
            x=(i+.5)*W/n; g.box(x,.34,.1,W/n-.02,.05,2.3,WHT); g.box(x-W/n/2,-.12,.05,.05,.12,2.4,DK); g.box(x+.30,-.16,.95,.025,.04,.55,STL); s.box(x-W/n/2+.05,.0,.2,.02,.03,2.1,cool)
            for z in np.arange(.18,2.2,.36):
                g.box(x,.12,z-.02,W/n-.06,.4,.02,STL)
                if r.random()<.6: bottles(g,x-.36,x+.36,.02,z,.34,[r.choice(bot)])
                else: goods(g,x-.36,x+.36,.0,z,.33,LABEL,(3,7),(.066,.10))
        g.box(8,-.1,2.45,W+2,.3,.55,mat('帯',(.03,.22,.13),.4)); g.box(8,-.1,.0,W+2,.2,.1,DK)
        for i in range(5): s.box(1.6+i*3.2,-.27,2.58,1.9,.02,.28,mat('帯光',(.9,.95,.85),em=2.5))
    if k==0 and not B:
        for a in(.4,4.5,8.7,12.6):
            g.box(a+1.55,.25,.0,3.1,.04,1.5,WHT); g.box(a,.1,0,.05,.5,1.55,WHT); g.box(a+3.1,.1,0,.05,.5,1.55,WHT)
            for z in(.14,.47,.80,1.13): g.box(a+1.55,.05,z-.03,3.1,.44,.03,WHT); goods(g,a+.05,a+3.05,-.05,z,.30,LABEL,(2,5),(.12,.24)); g.box(a+1.55,-.18,z-.035,3.1,.012,.045,mat('値札',(.75,.62,.12)))
            goods(g,a+.1,a+3.,.05,1.5,.32,LABEL,(3,6),(.18,.28))
    if k==1 and B: # 食堂・酒場
        tl=mat('板',(.13,.055,.025),.4); [g.box((i+.5)*W/40,.42,0,W/40-.012,.05,1.2,tl) for i in range(40)]; mir=mat('鏡',(.55,.5,.44),.08,1.)
        for a in(1.,6.4,11.8):
            g.box(a+1.7,.38,1.25,3.4,.03,1.5,mir); g.box(a+1.7,.36,2.75,3.6,.12,.10,WD); g.box(a-.05,.36,1.2,.10,.12,1.6,WD); g.box(a+3.45,.36,1.2,.10,.12,1.6,WD)
            for z in(1.28,1.72,2.16): g.box(a+1.7,.20,z-.03,3.4,.30,.03,WD); bottles(g,a+.1,a+3.3,.14,z,.42,bot)
        for a in(5.,10.4,15.4): g.box(a+.2,.35,1.5,.9,.05,1.2,mat('黒板',(.02,.028,.024),.7)); [s.box(a+.2-.05*(j%3),.31,1.62+j*.13,.5+.1*(j%2),.01,.03,mat('白墨',(.7,.68,.6))) for j in range(8)]; g.box(a+.2,.36,1.46,1.,.05,.05,WD)
    if k==1 and not B:
        g.box(8,.3,0,W+2,.3,1.02,mat('前板',(.10,.035,.02),.35)); g.box(8,.15,1.02,W+2,.7,.06,mat('天板',(.30,.17,.08),.18)); g.box(8,.10,.14,W+2,.05,.04,mat('真鍮',(.7,.45,.15),.25,1.)); sr=mat('座',(.33,.02,.02),.3)
        for i in range(15): x=.6+i*1.067; g.lathe(x,-.35,0,[(.20,0),(.19,.03),(.03,.05),(.03,.68)],STL,16); g.lathe(x,-.35,.68,[(.17,0),(.19,.03),(.19,.09),(.16,.11)],sr,20)
        for i in range(9): x=1.+i*1.8; g.box(x,.1,1.08,.13,.1,.16,STL); g.lathe(x+.22,.1,1.08,[(.03,0),(.03,.13),(.012,.18)],bot[4],10); r.random()<.7 and g.lathe(x+.75,.05,1.08,[(.03,0),(.042,.13)],mat('杯',(.6,.62,.62),.1),12)
    if k==2 and B:
        wm=mat('機',(.62,.64,.65),.3); dk=mat('窓',(.012,.014,.018),.08); cl=[mat('布%d'%i,c,.8) for i,c in enumerate([(.4,.05,.05),(.06,.12,.3),(.6,.58,.5),(.08,.2,.14)])]
        for i in range(20):
            x=(i+.5)*.8
            for z in(.12,1.18): g.box(x,.25,z,.77,.5,1.02,wm); g.ringy(x,-.02,z+.46,.21,.29,STL); g.ringy(x,-.005,z+.46,.0,.21,dk); r.random()<.55 and g.ringy(x+r.uniform(-.05,.05),-.012,z+.36,.0,r.uniform(.08,.12),r.choice(cl)); g.box(x-.12,-.01,z+.86,.34,.02,.08,DK); s.box(x+.24,-.012,z+.88,.05,.02,.04,mat('灯',(.2,1.,.35),em=4.))
        g.box(8,.4,2.3,W+2,.1,.5,mat('案内',(.03,.14,.34),.4))
    if k==2 and not B:
        for a in(1.,6.4,11.6):
            g.box(a+1.3,.1,.86,2.6,.7,.05,WHT); [g.box(a+q,.1,0,.05,.6,.86,STL) for q in(.1,2.5)]; [g.box(a+.5+j*.5,.05,.91,.36,.4,.05+.05*r.randrange(1,4),mat('畳%d'%(j%4),[(.5,.5,.52),(.10,.16,.30),(.45,.12,.10),(.5,.44,.3)][j%4],.9)) for j in range(4)]
            x=a+3.6; g.box(x,.1,.42,.62,.5,.03,STL); [g.box(x+q,-.15,.42,.012,.012,.42,STL) for q in np.linspace(-.3,.3,11)]; g.box(x,-.15,.84,.62,.02,.02,STL); [g.box(x+q,.1,.05,.03,.03,1.5,STL) for q in(-.3,.3)]; g.box(x,.1,1.55,.62,.03,.03,STL)
    if k==3 and B:
        sp=[mat('背%d'%i,c,.6) for i,c in enumerate([(.28,.04,.03),(.04,.09,.20),(.05,.13,.07),(.42,.36,.26),(.10,.05,.025),(.03,.03,.035),(.34,.20,.05),(.20,.22,.24)])]
        for i in range(10):
            a=i*1.6; g.box(a,.2,0,.05,.4,2.9,WD); g.box(a+.8,.2,2.88,1.6,.42,.08,WD)
            for z in np.arange(.12,2.8,.345):
                g.box(a+.8,.2,z-.03,1.58,.38,.03,WD); x=a+.04
                while x<a+1.54:
                    m=r.choice(sp); h=r.uniform(.20,.29); w=r.uniform(.022,.055)
                    for _ in range(r.randint(1,5)):
                        if x+w>a+1.55: x=9e9; break
                        if r.random()>.03: g.box(x+w/2,.10+r.uniform(0,.02),z,w*.93,.2,h*r.uniform(.98,1.),m); g.box(x+w/2,-.004,z+h*.6,w*.6,.008,h*.12,LB)
                        x+=w
    if k==3 and not B:
        for a in(.5,4.6,8.7,12.7):
            g.box(a+1.4,.2,0,2.8,.6,.12,DK); g.box(a+1.4,.2,.55,2.8,.7,.30,WD)
            for j in range(8): 
                for q in range(6): i=r.randrange(64); g.box(a+.2+j*.345,.0+q*.05,.72,.31,.008,.31+.004*q,LABEL,((i%8)/8,(i//8)/8,(i%8+1)/8,(i//8+1)/8))
            [g.box(a+q,.2,.1,.06,.5,.5,WD) for q in(.1,2.7)]
    if k==4 and B:
        sc=mat('画面',(1,1,1),.2,em=1.6,tex=OUT+'screens.png'); x=.2
        for z,h in((.75,.55),(1.42,.62),(2.15,.68)):
            x=.15
            while x<15.6: w=h*1.7*r.uniform(.85,1.1); i=r.randrange(8); w=min(w,15.9-x); g.box(x+w/2,.3,z,w,.08,h,DK); s.box(x+w/2,.255,z+.03,w-.05,.01,h-.06,sc,((i%4+.02)/4,(i//4+.02)/2,(i%4+.98)/4,(i//4+.98)/2)); x+=w+.12
        g.box(8,.2,.0,W+2,.4,.62,mat('台',(.05,.055,.06),.4)); s.box(8,-.01,.58,W+2,.01,.02,mat('青線',(.1,.4,1.),em=6.))
    if k==4 and not B:
        for a in(.8,5.,9.,13.):
            g.box(a+1.1,.2,0,2.2,.7,.82,WHT); 
            for j in range(5): i=r.randrange(64); q=r.randrange(3); x=a+.25+j*.42; g.box(x,.1,.82,.34,.3,(.12,.26,.42)[q],DK if q else STL,None); q==1 and (g.ringy(x-.08,-.06,.95,.02,.07,STL),g.ringy(x+.08,-.06,.95,.02,.07,STL)); q==2 and g.box(x,-.055,.88,.28,.01,.28,LABEL,((i%8)/8,(i//8)/8,(i%8+1)/8,(i//8+1)/8))
    if k==5 and B:
        cs=[mat('服%d'%i,c,.85) for i,c in enumerate([(.03,.03,.035),(.30,.28,.25),(.05,.08,.16),(.26,.05,.05),(.42,.35,.24),(.10,.13,.09),(.5,.49,.47),(.2,.11,.06)])]
        for lv in(.25,1.45):
            for a in(.4,4.4,8.4,12.4):
                g.box(a+1.7,.2,lv+1.02,3.4,.03,.03,STL); x=a+.05
                while x<a+3.35:
                    m=r.choice(cs)
                    for _ in range(r.randint(2,6)):
                        if x>a+3.35: break
                        h=r.uniform(.68,.95); g.box(x,.15+r.uniform(-.03,.03),lv+.98-h,.045,.42,h,m); x+=.062
        for a in(3.9,7.9,11.9,15.9): g.box(a,.35,.2,.42,.03,2.3,mat('鏡',(.55,.5,.44),.05,1.)); g.box(a,.37,.15,.5,.03,2.4,WD)
        [s.box(2.1+i*4,.1,2.95,3.,.03,.04,mat('暖',(1.,.75,.45),em=9.)) for i in range(4)]
    if k==5 and not B:
        sk=mat('人形',(.68,.64,.58),.35)
        for j,a in enumerate((1.4,4.,8.2,11.,14.)):
            m=mat('着%d'%j,[(.05,.06,.10),(.35,.05,.05),(.40,.33,.22),(.03,.03,.03),(.12,.18,.14)][j],.85); m2=mat('下%d'%j,[(.10,.09,.08),(.04,.05,.09),(.05,.05,.05),(.25,.23,.2),(.07,.06,.06)][j],.85); g.lathe(a,.1,0,[(.22,0),(.22,.03)],STL,24)
            for q in(-.09,.09): g.lathe(a+q,.1,.03,[(.05,0),(.065,.4),(.085,.80)],m2,14); g.lathe(a+q*2.4,.1,.72,[(.035,0),(.05,.3),(.06,.62)],m,12)
            g.lathe(a,.1,.80,[(.165,0),(.14,.22),(.19,.48),(.17,.60),(.06,.66)],m,22); g.lathe(a,.1,1.44,[(.05,0),(.05,.06),(.085,.13),(.10,.22),(.08,.30),(.03,.335)],sk,20)
        for a in(5.4,12.): g.box(a+.9,.1,.70,1.8,.8,.05,WD); [g.box(a+q,.1,0,.05,.6,.7,WD) for q in(.1,1.7)]; [g.box(a+.3+j*.42,.05,.75,.34,.4,.06*r.randint(1,4),mat('積%d'%(j%3),[(.2,.22,.3),(.45,.42,.36),(.28,.07,.06)][j%3],.9)) for j in range(4)]
    if k==6 and B: # 受付：石の壁・エレベーター・あかり
        st=mat('石',(.42,.38,.32),.22)
        for i in range(10):
            for j in range(3): g.box((i+.5)*1.6,.4,j*1.36+.01,1.585,.06,1.345,st)
        for a in(1.6,4.8,11.2,14.4): g.box(a,.34,0,1.5,.08,2.45,mat('枠',(.35,.24,.10),.25,1.)); [g.box(a+q,.29,.02,.63,.04,2.3,STL) for q in(-.32,.32)]; s.box(a,.28,2.56,.3,.02,.1,mat('階',(1.,.45,.12),em=6.))
        [s.box(a,.30,3.05,.10,.05,.7,mat('暖2',(1.,.72,.42),em=12.)) for a in(.0,3.2,6.4,9.6,12.8,16.)]; g.box(8,.33,1.2,2.6,.05,1.7,mat('絵',(.05,.12,.16),.5)); g.box(7.6,.29,1.5,.9,.03,.9,mat('絵2',(.45,.22,.06),.5))
    if k==6 and not B:
        g.box(8,.1,0,3.6,.6,1.08,WD); g.box(8,.0,1.08,3.8,.8,.05,mat('石天',(.5,.48,.44),.12)); lf=mat('葉',(.03,.10,.03),.5)
        for a in(1.2,4.,12.,15.):
            g.lathe(a,.1,0,[(.16,0),(.22,.42),(.20,.44)],DK,20)
            for _ in range(46): t=r.uniform(0,6.28); z=r.uniform(.5,1.6); q=r.uniform(.05,.42)*(1.3-abs(z-1.)); g.box(a+q*math.cos(t),.1+q*math.sin(t)*.5,z,.13,.02,.22,lf)
        for a in(5.2,9.9): g.box(a+.4,.1,.0,1.1,.6,.42,mat('椅',(.09,.055,.035),.5)); g.box(a+.4,.35,.42,1.1,.14,.4,mat('椅',(.09,.055,.035),.5))
    g.obj('g',.004 if k not in(3,) else 0); s.v and s.obj('s')
def render(k,lay):
    bpy.ops.wm.read_factory_settings(use_empty=True); MT.clear(); global r; r=random.Random(100+k*7+(lay=='f')); scene(k,lay); c=bpy.context.scene
    warm=k in(1,5,6); L=[(-1,1.)]; 
    for y,p,z in((-1.6,520,3.6),(-.5,130,3.3)):
        l=D.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=24; l.size_y=.7; l.energy=p*(.55 if k in(1,4) else 1.); l.color=(1.,.80,.58) if warm else (.92,.97,1.); o=D.objects.new('l',l); o.location=(8,y,z); c.collection.objects.link(o); o.rotation_euler=(math.radians(28 if y<-1 else 10),0,0)
    w=D.worlds.new('w'); c.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.10,.11,1)
    cm=D.cameras.new('c'); cm.type='ORTHO'; cm.ortho_scale=16; o=D.objects.new('c',cm); c.collection.objects.link(o); c.camera=o; h=4.1 if lay=='b' else 2.05; o.location=(8,-6,h/2); o.rotation_euler=(math.pi/2,0,0)
    c.render.engine='CYCLES'; c.cycles.samples=40; c.cycles.use_denoising=True; c.cycles.max_bounces=4; c.render.threads_mode='FIXED'; c.render.threads=2; c.render.resolution_x=2048; c.render.resolution_y=512 if lay=='b' else 256; c.render.pixel_aspect_x=1; c.render.pixel_aspect_y=1
    if lay=='b': cm.ortho_scale=16.4; o.location.x=8.2-.2
    else: cm.ortho_scale=16.4
    c.render.film_transparent=lay=='f'; c.view_settings.view_transform='AgX'; c.view_settings.exposure=.35; c.render.image_settings.color_mode='RGBA'; c.render.filepath=OUT+f'sh_{k}_{lay}.png'; bpy.ops.render.render(write_still=True)
def pack():
    n=7; a=Image.new('RGB',(2048,512*n)); f=Image.new('RGB',(2048,256*n)); m=Image.new('L',(2048,256*n))
    for k in range(n):
        a.paste(Image.open(OUT+f'sh_{k}_b.png').convert('RGB'),(0,512*k)); q=Image.open(OUT+f'sh_{k}_f.png').convert('RGBA'); x=np.asarray(q,'f4'); al=x[...,3:]/255; f.paste(Image.fromarray((x[...,:3]*al).astype('u1')),(0,256*k)); m.paste(q.split()[3],(0,256*k))
    a.save(DAT+'shops.jpg',quality=84); f.save(DAT+'shopf.jpg',quality=84); m.resize((1024,128*n)).save(DAT+'shopa.jpg',quality=82); print([os.path.getsize(DAT+q)//1000 for q in('shops.jpg','shopf.jpg','shopa.jpg')])
if __name__=='__main__':
    A=sys.argv[1:]
    if A==['labels']: labels()
    elif A==['pack']: pack()
    else: [render(int(q[0]),q[1]) for q in A]
