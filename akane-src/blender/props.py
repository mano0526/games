# 地上の目標と船。1枚の絵を みんなで使う（それぞれ 原点＝地面の中心）
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from lib import *
import json
reset();O={}
def cyl(c,r,h,pid,n=28,axis='z',r2=None):
    o=revolve('c',[(0,.001),(0,r),(h,r2 or r),(h,.001)],pid,n,(0,0,0),axis);o.data.transform(Matrix.Translation(c));shade(o,30);return o
def truck(P,L=9,w=2.6,pid=1):
    P+=[box('ch',(0,0,1.05),(L,w*.8,.35),3,.04),box('cab',(-L/2+1.1,0,2.05),(2.0,w,1.7),pid,.16),box('ws',(-L/2+.12,0,2.35),(.06,w*.86,.7),4,.03)]
    for i in range(4):
        for s in(1,-1):
            x=-L/2+1.2+i*(L-2.2)/3;o=revolve('wh',[(-.22,.30),(-.24,.50),(-.16,.62),(.16,.62),(.24,.50),(.22,.30),(.10,.26),(.10,.01)],5,24,(0,0,0),'y' if 0 else 'x');o.data.transform(Matrix.Translation((x,s*w*.44,.62))@Matrix.Rotation(math.pi/2*s,4,'Z'));P.append(o)
# 対空ミサイル車
P=[];truck(P);P+=[box('b',(1.6,0,1.55),(5.4,2.3,.7),1,.08),cyl((2.4,0,1.9),1.0,.35,3)]
t=[]
for y in(-.78,0,.78):
    for z in(0,.78):t.append(tube('tb',[(-2.6,y,z),(2.7,y,z)],.34,2,18));t.append(revolve('cp',[(-2.72,.02),(-2.70,.30),(-2.55,.37),(-2.4,.37),(-2.4,.34)],6,18,(0,y,z)))
t+=[box('fr',(0,0,.39),(.18,2.5,1.75),3,.03),box('fr',(1.7,0,.39),(.18,2.5,1.75),3,.03),box('fr',(-1.7,0,.39),(.18,2.5,1.75),3,.03)]
a=join(t,'t');a.data.transform(Matrix.Translation((1.9,0,3.0))@Matrix.Rotation(math.radians(32),4,'Y'));P.append(a);O['sam']=join(P,'sam')
# レーダー
P=[];truck(P,10);P+=[box('sh',(1.2,0,2.1),(5.2,2.5,1.8),1,.08),cyl((3.0,0,3.0),.32,3.2,3),cyl((3.0,0,6.0),.7,.5,3)]
V=[];n=26;m=14
for i in range(n):
    for j in range(m):y=(i/(n-1)-.5)*9.4;z=(j/(m-1)-.5)*3.6;V.append((-.035*y*y-.05*z*z,y,z))
d=mk('dish',V,[(i*m+j,i*m+j+1,(i+1)*m+j+1,(i+1)*m+j) for i in range(n-1) for j in range(m-1)],2);mod(d,'SOLIDIFY',thickness=.10);tag(d,2);d.data.transform(Matrix.Translation((2.6,0,8.0)));P.append(d)
for k in range(9):P.append(box('rb',(2.95-.035*((k-4)*1.1)**2,(k-4)*1.1,8.0),(.22,.07,3.5),3))
P+=[tube('arm',[(2.9,0,7.0),(.2,0,6.5),(-1.6,0,7.4)],.10,3),box('hn',(-1.6,0,7.5),(.5,1.2,.6),3,.05)];O['radar']=join(P,'radar')
# 燃料の円いタンク
P=[cyl((0,0,0),9.2,9.5,2,56),revolve('rf',[(9.5,9.3),(9.9,9.0),(10.9,.01)],2,56,(0,0,0),'z')];
for k in range(4):P.append(revolve('hp',[(1.8+k*2.2,9.2),(1.8+k*2.2,9.34),(2.0+k*2.2,9.34),(2.0+k*2.2,9.2)],3,56,(0,0,0),'z'))
sp=[(9.75*math.cos(a),9.75*math.sin(a),.3+9.2*a/2.4) for a in np.linspace(0,2.4,40)];P.append(tube('st',sp,.10,3,6));P+=[tube('st2',[(x*1.06,y*1.06,z+1) for x,y,z in sp],.05,3,6)]
for q in sp[::2]:P.append(box('sp',(q[0]*1.0,q[1]*1.0,q[2]),(1.0,1.0,.06),3))
P+=[tube('pp',[(9,-3,.9),(13,-3,.9),(13,-3,.1)],.28,3,12),box('dk',(0,0,.15),(23,23,.35),7,.05)]
for s in(1,-1):P+=[box('w',(s*11.5,0,.8),(.4,23.4,1.6),7,.05),box('w',(0,s*11.5,.8),(23.4,.4,1.6),7,.05)]
O['fuel']=join(P,'fuel')
# 格納庫
P=[];A=np.linspace(0,np.pi,40);V=[];F=[];L=34
for i,x in enumerate(np.linspace(-L/2,L/2,35)):
    for j,a in enumerate(A):V.append((x,15*math.cos(a)*1.0,11*math.sin(a)**.8*(1+.0)))
F=[(i*40+j,i*40+j+1,(i+1)*40+j+1,(i+1)*40+j) for i in range(34) for j in range(39)];o=mk('sh',V,F,2);mod(o,'SOLIDIFY',thickness=.5);tag(o,2);P.append(o)
for x in(-L/2,L/2):P.append(tube('ar',[(x,15.3*math.cos(a),11.3*math.sin(a)**.8) for a in A],.45,7,8))
for i in range(4):P.append(box('dr',(-L/2-.1+(.3 if i%2 else 0),(i-1.5)*4.7,4.0),(.22,4.7,8.0),1,.04))
e=mk('ec',[(-L/2+.5,14.8*math.cos(a),10.8*math.sin(a)**.8) for a in A],[tuple(range(40))],2);P.append(e)
P+=[box('dt',(-L/2-.1,0,8.6),(.7,20,1.0),1,.04),box('bk',(L/2-.3,0,5),(.3,25,9.5),7),box('fl',(0,0,.1),(L+14,36,.3),7,.05),box('of',(4,-18.4,2.4),(16,6,4.8),7,.1),box('ofr',(4,-18.4,4.95),(16.6,6.6,.3),3,.05)]
for k in range(6):P.append(box('wn',(-2.5+k*2.6,-21.45,2.7),(1.4,.08,1.2),4,.02))
for k in range(5):P.append(cyl((-10+k*5,0,11.0),.7,1.1,3,16))
O['hangar']=join(P,'hangar')
# 対空砲
P=[cyl((0,0,0),2.1,.5,7),cyl((0,0,.5),1.3,.6,3),box('md',(0,0,1.7),(2.2,1.7,1.3),1,.14)]
for s in(1,-1):
    for z in(1.7,2.15):P.append(tube('g',[(-.8,s*1.05,z),(-4.6,s*1.05,z+1.9)],[.10,.06],3,10))
    P+=[box('mg',(.0,s*1.05,1.85),(1.3,.5,.9),3,.05)]
P+=[cyl((.6,0,2.3),.5,.35,2,20)]
for k in range(26):a=2*np.pi*k/26;P.append(box('sb',(3.4*math.cos(a),3.4*math.sin(a),.35+.0),(.5,.85,.75),8,.16,Matrix.Rotation(a,4,'Z')))
O['aagun']=join(P,'aagun')
# 司令塔
P=[box('b',(0,0,6),(13,17,12),7,.15),box('b2',(-1,0,14),(9,12,4),7,.12)]
for z in(3,6.5,10):
    for k in range(6):
        for s in(1,-1):P.append(box('w',(s*6.5,(k-2.5)*2.6,z),(.12,1.7,1.4),4,.02))
P+=[revolve('tw',[(16,2.4),(23,2.4),(24.5,4.2),(27.5,4.8),(28,5.0),(28.3,5.0),(28.6,.01)],7,8,(0,0,0),'z'),revolve('gl',[(24.8,4.33),(27.2,4.86)],4,8,(0,0,0),'z'),tube('m',[(0,0,28),(0,0,37)],[.18,.05],3,8),tube('m2',[(2,1,28),(2,1,33)],[.1,.04],3,8),box('pad',(0,0,.1),(26,30,.25),7)]
O['hq']=join(P,'hq')
# 荷台トラック
P=[];truck(P,8.4);P.append(box('cv',(1.5,0,2.35),(5.1,2.5,2.0),8,.35,None,4));O['truck']=join(P,'truck')
# 船（護衛艦）と 貨物船
def hull(L,B,D,pid):
    xs=np.linspace(0,1,34);R=[];X=[]
    for u in xs:
        b=B/2*min(1,(u/.32)**.7+.02)*(1-.18*max(0,(u-.8)/.2));q=[];fl=1-.55*(1-min(1,u/.35))
        for a in np.linspace(0,1,14):
            z=D*1.35-(D*1.35+D*.45)*a+(1-min(1,u/.3))**2*D*.45*(1-a);y=b*(1-(max(0,a-.35)/.65)**2.6)**.5*(1 if a<.2 else 1)*(1-(1-fl)*a**.8);q.append((max(y,.02),z))
        R.append(q+[(-y,z) for y,z in q[::-1]]);X.append([-L/2+L*u-(1-min(1,u/.2))*z*.5 for y,z in R[-1]])
    return loft('hl',X,R,pid,(1,1),True)
P=[hull(132,16,8,10),box('d1',(8,0,14),(56,13,6),9,.5),box('d2',(-4,0,19),(22,12,5),9,.6),box('br',(-12.4,0,20),(.3,11,1.6),4),box('hg',(42,0,13.5),(20,13,5.5),9,.3)]
P+=[loft('mst',[-6,6],[ring(3,3,3,4,4,16,0),ring(3,3,3,4,4,16,0)],9)];P.pop()
P+=[revolve('ms',[(21,3.2),(30,1.3),(36,.7),(42,.15)],9,8,(-2,0,0),'z'),box('ra',(-5,0,27),(.5,5,4),3,.05),box('fn',(18,0,20),(9,6,6),9,.7),revolve('gt',[(10,2.4),(12.6,2.0),(13.4,.01)],9,24,(-42,0,1.5),'z'),tube('gb',[(-43,0,13.8),(-50,0,15.4)],.18,3,10),box('vl',(-31,0,12.3),(9,7,1.0),3,.1)]
for k in range(5):P.append(tube('rl',[(x,s*(6.4),13.2) for x in(-20,60)],.05,3,5)) if k<0 else None
P=[p for p in P if p];O['frigate']=join(P,'frigate')
P=[hull(178,27,12,11),box('br',(66,0,30),(14,25,26),9,.4),box('bw',(58.8,0,40),(.3,27,2),4),box('wg',(62,0,42.6),(7,33,1),9,.1),cyl((74,0,42),2.6,9,11,20)]
r=np.random.default_rng(6)
for i in range(9):
    for j in range(9):
        for k in range(int(r.integers(2,6))):
            if r.random()<.96:P.append(box('ct',(-62+i*13.0,(j-4)*2.75,17.6+k*2.75),(12.2,2.44,2.6),20+int(r.integers(0,6)),.0))
O['cargo']=join(P,'cargo')
for k,o in O.items():shade(o,35)
print('TRIS',{k:tris(o) for k,o in O.items()})
al=list(O.values())
if not os.environ.get('VIEW'):
    # かげが まざらないよう はなして置いてから 焼く
    for i,o in enumerate(al):o.location=(0,i*300,0)
    bpy.context.view_layer.update();unwrap(al,60,.0008);bake(al,'props',4096,32)
    for o in al:o.location=(0,0,0)
    export('props')
else:
    for i,o in enumerate(al):o.location=((i%3)*60,(i//3)*60,0) if i<7 else (60,240+(i-7)*70,0)
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/props.blend')
