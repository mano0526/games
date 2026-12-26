# 爆弾・アイテムの 形。 python3 props.py 出力.bin
from geo import *
import sys
from chars import Ch,bez
Z='root'
def lathe(prof,n=40,m=36,T=(0,0,0),ax='y'):
    p=bez(prof,n) if len(prof)<n else np.asarray(prof,float);a=np.arange(m)/m*2*PI;P=np.stack([p[:,0:1]*np.sin(a),p[:,1:2]*np.ones(m),p[:,0:1]*np.cos(a)],-1);f=grid(P,True,True);v=P.reshape(-1,3);n_=vnorm(v,f)
    if (n_*(v*[1,0,1])).sum()<0:f=f[:,::-1];n_=-n_
    return dict(v=v+np.asarray(T),f=f,n=n_,t=v[:,1])
def bomb(c,R=.34,pc=0,rc=0,col='#2a2d48'):
    o=np.array([0,R*.98,0]);c.add(ell(o,(R,R*.97,R),30,40),col,Z,mat=3,spec=1.)
    # 口金・導火線は 少し 手前へ かたむく
    R_=rot('x',.05)@rot('z',-.42)
    def t(p):return xf(p,R_,o)
    c.add(t(lathe([(.0,R*.90),(R*.24,R*.92),(R*.31,R*.95),(R*.315,R*1.06),(R*.29,R*1.12),(R*.25,R*1.13),(.0,R*1.13)],26,28)),'#d8a545',Z,mat=3,spec=.9)
    if not rc:
        pts=[(0,R*1.08,0),(0,R*1.28,0),(R*.1,R*1.46,.01),(R*.3,R*1.56,.02)];p=loft(pts,[R*.08,R*.08,R*.075,R*.07],n=20,m=10);cc=np.where(((p['t']*9).astype(int)%2==0)[:,None],hexc('#f1e2bd'),hexc('#c2a066'));c.add(t(p),cc,Z)
    else:
        c.add(t(loft([(0,R*1.08,0),(0,R*1.5,0),(0,R*1.62,0)],[.014,.012,.012],n=10,m=8)),'#c9cede',Z,mat=3,spec=.7);c.add(t(ell((0,R*1.70,0),.045,14,18)),'#ff4a4a',Z,mat=5)
        c.add(ell(o+[0,.05,R*.93],(.095,.095,.045),14,22,rot('x',-.15)),'#ff4a4a',Z,mat=5);c.add(loft([o+nz(np.array([np.sin(a)*.115,.05/R*.34+np.cos(a)*.115,.31]))*R*1.01 for a in np.linspace(0,2*PI,25)],[.018]*25,n=25,m=8),'#c9cede',Z,mat=3,spec=.7)
    if pc:
        k=[(0,0,1),(0,.0,-1),(1,0,0),(-1,0,0),(.7,-.05,.7),(-.7,-.05,.7),(.7,-.05,-.7),(-.7,-.05,-.7)]
        for d in k:d=nz(np.array(d,float));c.add(loft([o+d*R*.92,o+d*R*1.12,o+d*R*1.36],[.075,.045,.002],up=(0,1,0),n=10,m=14),'#ff4f6d',Z,mat=3,spec=.8)
def band(c,R=.34):# 持ち主の 色の 帯（色は ゲーム側で かける）
    o=np.array([0,R*.98,0]);a=np.linspace(0,2*PI,49);y=-.02;r=np.sqrt(R*R-y*y)*1.006;c.add(loft(np.stack([np.sin(a)*r,o[1]+y+0*a,np.cos(a)*r],-1),[.032]*49,[.012]*49,up=np.array([[0,1,0.]]*49),n=49,m=8,e=.7),'#ffffff',Z,line=.5)
def flame(c,s=1.,cols=('#ff5a2a','#ffd84a'),dz=0.,T=(0,0,0)):
    def f(k,ox,oy):
        def g(q):
            q=(q-np.asarray(T)-[ox,oy,dz])/(s*k);a=sE(q,np.array([0,-.07,0]),(.135,.135,.08));b=sC(q,(.0,-.02,0),(-.035,.10,0),.105,.055);d=sC(q,(-.035,.10,0),(.02,.215,0),.055,.006);e=sC(q,(.075,-.04,0),(.115,.075,0),.06,.008);h=sC(q,(-.085,-.04,0),(-.13,.05,0),.05,.006);return smin(smin(smin(smin(a,b,.05),d,.03),e,.03),h,.03)*(s*k)
        return g
    B_=.30*s;c.add(sdf(f(1,0,0),np.asarray(T)-B_+[0,0,dz],np.asarray(T)+B_+[0,0,dz],.0085*s,.5),cols[0],Z,spec=.3)
    c.add(sdf(f(.58,0,-.045*s),np.asarray(T)-B_+[0,0,dz+.055*s],np.asarray(T)+B_+[0,0,dz+.055*s],.0075*s,.5) if 0 else xf(sdf(f(.58,0,-.045*s),np.asarray(T)-B_+[0,0,dz],np.asarray(T)+B_+[0,0,dz],.0075*s,.5),None,(0,0,.055*s)),cols[1],Z,line=.5)
def shoe(c,col,sole,T=(0,0,0),s=1.,tr='#ffffff',R=None):
    T=np.asarray(T,float);R=np.eye(3) if R is None else R
    def f(q):q=((q-T)@R)/s;a=sE(q,np.array([.05,-.05,0]),(.145,.068,.075));b=sC(q,(-.055,-.04,0),(-.065,.075,0),.072,.066);e=smin(a,b,.05);return smax(e,-.095-q[...,1],.012)*s
    c.add(sdf(f,T-.27*s,T+.27*s,.0085*s,.5),col,Z,spec=.35)
    def g(q):q=((q-T)@R)/s;a=sE(q*[1,0,1],np.array([.05,0,0]),(.155,.05,.082));b=sE(q*[1,0,1],np.array([-.055,0,0]),(.082,.05,.08));return smax(smin(a,b,.03),np.abs(q[...,1]+.098)-.020,.01)*s
    c.add(sdf(g,T-.27*s,T+.27*s,.0085*s,.4),sole,Z)
    p=xf(loft([(-.065,.075,0),(-.065,.085,0),(-.066,.110,0),(-.066,.118,0)],[.07,.082,.082,.068],n=8,m=20),R,T,s);c.add(p,tr,Z)
def plate(c,col,rim):
    def rb(h,z,r):return lambda q:np.maximum(np.linalg.norm(np.maximum(np.abs(q[...,:2])-(h-r),0),axis=-1)-r+np.minimum(np.max(np.abs(q[...,:2])-(h-r),-1),0),np.abs(q[...,2]-z)-.0)
    def f(q):
        d=np.abs(q[...,:2])-(.335-.12);k=np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)-.12;return smax(k,np.abs(q[...,2])-.060,.035)
    c.add(sdf(f,(-.42,-.42,-.12),(.42,.42,.12),.011,.35),rim,Z,mat=3,spec=.8)
    def g(q):
        d=np.abs(q[...,:2])-(.275-.09);k=np.linalg.norm(np.maximum(d,0),axis=-1)+np.minimum(d.max(-1),0)-.09;return smax(k,np.abs(q[...,2]-.052)-.026,.014)
    c.add(sdf(g,(-.36,-.36,-.02),(.36,.36,.12),.010,.35),col,Z,line=.6,spec=.10)
IT=['fire','bomb','speed','kick','pierce','max','glove','remote','line','skull','wall']
PLT={'fire':('#ffb648','#ff7a2e'),'bomb':('#8fa0ff','#4a5af0'),'speed':('#8cecf5','#1fb5cc'),'kick':('#b8ee7d','#58b62e'),'pierce':('#ff9fc4','#d63a78'),'max':('#fff0a0','#f0a818'),'glove':('#ffdf86','#e8942a'),'remote':('#a8d4ff','#2f7fd8'),'line':('#d3b4ff','#8a55e0'),'skull':('#8d84a0','#4a4260'),'wall':('#ffd0b0','#c0603c')}
def item(k):
    c=Ch();plate(c,*PLT[k]);d=.12
    if k=='fire':flame(c,1.12,dz=d,T=(0,0,0))
    elif k=='max':flame(c,1.12,('#ff3d3d','#ffffff'),dz=d);[c.add(ell((s*.185,.165,d),(.030,.030,.022),10,14),'#ffffff',Z) for s in(1,-1)]
    elif k in('bomb','pierce'):
        q=Ch();bomb(q,.17,pc=k=='pierce')
        for v,n,f,cc,i,w,x in q.P:c.P.append((v+[0,-.18,d+.02],n,f,cc,i,w,x))
    elif k=='line':
        for x in(-.155,0,.155):
            q=Ch();bomb(q,.092)
            for v,n,f,cc,i,w,xx in q.P:c.P.append((v+[x,-.14,d],n,f,cc,i,w,xx))
        c.add(loft([(-.17,.135,d),(.05,.135,d)],[.022,.022],n=6,m=10),'#ffffff',Z);c.add(loft([(.05,.135,d),(.18,.135,d)],[.065,.002],[.03,.002],n=6,m=12),'#ffffff',Z)
    elif k=='speed':
        shoe(c,'#ffffff','#ff5f5f',(.015,-.035,d),1.12,'#ff5f5f',rot('z',.12))
        for i,(a,L) in enumerate(((.55,.19),(.25,.16),(-.05,.12))):b=np.array([-.075,.02-.045*i,d+.085]);c.add(loft([b,b+np.array([-np.cos(a)*L*.5,np.sin(a)*L*.5+.02,.01]),b+np.array([-np.cos(a)*L,np.sin(a)*L+.03,0])],[.032,.034,.002],[.016,.016,.002],up=(0,0,1),n=12,m=12),'#ffe27a',Z)
    elif k=='kick':
        shoe(c,'#8a4f2c','#4a2c1c',(-.045,.015,d),1.05,'#f1dcae',rot('z',.42));q=Ch();bomb(q,.075)
        for v,n,f,cc,i,w,x in q.P:c.P.append((v+[.185,-.02,d+.02],n,f,cc,i,w,x))
        for i in range(3):a=-.9+i*.45;p=np.array([.10,-.10,d]);u=np.array([np.cos(a),np.sin(a),0]);c.add(loft([p+u*.05,p+u*.12],[.014,.004],n=5,m=8),'#ffffff',Z)
    elif k=='glove':
        def f(q):
            q=q-[0,.0,d];a=sE(q,np.array([.0,.03,0]),(.130,.125,.085));b=sC(q,(-.085,-.01,.045),(-.055,.075,.085),.042,.036);w=sC(q,(0,-.11,0),(0,-.03,0),.075,.085);return smin(smin(a,b,.02),w,.04)
        c.add(sdf(f,(-.26,-.26,d-.16),(.26,.26,d+.2),.0085,.5),'#ff4d4d',Z,spec=.5);c.add(loft([(0,-.165,d),(0,-.155,d),(0,-.105,d),(0,-.095,d)],[.075,.096,.096,.075],n=8,m=24),'#ffffff',Z)
        for s in(1,-1):c.add(loft([(s*.16,.02,d),(s*.21,.06,d),(s*.20,.13,d)],[.004,.016,.004],n=10,m=8),'#ffffff',Z)
    elif k=='remote':
        def f(q):return sB(q,(0,-.03,d),(.105,.155,.045),.04)
        c.add(sdf(f,(-.17,-.24,d-.1),(.17,.17,d+.1),.0085,.4),'#f4f4fb',Z,spec=.4);c.add(ell((0,.045,d+.048),(.055,.055,.028),12,20),'#ff4a4a',Z,mat=3,spec=.9)
        for i in range(4):c.add(ell(((i%2-.5)*.085,-.055-(i//2)*.062,d+.046),(.022,.018,.014),8,12),'#5b6ea8',Z)
        c.add(loft([(.06,.11,d),(.085,.19,d),(.095,.235,d)],[.011,.009,.009],n=8,m=8),'#5b6278',Z);c.add(ell((.097,.245,d),.024,10,14),'#ffd23a',Z)
    elif k=='skull':
        def f(q):
            q=q-[0,.02,d];a=sE(q,np.array([0,.03,0]),(.158,.140,.10));b=sB(q,(0,-.115,.015),(.075,.050,.055),.025);e=smin(a,b,.04)
            for s in(1,-1):e=smax(e,-sE(q,np.array([s*.062,.010,.095]),(.046,.052,.055)),.012)
            return smax(e,-sE(q,np.array([0,-.055,.10]),(.016,.022,.04)),.008)
        c.add(sdf(f,(-.22,-.22,d-.14),(.22,.24,d+.16),.0075,.5),'#fbf6ff',Z)
        for s in(1,-1):c.add(ell((s*.062,.030,d+.055),(.040,.046,.02),10,14),'#3c2f52',Z,line=0)
        for x in(-.036,0,.036):c.add(loft([(x,-.075,d+.066),(x,-.145,d+.066)],[.004,.004],n=4,m=6),'#3c2f52',Z,line=0)
    elif k=='wall':
        for j in range(4):
            for i in range(3):
                x=(i-1)*.155+(.0775 if j%2 else 0);w=.070
                if j%2 and i==2:continue
                if j%2 and i==0:c.add(sdf(lambda q:sB(q,(-.195,(j-1.5)*.105,d-.03),(.030,.043,.045),.014),(-.26,-.25,0),(-.14,.25,.2),.0085,.4),'#d9764a',Z,spec=.1);
                if j%2 and i==1:c.add(sdf(lambda q:sB(q,(.195,(j-1.5)*.105,d-.03),(.030,.043,.045),.014),(.14,-.25,0),(.26,.25,.2),.0085,.4),'#d9764a',Z,spec=.1)
                c.add(sdf(lambda q,x=x:sB(q,(x,(j-1.5)*.105,d-.03),(w,.043,.045),.014),(x-.12,-.25,0),(x+.12,.25,.2),.0085,.4),('#e2875a','#d9764a','#c9643c')[(i+j)%3],Z,spec=.1)
        c.add(ell((0,.055,d+.045),(.072,.072,.05),16,20),'#ffffff',Z);c.add(sdf(lambda q:smax(sE(q,np.array([0,-.10,d+.04]),(.095,.115,.05)),-.165-q[...,1],.02),(-.14,-.24,d-.05),(.14,.05,d+.13),.0085,.5),'#ffffff',Z)
        for s in(1,-1):c.add(ell((s*.026,.058,d+.094),(.010,.016,.006),8,10),'#4a3a5a',Z,line=0)
    return c
if __name__=='__main__':
    P=Pack()
    for n,a in(('bomb',{}),('bombp',dict(pc=1)),('bombr',dict(rc=1)),('bombpr',dict(pc=1,rc=1)),('bombg',dict(col='#5a3f78'))):c=Ch();bomb(c,**a);P.add(n,**c.out(.35))
    c=Ch();band(c);P.add('band',**c.out(.6))
    for k in IT:o=item(k).out(.16);P.add('i_'+k,**o);print(k,len(o['f'][0])//3)
    P.write(sys.argv[1],{})
