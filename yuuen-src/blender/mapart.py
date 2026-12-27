# 園内図：地形の 形から 手がき風の 絵地図を 作る。 python mapart.py 作業場所 出力.webp 字の場所
import sys,json,numpy as np,cv2
from terr import *
from PIL import Image,ImageDraw,ImageFont
S_,O,FD=sys.argv[1:4];J=json.load(open(S_+'/w.json'));B=open(S_+'/w.bin','rb').read()
X0,Z0,X1,Z1=-128.,-92.,118.,106.;K=14;W,H=int((X1-X0)*K),int((Z1-Z0)*K);R=np.random.default_rng(5)
c=lambda h:tuple(int(h[i:i+2],16) for i in (5,3,1));INK=c('#3b3a4a')
def pt(x,z): return (int(round((x-X0)*K*16)),int(round((z-Z0)*K*16)))
def nzr(sc,amp): 
    n=R.standard_normal((H//sc+3,W//sc+3)).astype('f4');n=cv2.GaussianBlur(n,(0,0),1.2);return cv2.resize(n/n.std(),((W//sc+3)*sc,(H//sc+3)*sc),interpolation=cv2.INTER_CUBIC)[:H,:W]*amp
im=np.zeros((H,W,3),'f4')
def mask(g):
    m=np.zeros((H,W),'u1')
    for p in (g.geoms if hasattr(g,'geoms') else [g]):
        if p.is_empty: continue
        cv2.fillPoly(m,[np.array([pt(x,z) for x,z in p.exterior.coords])],255,cv2.LINE_AA,4)
        for h in p.interiors: cv2.fillPoly(m,[np.array([pt(x,z) for x,z in h.coords])],0,cv2.LINE_AA,4)
    dx,dy=nzr(60,2.2),nzr(60,2.2);yy,xx=np.mgrid[0:H,0:W].astype('f4');return cv2.remap(m,xx+dx,yy+dy,1).astype('f4')/255
def fill(m,col,edge=None,wash=.05):
    global im
    col=np.array(c(col),'f4');n=1+nzr(90,wash)[...,None]+nzr(14,wash*.35)[...,None];im=im*(1-m[...,None])+np.clip(col*n,0,255)*m[...,None]
    e=np.clip(m-cv2.GaussianBlur(m,(0,0),9),0,1);im*=(1-.45*e[...,None]) # ふちの たまり
    if edge: g=cv2.morphologyEx(m,cv2.MORPH_GRADIENT,np.ones((5,5)));g=cv2.GaussianBlur(g,(0,0),1.0)*edge;im=im*(1-g[...,None])+np.array(INK)*g[...,None]
im[:]=np.array(c('#7fc0c4'),'f4');im*=(1+nzr(160,.035))[...,None]
sea=box(X0-9,Z0-9,-60,Z1+9);land=UU([box(-104.2,-107,140,130)]);big=box(-104.2,-107,140,130)
xs=np.arange(Z0-2,-34,1.);north=Polygon([(140,Z0-9)]+[(float(shore(z)),z) for z in np.r_[Z0-9,xs]]+[(-94,-34),(140,-34)])
L=UU([box(-101,-36,140,130),north]);fill(mask(L.buffer(3.2)),'#a9d8d2');fill(mask(north.buffer(1.4)),'#ecdcae');LM=mask(L.buffer(-1.0));gz=box(-93,-107,140,130);fill(mask(gz.buffer(-1).buffer(1)),'#a7c48a',.5,.07)
Q=np.round(im).astype('u1').copy() if 0 else None
# 波
def wave():
    global im
    a=im.astype('u1').copy()
    for i in range(46):
        x=R.uniform(X0+3,-109);z=R.uniform(Z0+3,Z1-3);n=R.uniform(1.4,3.2);p=np.array([pt(x+t,z+.35*np.sin(t/n*6.28)) for t in np.linspace(0,n*1.6,24)]);cv2.polylines(a,[p],False,c('#e8f4ee'),5,cv2.LINE_AA,4)
    im=a.astype('f4')
wave();fill(mask(DECK),'#c99a68',.7,.05)
a=im.astype('u1').copy()
for z in np.arange(-35,99,1.6): cv2.line(a,pt(-104.2,z),pt(-94,z),c('#a87a4c'),2,cv2.LINE_AA,4)
im=a.astype('f4');fill(mask(PAVE),'#f3e6c8',.75,.03);fill(mask(PLZ),'#f8efd8',.5,.02);fill(mask(PLZ.buffer(-16)),'#8fd0d4',.8)
tk=mask(LineString(np.vstack([TRK,TRK[:1]])).buffer(TW+.4));fill(tk,'#6c6a78',.9,.04);a=im.astype('u1').copy();q=np.array([pt(*p) for p in TRK]);
for i in range(0,len(q)-3,6): cv2.polylines(a,[q[i:i+3]],False,(245,250,250),5,cv2.LINE_AA,4)
def poly(P,col,e=1,w=5): 
    P=np.array([pt(*p) for p in P]);
    if col: cv2.fillPoly(a,[P],c(col),cv2.LINE_AA,4)
    if e: cv2.polylines(a,[P],True,INK,w,cv2.LINE_AA,4)
def ln(P,col=None,w=5): cv2.polylines(a,[np.array([pt(*p) for p in P])],False,c(col) if col else INK,w,cv2.LINE_AA,4)
def ci(x,z,r,col,e=1,w=5):
    cv2.circle(a,pt(x,z),int(r*K*16),c(col),-1,cv2.LINE_AA,4)
    if e: cv2.circle(a,pt(x,z),int(r*K*16),INK,w,cv2.LINE_AA,4)
rc=lambda x,z,w,h:[(x-w/2,z-h),(x+w/2,z-h),(x+w/2,z),(x-w/2,z)]
# 木（奥から 手前へ、絵を いっしょに ならべる）
D=[];pal={'treeA':['#7ba864','#6b9a5c'],'treeB':['#5f9058','#6fa062'],'treeC':['#8fb86a','#9cc278'],'treeD':['#e89ab4','#f0b0c4']}
def tree(x,z,n,s):
    r={'treeA':2.1,'treeB':2.5,'treeC':1.8,'treeD':1.9}[n]*s*.82;col=pal[n][int(abs(x*7+z))%2]
    def f():
        cv2.ellipse(a,(pt(x+.5,z)),(int(r*K*16*.9),int(r*K*16*.32)),0,0,360,tuple(int(v*.72) for v in c('#a7c48a')),-1,cv2.LINE_AA,4);poly(rc(x,z,.5,r),'#8a6448',1,4)
        for q in ((-.55,-.95,.62),(.55,-.95,.62),(0,-1.5,.72),(0,-.9,.6)): cv2.circle(a,pt(x+q[0]*r,z+q[1]*r),int(q[2]*r*K*16+34),INK,-1,cv2.LINE_AA,4)
        for q in ((-.55,-.95,.62),(.55,-.95,.62),(0,-1.5,.72),(0,-.9,.6)): cv2.circle(a,pt(x+q[0]*r,z+q[1]*r),int(q[2]*r*K*16),c(col),-1,cv2.LINE_AA,4)
        hi=tuple(min(255,int(v*1.16)) for v in c(col));cv2.circle(a,pt(x-.25*r,z-1.62*r),int(.34*r*K*16),hi,-1,cv2.LINE_AA,4);cv2.circle(a,pt(x-.7*r,z-1.1*r),int(.22*r*K*16),hi,-1,cv2.LINE_AA,4)
    return f
for n,e in J['inst'].items():
    if n in pal:
        m=np.frombuffer(B,'<f4',e[1],e[0]).reshape(-1,15)
        for k in m: 
            if X0<k[3]<X1 and Z0<k[11]<Z1: D.append((k[11],tree(k[3],k[11],n,1.)))
def wheel():
    x,z,r=-72,8,17;y=z-r-5
    for s in (-1,1): ln([(x+s*8,z),(x,y)],None,26);ln([(x+s*8,z),(x,y)],'#f4efe4',16)
    for i in range(16): t=i*np.pi/8;ln([(x,y),(x+np.cos(t)*r,y+np.sin(t)*r)],'#f4efe4',9)
    for q,w,col in((r,20,None),(r,11,'#f4efe4'),(r*.86,8,'#e0a02c')): cv2.circle(a,pt(x,y),int(q*K*16),c(col) if col else INK,w,cv2.LINE_AA,4)
    C=['#d9573f','#e0a02c','#2f8f8a','#5d7fb8']
    for i in range(16): t=i*np.pi/8;gx,gz=x+np.cos(t)*r,y+np.sin(t)*r;poly([(gx-1.1,gz+.3),(gx+1.1,gz+.3),(gx+1.0,gz+2.4),(gx-1.0,gz+2.4)],C[i%4],1,4);poly([(gx-1.3,gz+.5),(gx,gz-.5),(gx+1.3,gz+.5)],'#f8efd8',1,4)
    ci(x,y,1.8,'#d9573f')
def tent(x,z,w,h,cols,top='#e0a02c'):
    n=8
    for i in range(n): u,v=-w/2+w*i/n,-w/2+w*(i+1)/n;poly([(x+u,z-h*.5),(x+v,z-h*.5),(x,z-h)],cols[i%2],1,3)
    for i in range(n): u,v=-w/2+w*i/n,-w/2+w*(i+1)/n;P=[(x+u,z-h*.5)]+[(x+u+(v-u)*t,z-h*.5+.9*np.sin(t*np.pi)**.6) for t in np.linspace(0,1,8)];poly(P,cols[i%2],1,3)
    for i in range(5): xx=x-w*.4+w*.8*i/4;ln([(xx,z-h*.43),(xx,z)],'#c99a3a',9)
    ci(x,z-h-.3,.5,top)
def carou(): poly(rc(0,57,19,2),'#d9573f');tent(0,56,20,13,['#d9573f','#f8efd8']);[ (lambda xx:(poly([(xx-1.1,53.4),(xx+.9,53.2),(xx+1.4,52.0),(xx+2.0,52.4),(xx+1.5,53.6),(xx+1.0,54.6),(xx+1.1,55.8),(xx+.6,55.8),(xx+.3,54.8),(xx-.6,54.8),(xx-.8,55.8),(xx-1.3,55.8)],'#ffffff',1,4)))(xx) for xx in(-6,-1,4.4)]
def house():
    x,z=-50,67;poly(rc(x,z,16,8),'#7c7f98');poly([(x-9,z-8),(x-6,z-13),(x+6,z-13),(x+9,z-8)],'#565570')
    for s in(-1,1): poly([(x+s*4.6-3,z-7.6),(x+s*4.6,z-12.4),(x+s*4.6+3,z-7.6)],'#8d90aa');poly(rc(x+s*4.6,z-8,1.2,1.8),'#f0c860',1,3)
    poly(rc(x,z-10,3.4,6),'#8d90aa');poly([(x-2.4,z-16),(x,z-22),(x+2.4,z-16)],'#565570');poly(rc(x,z-12.4,1.1,2),'#9fe8c8',1,3)
    for i in(-6,-2.6,2.6,6): poly(rc(x+i,z-3.4,1.3,2.1),'#f0c860' if i in(-6,2.6) else '#3d3c52',1,3)
    poly(rc(x,z,2.4,3.6),'#5a2030')
def shop(x,z,col,s):
    def f():
        if s<0: poly(rc(x,z,8.4,6.6),'#f4e2c4');poly([(x-4.6,z-6.4),(x-3.7,z-9),(x+3.7,z-9),(x+4.6,z-6.4)],col)
        else: poly(rc(x,z+4,8.4,5.2),'#f4e2c4');poly([(x-4.6,z-1.2),(x-3.7,z-4.4),(x+3.7,z-4.4),(x+4.6,z-1.2)],col);
        zz=z if s<0 else z+4
        for i in range(8): u=x-3.6+i*.9;poly([(u,zz-3.4),(u+.9,zz-3.4),(u+.9,zz-2.4),(u,zz-2.4)],[col,'#ffffff'][i%2],1,2)
        poly(rc(x,zz,2,2.3),'#6a4a38',1,3);[poly(rc(x+q,zz-4.3,1.2,1.3),'#f7d98a',1,3) for q in(-2.4,0,2.4)]
    return f
C=['#d9573f','#5d9fc8','#e0a02c','#2f8f8a','#c87a9a','#8a7ab8']
for i in range(6): D.append((-9.2,shop(24+i*11.4,-9.2,C[i%6],-1)));D.append((13,shop(24+i*11.4,9.2,C[(i+3)%6],1)))
def booth(x,z,col): return lambda:(poly(rc(x,z,6,3.6),'#c99a68'),[poly([(x-3.4+i*.85,z-3.4),(x-3.4+(i+1)*.85,z-3.4),(x-3.0+(i+1)*.75,z-5),(x-3.0+i*.75,z-5)],[col,'#ffffff'][i%2],1,3) for i in range(8)])
for x,z,k in((-33.5,-11.4,'#d9573f'),(-44.5,-11.4,'#2f8f8a'),(-44.6,15,'#e0a02c'),(-34,15,'#c87a9a')): D.append((z,booth(x,z,k)))
def bell(): poly(rc(-51.5,14.6,1.6,11),'#f8efd8');ci(-51.5,3.2,1.2,'#e0a02c')
D.append((14.6,bell))
def gate():
    x,z=100,9
    P=[(x-np.cos(t)*7,z-8-np.sin(t)*6) for t in np.linspace(0,np.pi,24)];ln(P,None,46);ln(P,'#e0a02c',34)
    for k in np.linspace(.15,np.pi-.15,9): ci(x-np.cos(k)*7,z-8-np.sin(k)*6,.36,'#fff3c4',0)
    for q in (-7,7): poly(rc(x+q,z,3.6,9.4),'#f4e2c4');poly([(x+q-2.3,z-9.2),(x+q,z-14),(x+q+2.3,z-9.2)],'#d9573f');poly(rc(x+q,z-5.6,1.2,1.8),'#f7d98a',1,3)
D.append((10,gate))
def fount():
    for i in(-1,-.5,.5,1): ln([(i*0,0-1)]+[(i*5*t,-1-(9-abs(i)*2)*np.sin(t*np.pi*.72)*(1)) for t in np.linspace(0,1,16)],'#ffffff',12)
    ci(0,0,2.2,'#5d9fc8');poly([(-1.2,-1.6),(0,-.7),(1.2,-1.6),(.3,-3),(1.2,-4),(0,-3.4),(-1.2,-4),(-.3,-3)],'#5d9fc8')
D.append((2,fount))
D+=[(8,wheel),(57,carou),(67,house)]
# コースター：柱と 線路
def coaster():
    m=J['meta'].get('coaster') or {};P=np.array(m.get('C') or []).reshape(-1,3)[::4]
    if not len(P): print('コースターの 線 なし');return
    y=np.maximum(P[:,1],0)*.55;Q=np.stack([P[:,0],P[:,2]-y],1)
    for i in range(0,len(P),max(1,len(P)//70)): 
        if y[i]>1: ln([(P[i,0],P[i,2]),Q[i]],'#f4efe4',9)
    ln(np.vstack([Q,Q[:1]]),None,30);ln(np.vstack([Q,Q[:1]]),'#d8466a',18);ln(np.vstack([Q,Q[:1]]),'#f7b8c8',4)
D.append((-34,coaster));D.append((-27,booth(-2,-28,'#d8466a')));D.append((52,booth(32.4,52,'#5d9fc8')))
def moon(): pass
for z,f in sorted(D,key=lambda q:q[0]): f()
for i,(col,t) in enumerate((('#d9573f',.03),('#e0a02c',.36),('#5d9fc8',.7))): p=TRK[int(len(TRK)*t)];q=TRK[int(len(TRK)*t)+4];x,z=p;ci(x-1.1,z+.7,.5,'#33323e',0);ci(x+1.1,z+.7,.5,'#33323e',0);poly(rc(x,z+.6,3.4,1.2),col,1,4);ci(x,z-1.1,.75,'#f2cfa8',1,4)
# 風向き
x,z=-116,94;ci(x,z,5.2,'#f3e6c8');[poly([(x,z),(x+np.sin(t-.42)*1.4,z-np.cos(t-.42)*1.4),(x+np.sin(t)*4.4,z-np.cos(t)*4.4),(x+np.sin(t+.42)*1.4,z-np.cos(t+.42)*1.4)],'#c9402f' if i==0 else '#3b3a4a',0) for i,t in enumerate(np.arange(4)*np.pi/2)]
im=a.astype('f4');g=nzr(3,.022)+nzr(400,.03);im*=(1+g)[...,None];yy,xx=np.mgrid[0:H,0:W];v=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy))/K;im*=(1-.16*np.exp(-v/4))[...,None]
im=cv2.resize(np.clip(im,0,255).astype('u1'),(1722,1386),interpolation=cv2.INTER_AREA);cv2.imwrite(O,im,[cv2.IMWRITE_WEBP_QUALITY,86]);print(im.shape)
