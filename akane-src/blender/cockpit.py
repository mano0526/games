# 操縦席（目の位置が原点。x=後ろ、z=上）。計器の画面は ゲームで 描くので 別の部品
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from lib import *
import json
reset();P=[];r=np.random.default_rng(3)
def B(c,s,pid,bev=.004,rot=None):o=box('b',c,s,pid,bev,rot,2);P.append(o);return o
def knob(c,ra,h,pid,ax='x'):
    o=revolve('k',[(0,.0005),(0,ra),(-h*.8,ra*.95),(-h,ra*.8),(-h,.0005)] if ax=='x' else [(0,ra),(h*.8,ra*.95),(h,ra*.8),(h,.0005)],pid,18,(0,0,0),ax);o.data.transform(Matrix.Translation(c));P.append(o);return o
T=Matrix.Rotation(math.radians(-14),4,'Y') # 計器板の 傾き
def on(p):return Matrix.Translation((-.60,0,-.36))@T@Matrix.Translation(p)
def pl(o,p):o.data.transform(on(p));return o
# 計器板：面は +x（操縦者の方）
pn=box('pn',(0,0,0),(.05,.80,.34),1,.012);pl(pn,(0,0,0));P.append(pn)
M=[(-.205,-.005,.17),(.205,-.005,.17),(0,-.045,.15)];mf=[]
for y,z,w in M:
    fr=box('fr',(0,0,0),(.024,w+.046,w+.046),2,.006);pl(fr,(.032,y,z));P.append(fr)
    ho=box('h',(0,0,0),(.03,w,w),2);pl(ho,(.050,y,z));cut(fr,ho,'DIFFERENCE')
    q=w/2;v=[(0,-q,-q),(0,q,-q),(0,q,q),(0,-q,q)];m=mk('mfd%d'%len(mf),v,[(0,1,2,3)],20);m.data.transform(on((.0405,y,z)));mf.append(m)
    for k in range(5):
        for s in(1,-1):
            a=(k-2)*w*.19
            for p,sz in(((.047,y+a,z+s*(q+.0125)),(.008,.013,.011)),((.047,y+s*(q+.0125),z+a),(.008,.011,.013))):o=box('bt',(0,0,0),sz,4,.002);pl(o,p);P.append(o)
    for s in(1,-1):
        for t in(1,-1):o=revolve('sc',[(0,.004),(.003,.0035),(.003,.0005)],3,10,(0,0,0),'x');pl(o,(.0445,y+s*(q+.017),z+t*(q+.017)));P.append(o)
# 上の 入力板
u=box('uf',(0,0,0),(.05,.17,.085),2,.008);pl(u,(.040,0,.105));P.append(u)
for i in range(3):
    for j in range(5):o=box('uk',(0,0,0),(.008,.021,.017),4,.002);pl(o,(.069,(j-2)*.029,.080+i*.022));P.append(o)
for i in range(16):
    y=r.uniform(-.36,.36);z=-.15+r.uniform(-.01,.01);o=revolve('kn',[(0,.0005),(0,.010),(.014,.008),(.014,.0005)],5,14,(0,0,0),'x');pl(o,(.028,y,z));P.append(o)
# ひさし（革）
xs=np.linspace(0,1,9);R=[];X=[]
for u_ in np.linspace(-1,1,33):
    y=u_*.415;d=.055*abs(u_)**3;prof=[(-.545+d*.3,-.195-d),(-.555+d*.3,-.180-d),(-.60,-.168-d),(-.78,-.150-d*1.2),(-1.02,-.165-d*1.4),(-1.02,-.21-d),(-.60,-.205-d)]
    X.append([a for a,b in prof]);R.append([(y,b) for a,b in prof])
P.append(loft('gs',X,R,6,(1,1),True))
# HUD の台と ガラス
B((-.665,0,-.160),(.16,.17,.05),2,.012)
for s in(1,-1):P.append(tube('hs',[(-.60,s*.088,-.15),(-.655,s*.094,-.02),(-.70,s*.094,.062)],.0045,3,8))
P.append(tube('ht',[(-.70,-.094,.062),(-.706,0,.070),(-.70,.094,.062)],.0035,3,8))
v=[(-.602,-.088,-.135),(-.602,.088,-.135),(-.70,.092,.062),(-.70,-.092,.062)];hg=mk('hglass',v,[(0,1,2,3)],21)
knob((-.60,0,-.150),.028,.008,7,'z')
# 横の台
for s in(1,-1):
    B((-.12,s*.36,-.44),(1.0,.19,.20),1,.02);B((-.15,s*.36,-.335),(.86,.165,.012),2,.004)
    for i in range(7):
        x=-.52+i*.115;B((x,s*.36,-.327),(.105,.155,.010),8,.003)
        for k in range(r.integers(3,7)):
            a,b=x+r.uniform(-.035,.035),s*.36+r.uniform(-.058,.058)
            if r.random()<.5:knob((a,b,-.322),.0085,.016,5,'z')
            else:P.append(tube('tg',[(a,b,-.322),(a+r.choice([-.006,.006]),b,-.300)],[.0022,.0036],3,7))
    P.append(tube('sill',[(-1.02,s*.36,-.17),(-.70,s*.435,-.150),(-.2,s*.47,-.135),(.4,s*.47,-.12)],.022,9,10));B((-.2,s*.475,-.30),(1.4,.03,.34),1,.01)
    P.append(tube('hdl',[(-.52,s*.425,-.115),(-.50,s*.40,-.06),(-.40,s*.40,-.05),(-.38,s*.43,-.115)],.010,7,8))
# スロットルと操縦かん
B((-.30,.36,-.27),(.10,.05,.12),5,.018);B((-.30,.33,-.215),(.085,.10,.05),5,.02);B((-.32,-.36,-.27),(.055,.05,.13),5,.02);B((-.325,-.36,-.20),(.05,.055,.045),5,.018);knob((-.33,-.375,-.177),.009,.01,7,'z')
# 風防の 枠（前の 弓なりの柱）
A=np.linspace(0,np.pi,41);P.append(tube('bow',[(-.80+.16*math.sin(a)**2*0+.10*math.cos(a)**2*-1,.455*math.cos(a),-.16+.60*math.sin(a)**.86) for a in A],.0165,9,10))
P.append(tube('bow2',[(-.78+.10*math.cos(a)**2*-1,.440*math.cos(a),-.16+.585*math.sin(a)**.86) for a in A],.008,6,8))
for s in(1,-1):
    o=box('mr',(0,0,0),(.018,.105,.055),2,.012);o.data.transform(Matrix.Translation((-.755,s*.235,.33))@Matrix.Rotation(s*.35,4,'Z')@Matrix.Rotation(.25,4,'Y'));P.append(o)
    o=box('mi',(0,0,0),(.002,.095,.046),10,.004);o.data.transform(Matrix.Translation((-.7455,s*.232,.328))@Matrix.Rotation(s*.35,4,'Z')@Matrix.Rotation(.25,4,'Y'));P.append(o)
o=join(P,'body');shade(o,32);print('tris',tris(o))
if os.environ.get('VIEW'):bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/cockpit.blend');sys.exit()
unwrap([o],60,.0012);bake([o],'cockpit',2048,32)
# 計器の絵を はる座標
for m in mf+[hg]:
    uv=m.data.uv_layers.new(name='UVMap')
    P4=np.array([v.co for v in m.data.vertices]);ys=P4[:,1];zs=P4[:,2];y0,y1,z0,z1=ys.min(),ys.max(),zs.min(),zs.max()
    for l in m.data.loops:q=P4[l.vertex_index];uv.data[l.index].uv=((q[1]-y0)/(y1-y0),(q[2]-z0)/(z1-z0))
for m in mf+[hg]:m.data.materials.clear()
export('cockpit')
from paint import *
D=load('cockpit');Q,Nn,I,AO,A=D['pos'],D['nrm'],D['pid'],D['ao'],D['a'];pid=np.rint(I[...,0]).astype(int);pid[~A]=-1
n1=noise3(Q,6,1);n2=noise3(Q,40,2);n3=noise3(Q,220,3,3);dx=np.linalg.norm(np.diff(Q,axis=1,prepend=Q[:,:1]),axis=-1);tx=np.median(dx[A&(dx<.01)&(dx>1e-6)]);print(tx)
C=np.zeros(Q.shape,np.float32);Ro=np.full(pid.shape,.6,np.float32);Mt=np.zeros_like(Ro);h=np.zeros_like(Ro)
for k,c,q,m in((1,(.060,.066,.072),.62,0),(2,(.026,.028,.030),.55,0),(3,(.33,.33,.32),.35,.9),(4,(.040,.041,.043),.62,0),(5,(.018,.018,.019),.45,0),(6,(.016,.016,.017),.80,0),(7,(.34,.045,.025),.45,0),(8,(.034,.036,.038),.6,0),(9,(.085,.095,.105),.5,0),(10,(.75,.77,.80),.05,1)):
    z=pid==k;C[z]=(np.array(c)*(1+.35*(n1[...,None]-.5)+.3*(n2[...,None]-.5)))[z];Ro[z]=(q+(n2-.5)*.2+(n3-.5)*.12)[z];Mt[z]=m
le=pid==6;h+=le*(noise3(Q,380,5,2)-.5)*.0011;h+=((pid==5)|(pid==1)|(pid==2))*(n3-.5)*.00018
w=np.isin(pid,(1,2,8,9))*(n3>.66)*(n1>.48);C=C*(1-w[...,None]*.6)+np.array((.30,.30,.29))*w[...,None]*.6;Ro=Ro*(1-w*.4)
C*=1+.5*np.clip(n1-.55,0,1)[...,None];du=ss(.5,.8,n1)*(Nn[...,2]>.6)*.10;C=C*(1-du[...,None])+np.array((.30,.28,.25))*du[...,None]
AO=np.clip(AO,0,1)**1.1;save('cockpit',C*(.4+.6*AO[...,None]),Ro,Mt,AO,height2n(cv2.GaussianBlur(h.astype(np.float32),(0,0),.6),A,1/tx),A,88)
open(f'{OUT}/cockpit.done','w')
