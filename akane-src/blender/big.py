# 大きい機体：WHO=taka（輸送機） / daidara（空中要塞）
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from lib import *
import json
WHO=os.environ['WHO'];reset();P=[];mov=[];J={}
def naca(name,st,pid,**k):return wing(name,st,pid,nc=k.pop('nc',20),**k)
def eng(x,y,z,r,l,pid=4,inn=5):
    o=[revolve('n',[(0,r*.86),(-.02*l,r*.93),(.04*l,r*1.0),(.35*l,r*1.06),(.70*l,r*.92),(.86*l,r*.74),(.86*l,r*.68)],pid,44,(x,y,z)),revolve('i',[(0,r*.86),(.1*l,r*.80),(.22*l,r*.80),(.22*l,.01)],inn,44,(x,y,z)),revolve('c',[(.12*l,.01),(.16*l,r*.14),(.22*l,r*.24)],8,24,(x,y,z)),revolve('t',[(.80*l,r*.66),(.86*l,r*.60),(1.0*l,r*.46),(1.0*l,r*.42),(.8*l,r*.44),(.78*l,.01)],inn,36,(x,y,z)),revolve('p',[(.9*l,r*.3),(1.12*l,.02)],4,24,(x,y,z))]
    for k in range(22):
        a=2*np.pi*k/22;q=wing('bl',[(r*.2,x+.18*l,x+.215*l,.08,0),(r*.79,x+.17*l,x+.215*l,.05,0)],8,6,(-math.sin(a)*0+0,-math.sin(a),math.cos(a)),(0,math.cos(a),math.sin(a)),(0,y,z));o.append(q)
    return o
if WHO=='taka':
    X=np.array([0,.25,.8,1.8,3.4,5.6,8.5,14,24,32,38,43,47,48.5]);W_=[.02,.55,1.05,1.65,2.25,2.6,2.75,2.78,2.78,2.75,2.3,1.5,.65,.2];Tt=[.02,.45,.9,1.5,2.35,2.75,2.85,2.88,2.88,2.85,2.6,2.0,1.1,.4];Tb=[.02,.45,.9,1.4,2.0,2.35,2.5,2.52,2.52,2.4,1.7,.9,.3,.1];Zc=[-.55,-.52,-.45,-.32,-.1,0,0,0,0,.05,.35,.8,1.25,1.45]
    xs=np.linspace(0,1,70)**1.3*48.5;f=lambda a:smooth_interp(X,a,xs);w,t,b,z=map(f,(W_,Tt,Tb,Zc))
    P.append(loft('f',xs,[ring(w[i],t[i],b[i],2.15,2.3,72,z[i]) for i in range(70)],0))
    for s in(1,-1):P.append(loft('sp',np.linspace(15,31,30),[ring(1.0*q+.02,.9*q+.02,1.0*q+.02,2.4,2.4,30,-1.75,s*2.35) for q in np.sin(np.pi*np.linspace(.02,.98,30))**.45],0))
    P.append(loft('wf',np.linspace(14,27,30),[ring(2.4*q+.05,.75*q+.02,.7*q+.02,2.4,2.4,48,2.75) for q in np.sin(np.pi*np.linspace(.02,.98,30))**.5],0))
    st=[(0,15.6,24.6,.125,3.05),(8.2,18.9,25.0,.115,2.75),(22,24.6,27.9,.10,2.0),(24.2,25.9,27.9,.09,1.88),(24.6,26.5,27.9,.07,1.86)]
    a=naca('w',st,1,ns=30,nc=28);P+=[a,mirror(a)]
    wl=wing('wl',[(0,26.3,27.9,.08,0),(1.6,27.6,28.4,.06,0)],2,span=(0,.35,.94),up=(0,.94,-.35),org=(0,24.55,1.86));P+=[wl,mirror(wl)]
    for y in(8.0,15.0):
        xl=np.interp(y,[s[0] for s in st],[s[1] for s in st]);zz=np.interp(y,[s[0] for s in st],[s[4] for s in st])
        for s in(1,-1):P+=eng(xl-3.0,s*y,zz-1.55,1.22,5.6);P.append(wing('py',[(0,xl-2.2,xl+4,.07,0),(1.35,xl-1.0,xl+3.6,.09,0)],8,12,(0,1,0),(0,0,1),(0,s*y,zz-1.45)))
        J.setdefault('eng',[]).extend([[xl+2.9,s*y,zz-1.55] for s in(1,-1)])
    fn=wing('fin',[(0,38.2,46.6,.12,0),(7.4,43.6,48.6,.11,0)],2,span=(0,0,1),up=(0,1,0),org=(0,0,1.6),ns=14);P.append(fn)
    s_=[(0,43.6,48.3,.10,0),(8.2,48.2,50.2,.09,.0),(8.6,48.7,50.2,.07,0)];a=wing('st',s_,3,org=(0,0,9.1),ns=12);P+=[a,mirror(a)];P.append(loft('bul',np.linspace(42.8,49.6,20),[ring(.42*q+.02,.42*q+.02,.42*q+.02,2,2,24,9.1) for q in np.sin(np.pi*np.linspace(.03,.97,20))**.6],0))
    for k in range(9):P.append(wing('an',[(0,8+k*3.2,8.7+k*3.2,.12,0),(.5,8.35+k*3.2,8.75+k*3.2,.1,0)],8,8,(0,1,0),(0,0,1 if k%2 else -1),(0,0,2.8 if k%2 else -2.45)))
    J.update(com=[23,0,0],L=48.5,span=50)
else:
    # 全幅 250m。厚い 全翼の 船体に、6門の砲塔・4つの推進器・腹の主砲
    def half(st,pid,name):a=naca(name,st,pid,ns=44,nc=40);return [a,mirror(a)]
    H=[(0,0,96,.185,0),(16,10,97,.175,0),(30,24,96,.145,.4),(52,43,94,.105,1.2),(90,72,104,.080,3.6),(118,94,113,.070,6.6),(125,102,114,.06,7.6)]
    P+=half(H,0,'hw')
    P.append(loft('spine',np.linspace(12,92,40),[ring(13*q+.1,7.5*q+.1,6*q+.1,2.6,2.8,60,4.5) for q in np.sin(np.pi*np.linspace(.02,.98,40)**.8)**.55],0))
    P.append(loft('bridge',np.linspace(26,52,26),[ring(5.2*q+.05,5.2*q+.05,3*q+.05,2.8,2.8,48,11.6) for q in np.sin(np.pi*np.linspace(.02,.98,26)**.7)**.5],0))
    P.append(loft('belly',np.linspace(6,80,36),[ring(9*q+.1,5*q+.1,7.5*q+.1,2.6,2.6,56,-7) for q in np.sin(np.pi*np.linspace(.02,.98,36)**.75)**.5],0))
    for s in(1,-1):
        P.append(wing('fin',[(0,66,96,.09,0),(19,88,103,.07,0),(20.5,92,103,.05,0)],2,16,(0,.94,-.34*1),(0,.34,.94),(0,30,3)) if s>0 else mirror(P[-1]))
    for y,z in((14,3.2),(40,2.4)):
        for s in(1,-1):
            x=72 if y<20 else 66;e=[revolve('n',[(0,3.3),(-.5,3.7),(3,4.5),(16,4.9),(27,4.4),(33,3.5),(33,3.2)],4,56,(x,s*y,z)),revolve('i',[(0,3.3),(5,3.1),(6,.05)],5,56,(x,s*y,z)),revolve('t',[(33,3.2),(24,3.4),(24,.05)],5,56,(x,s*y,z))]
            for k in range(24):a=2*np.pi*k/24;e.append(tube('r',[(x+32.6,s*y+3.25*math.cos(a),z+3.25*math.sin(a)),(x+24,s*y+3.35*math.cos(a),z+3.35*math.sin(a))],.09,4,5))
            for k in range(16):a=2*np.pi*k/16;q=wing('bl',[(.6,x+4,x+5.2,.08,0),(3.1,x+3.8,x+5.2,.05,0)],8,6,(0,-math.sin(a),math.cos(a)),(0,math.cos(a),math.sin(a)),(0,s*y,z));e.append(q)
            P+=e;J.setdefault('eng',[]).append([x+33,s*y,z])
    S_=np.array(H)
    def zt(x,y,s):
        l,rr,th,z=[np.interp(abs(y),S_[:,0],S_[:,i]) for i in(1,2,3,4)];c,t=foil(40);u=(x-l)/(rr-l);return None if u<.06 or u>.92 else z+s*np.interp(u,c,t)*(rr-l)*th
    # 砲塔（動く）
    def turret(n,x,y,z,up=1):
        o=[revolve('b',[(0,2.9),(.5,2.9),(.9,2.5),(1.3,2.5),(1.3,.01)],8,40,(0,0,0),'z')]
        o+=[loft('h',np.linspace(-2.7,2.6,14),[ring(1.9*q+.02,1.5*q+.02,.9*q+.02,3,3,28,2.2) for q in np.sin(np.pi*np.linspace(.03,.97,14))**.35],8)]
        for s in(1,-1):o+=[tube('g',[(-2.2,s*.62,2.4),(-7.6,s*.62,2.4)],[.26,.19],8,16),tube('gj',[(-3.0,s*.62,2.4),(-4.6,s*.62,2.4)],.34,8,16),tube('gm',[(-7.3,s*.62,2.4),(-8.1,s*.62,2.4)],.27,8,16)]
        o=join(o,n)
        if up<0:o.data.transform(Matrix.Rotation(math.pi,4,'X'))
        o.data.transform(Matrix.Translation((x,y,z)));mov.append((o,(x,y,float(z))));J.setdefault('tur',[]).append([n,x,y,float(z),up])
    turret('tur0',22,0,9.6);turret('tur1',62,24,zt(62,24,1)-.25);turret('tur2',62,-24,zt(62,24,1)-.25);turret('tur3',76,70,zt(76,70,1)-.25);turret('tur4',76,-70,zt(76,70,1)-.25);turret('tur5',26,0,-13.2,-1)
    # 主砲（腹）
    cn=[revolve('c0',[(0,1.6),(-1,2.1),(8,2.3),(20,2.7),(34,2.9),(38,.05)],8,48,(-6,0,-9.5)),revolve('c1',[(0,1.6),(20,1.3),(20,.02)],13,48,(-6,0,-9.5))]
    for k in range(6):cn.append(revolve('cr',[(2+k*4.5,2.2),(2+k*4.5,2.9),(3.0+k*4.5,2.9),(3.0+k*4.5,2.2)],4,40,(-6,0,-9.5)))
    P+=cn;J['cannon']=[-6.5,0,-9.5]
    # 細部：アンテナ・箱・管・足場・窓
    r=np.random.default_rng(4)
    for k in range(230):
        x,y,s=r.uniform(14,100),r.uniform(-112,112),r.choice((1,-1));z=zt(x,y,s)
        if z is None or (abs(y)<14):continue
        k2=r.random();sx,sy,sz=r.uniform(1,5),r.uniform(.8,3.4),r.uniform(.25,1.1)
        if k2<.62:P.append(box('bx',(x,y,z),(sx,sy,sz),8,.09))
        elif k2<.8:P.append(tube('an',[(x,y,z),(x+.8,y,z+s*r.uniform(2,5))],[.09,.03],8,6))
        else:P.append(revolve('dm',[(0,1.),(.35,.95),(.75,.6),(.95,.01)],8,20,(0,0,0),'z'));P[-1].data.transform(Matrix.Translation((x,y,z-.1))@Matrix.Diagonal((1.4,1.4,s*1.1,1)))
    for k in range(90):
        x=r.uniform(18,86);y=r.uniform(-11,11);u=(x-12)/80;q=np.sin(np.pi*np.clip(u,.02,.98)**.8)**.55;c=1-(abs(y)/(13*q))**2.6
        if c<.05:continue
        z=4.5+7.5*q*c**(1/2.6);P.append(box('bs',(x,y,z-.1),(r.uniform(1,6),r.uniform(.6,2.6),r.uniform(.5,1.8)),8,.08))
    for s in(1,-1):
        for k in range(3):
            y=s*(34+k*12);P.append(tube('pi',[(x,y,(zt(x,y,1) or 0)+.05) for x in np.linspace(54+k*7,88+k*3,26)],.32,8,8))
    for k in range(13):P.append(box('win',(28.2+k*.1*0+0,-3.0+k*.5,14.6),(.12,.36,.6),13,.02,Matrix.Rotation(-.5,4,'Y')))
    core=revolve('core',[(0,.05),(.4,2.2),(1.5,3.3),(3.2,3.6),(4.9,3.3),(6,2.2),(6.4,.05)],14,40,(82,0,6.8));core.name='core';mov.append((core,(85.2,0,6.8)));J['core']=[85.2,0,6.8]
    J.update(com=[60,0,0],L=100,span=250,H=[list(map(float,h)) for h in H])
hull=join(P,'hull');shade(hull,40)
for o,_ in mov:shade(o,40)
al=[hull]+[m for m,_ in mov];print('TRIS',{o.name:tris(o) for o in al})
if not os.environ.get('VIEW'):unwrap(al,60,.0012);bake(al,WHO,4096,32)
for o,p in mov:pivot(o,p)
json.dump(J,open(f'{OUT}/{WHO}.json','w'))
if not os.environ.get('VIEW'):export(WHO)
bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{WHO}.blend')
