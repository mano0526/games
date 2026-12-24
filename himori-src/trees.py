from blib import *
# 葉の絵のマス：0,1,12=赤カエデ 2,13=竹 3=杉 4,14=低木 5=シダ 6=すすき 7,15=草 8=赤1枚 9=黄1枚 10=落ち葉 11=つた
def cell(i):x,y=i%4,i//4;return x/4+.004,y/4+.004,(x+1)/4-.004,(y+1)/4-.004
def card(m,base,d,up,w,h,ci,cen=None,bend=.15,mat='leaf',rnd=None,seg=2,both=True,sway=1):
    """葉の束1枚。C=(AO, 根元からの距離=ゆれ量, 乱数, 透け)"""
    d=nrm(d);x=nrm(np.cross(d,up));n=np.cross(x,d);u0,v0,u1,v1=cell(ci);P=[];U=[];e=[]
    for i in range(seg+1):
        t=i/seg
        for s in(-1,1):P.append(np.array(base)+d*h*t+x*s*w/2-n*bend*h*(t*t));U.append([u0 if s<0 else u1,v1+(v0-v1)*t]);e.append(t*sway)
    P=np.array(P);F=gridF(seg+1,2);N=nrm(P-np.array(cen))*.8+n*.2 if cen is not None else np.tile(n,(len(P),1))
    m.add(P,F,U,mat,N=nrm(N),edge=np.array(e),rnd=rnd)
def rec(m,p,d,r,L,lv,tips,g,maxlv,curl=.25,grav=.0,mat='bark',split=(2,3),spread=.6,ratio=.72):
    n=6 if lv<3 else 4;P=[np.array(p,float)];D=np.array(d,float)
    for i in range(n):
        D=nrm(D+g.normal(0,curl,3)*.35+np.array([0,grav,0])*.2);P.append(P[-1]+D*L/n)
    r2=r*(.66 if lv<maxlv else .3);rr=np.linspace(r,r2,n+1)
    if lv==0:rr[0]*=1.75;rr[1]*=1.12
    tube(m,P,rr,mat,k=[14,10,7,5,4,3][min(lv,5)],noise=r*.16 if lv<3 else 0,nf=2.2/max(r,.08)*.2,moss=.75 if lv==0 else .35 if lv==1 else .1,cap=False)
    if lv>=maxlv-1:
        for q in P[2:]:tips.append((q,D.copy()))
    if lv>=maxlv:return
    k=g.integers(split[0],split[1]+1);ph=g.uniform(0,6.28);t,X,Y=frames([P[-2],P[-1]])
    for i in range(k):
        a=ph+i/k*2*np.pi+g.normal(0,.35);s=spread*g.uniform(.65,1.3);nd=nrm(D*math.cos(s)+(X[0]*math.cos(a)+Y[0]*math.sin(a))*math.sin(s));rec(m,P[-1] if i<2 else P[-2],nd,r2*g.uniform(.7,.95),L*ratio*g.uniform(.8,1.2),lv+1,tips,g,maxlv,curl,grav,mat,split,spread,ratio)
def maple(seed=1,h=2.0,cards=900,r=.2,lv=5,cs=1):
    g=np.random.default_rng(seed);m=M();tips=[];rec(m,[0,-.15,0],[g.normal(0,.12),1,g.normal(0,.12)],r,h,0,tips,g,lv,curl=.5,grav=.10,spread=.72,ratio=.77)
    T=np.array([t[0] for t in tips]);c=T.mean(0)-[0,.8,0];ix=g.integers(0,len(tips),cards)
    for i in ix:
        p,d=tips[i];o=nrm((p-c)*[1,.4,1]);dd=nrm(o+d*.4+g.normal(0,.55,3)+[0,-.25,0]);s=g.uniform(.6,1.05)*cs;card(m,p-dd*.12,dd,[0,1,0] if abs(dd[1])<.8 else [1,0,0],s,s,int(g.choice([0,1,12])),c,bend=.22)
    k=2.0
    return m
def cedar(seed=1,H=15,q_=1):
    g=np.random.default_rng(seed);m=M();n=16;t=np.linspace(0,1,n);tube(m,np.stack([.25*np.sin(t*3+seed)*t,t*H-.2,.2*np.cos(t*2.3)*t],1),.34*(1-t)**.8+.02+(t<.01)*.22,'bark',k=14,noise=.05,nf=2,moss=.8,cap=False)
    y=2.6
    while y<H-.3:
        u=y/H;L=(1-u)**.75*2.9+.35;k=5 if y>4 else 3
        for i in range(k):
            a=g.uniform(0,6.28);l=L*g.uniform(.65,1.15);d=np.array([math.sin(a),-.12-.35*(1-u)*g.uniform(.3,1),math.cos(a)]);b=np.array([.25*math.sin(u*3+seed)*u,y,.2*math.cos(u*2.3)*u]);tube(m,[b,b+d*l*.5,b+d*l+[0,.12*l,0]],[.035*(1-u)+.012,.02,.006],'bark',k=4,cap=False)
            for q in np.linspace(.3,1,max(2,int((3+l*1.6)*q_))):
                p=b+d*l*q+[0,.12*l*q*q,0];dd=nrm(d+g.normal(0,.35,3)+[0,-.35,0]);s=g.uniform(.75,1.2)*(1 if q_==1 else 1.45);card(m,p-dd*.35,dd,[0,1,0],s,s*1.05,3,[b[0],y-.9,b[2]],bend=.28)
        y+=g.uniform(.2,.36)/q_
    return m
def bamboo(seed=1,n=9,q_=24,lo=0):
    g=np.random.default_rng(seed);m=M()
    for k in range(n):
        x,z=g.normal(0,.75,2);H=g.uniform(6.5,10);r=g.uniform(.032,.055);le=g.normal(0,.55,2);seg=int(H/.36);t=np.linspace(0,1,8 if lo else seg*3+1);P=[];R_=[]
        for i,u in enumerate(t):P.append([x+le[0]*u**2.4*2.2,H*u-.75*(u**6),z+le[1]*u**2.4*2.2]);R_.append(r*(1-u*.72)*(1.16 if i%3==0 and not lo else .97))
        tube(m,P,R_,"bamboo",k=4 if lo else 6,cap=False,moss=.15);P=np.array(P)
        for u in np.linspace(.38,1,q_):
            p=P[int(u*(len(P)-1))];a=g.uniform(0,6.28);dd=nrm([math.sin(a),g.uniform(-.5,.25),math.cos(a)]);s=g.uniform(.7,1.15)*(24/q_)**.5;card(m,p,dd,[0,1,0],s*.85,s,int(g.choice([2,13])),[x,p[1]-1,z],bend=.35)
    return m
def shrub(seed=1,n=46,r=.62):
    g=np.random.default_rng(seed);m=M()
    for i in range(n):
        a=g.uniform(0,6.28);e=g.uniform(.05,1.4);d=np.array([math.cos(a)*math.cos(e),math.sin(e),math.sin(a)*math.cos(e)]);q=g.uniform(.1,.55);s=g.uniform(.4,.7)*r*1.3;card(m,d*r*q*[1,.8,1],nrm(d+g.normal(0,.35,3)),[0,1,0] if abs(d[1])<.85 else[1,0,0],s,s,int(g.choice([4,14])),[0,-.3,0],bend=.2)
    return m
def fern(seed=1):
    g=np.random.default_rng(seed);m=M();n=11
    for i in range(n):a=i/n*6.28+g.normal(0,.2);e=g.uniform(.6,1.05);d=np.array([math.cos(a)*math.cos(e),math.sin(e),math.sin(a)*math.cos(e)]);s=g.uniform(.55,.85);card(m,[0,-.02,0],d,[0,1,0],s*.75,s,5,None,bend=.55,seg=5)
    m.fin();m.N=nrm(m.N*np.sign(m.N[:,1:2]+1e-6)+[0,.5,0]);m.n=[m.N];return m
def susuki(seed=1):
    g=np.random.default_rng(seed);m=M()
    for i in range(46):
        a=g.uniform(0,6.28);H=g.uniform(.7,1.35);le=g.uniform(.25,.8);w=g.uniform(.006,.011);o=np.array([math.cos(a),0,math.sin(a)]);x=np.array([-o[2],0,o[0]]);b=o*g.uniform(0,.12);P=[];U=[];E=[]
        for t in np.linspace(0,1,7):
            c=b+o*le*t**2*H+np.array([0,H*(t-.38*t**3*le*1.3),0])
            for s in(-1,1):P.append(c+x*s*w*(1-t**2.5)+[0,abs(s)*.0,0]);U.append([.75+.03*t,.5]);E.append(t)
        m.add(P,gridF(7,2),[[(3.5+s*.02)/4,(1.9-.4*(k//2)/6)/4] for k,s in enumerate([-1,1]*7)],'blade',N=np.tile(nrm(o*.4+[0,.9,0]),(14,1)),edge=np.array(E))
    for i in range(8):
        a=g.uniform(0,6.28);o=np.array([math.cos(a),0,math.sin(a)]);H=g.uniform(1.25,1.75);d=nrm(o*g.uniform(.08,.35)+[0,1,0]);tube(m,[o*.05,o*.05+d*H*.75],.004,'stalk',k=3,cap=False);s=g.uniform(.42,.6);card(m,o*.05+d*H*.72,d,o+[.01,0,.01] if 0 else [o[2],0,-o[0]],s*.75,s,6,None,bend=.18,seg=3,sway=1)
    m.fin();return m
def grass(seed=1,n=5,h=.42):
    g=np.random.default_rng(seed);m=M()
    for i in range(n):a=g.uniform(0,3.14);x,z=g.normal(0,.14,2);card(m,[x,-.03,z],[g.normal(0,.12),1,g.normal(0,.12)],[math.cos(a),0,math.sin(a)],h*1.25*g.uniform(.8,1.2),h*g.uniform(.75,1.25),int(g.choice([7,15])),None,bend=.12)
    m.fin();m.N=np.tile([0,1.,0],(len(m.P),1));m.n=[m.N];return m
def log(seed=1):
    m=M();g=np.random.default_rng(seed);t=np.linspace(-1,1,12);tube(m,np.stack([t*1.5,.17+.03*np.sin(t*4),.06*np.cos(t*3)],1),.2-.04*t,'bark',k=16,noise=.05,nf=2.5,moss=.9);return m
