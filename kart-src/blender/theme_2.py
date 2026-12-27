# フロストピーク：雪の村から 氷の 頂上へ
from tlib import *
def setup(c):
    c.brmat='ice';fo=follow(c);a=c.a;gi=[i for i in range(c.N) if a['gap'][i]][3:-3];gt=cKDTree(np.array([(a['x'][i],a['z'][i]) for i in gi]))
    def base(x,z,d):
        f=fo(x,z);far=sstep(30,150,d);h=f+1.2+3.5*fbm(x/34,z/34,4,5)*sstep(2,26,d)+far*(18+44*np.maximum(0,fbm(x/95,z/95,5,8)+.18)+16*np.maximum(0,fbm(x/50,z/50,4,3,ridge=True)))
        lk=np.hypot((x+18)/36,(z-52)/24)+.12*fbm(x/14,z/14,3,4);h=h*sstep(.85,1.6,lk)+(-2.4)*(1-sstep(.7,1.15,lk));bl=np.where(lk<1.5,8.,13.)
        # 空を 飛ぶ所は 深い 谷
        dg=gt.query(np.stack([np.ravel(x),np.ravel(z)],1))[0].reshape(np.shape(x));cv=1-sstep(9,30,dg+5*fbm(x/16,z/16,4,21));h=h-cv*(13+3*fbm(x/9,z/9,3,8));return h,np.where(cv>.05,5.,bl)
    c.prep(base,-.75,cell=1.7,pad=200);c.allroad()
def chalet(c,m,x,z,ry,w=8,l=9,h=4.8):
    y=g(c,x,z);m.push((x,y-.2,z),ry);m.box((0,-3,0),(w+.4,4,l+.4),'stonewall',.1);m.box((0,1,0),(w,h-1,l),'planks',.05,tint=(.62,.42,.28));gable(m,w,l,3.6,h,'timber','planks',1.3,.22);m.push((0,.27,0));gable(m,w-.1,l+.1,3.72,h+.12,'snowp',None,1.42,.42,ridge='snowp');m.pop()
    for s_ in(-1,1): m.box((s_*(w/4),1.8,l/2+.06),(1.3,1.35,.1),'window',.02,tint=(3,2,1));m.box((s_*(w/4),1.6,l/2+.12),(1.7,.14,.3),'timber2',.03)
    m.box((0,1,l/2+.05),(1.15,2.2,.12),'paint',.03,tint=(.55,.08,.06));m.box((0,3.0,l/2+.9),(w*.9,.14,1.8),'timber',.03);[m.box((q*w*.4,3.1,l/2+1.7),(.12,.9,.12),'timber',.02) for q in(-1,-.5,0,.5,1)];m.box((0,3.9,l/2+1.7),(w*.84,.12,.14),'timber',.02)
    m.box((w*.25,h+1.5,-l*.2),(1,3.2,1),'stonewall',.06);m.box((w*.25,h+4.7,-l*.2),(1.2,.25,1.2),'snowp',.1);m.pop();c.solid.append((x,z,max(w,l)*.8))
def build(c,m):
    a=c.a;c.solid=[];rg=c.rng;std(c,m)
    for sd in(-1,1):
        for r in runs(c,.94,.07,sd): boards(c,m,r,sd,seed=3+sd)
        for r in runs(c,.07,.44,sd): fence(c,m,r,sd,tint=(.62,.44,.30))
        for r in runs(c,.44,.69,sd): edge(c,m,r[0],r[-1],sd,[(-.1,-.6),(-.05,.55),(.25,.95),(.8,1.05),(1.35,.7),(1.8,-.9)],'icem',step=1.0)
        for r in runs(c,.69,.94,sd): fence(c,m,r,sd,tint=(.62,.44,.30))
    for f0,f1,sd in((.19,.24,1),(.29,.33,-1),(.63,.68,1),(.80,.84,-1)):
        for r in runs(c,f0,f1,sd): tires(c,m,r,sd)
    # 氷の 門
    for f,s in((.462,1),(.53,2),(.585,3),(.645,4)):
        i=c.I(f);p,_,_=c.at(i,0,-1);W=ww(c,i)+1.4;m.push(p,c.yaw(i));r2=np.random.default_rng(s)
        for sd in(-1,1):
            for q in range(5): h=[15,11,8,6,4][q]*r2.uniform(.85,1.1);x=sd*(W+[1.4,.2,3.0,.6,3.6][q]);zz=[0,1.9,.9,-2.0,-1.7][q];m.push((x,-1,zz),R=rotZ(sd*(.18 if q else .42))@rotX(r2.uniform(-.12,.12)));m.lathe((0,0,0),[(1.5-.18*q,0),(1.35-.16*q,h*.6),(0,h)],'icem',6);m.pop()
        for q in range(9): x=(q-4)/4*W*.92;m.lathe((x,12.4-abs(q-4)*.32,0),[(0,-1.0-(q%3)*.9),(.34,.2),(.5,1.2),(0,1.9)],'icem',6)
        m.tube([(-W-1.2,8.5,0),(-W*.55,12.2,0),(0,13.3,0),(W*.55,12.2,0),(W+1.2,8.5,0)],.72,'icem',7);m.pop()
    # 村
    for x,z,ry in((18,-24,0),(40,-26,.1),(66,-22,-.2),(-22,-28,.2),(-52,-26,.3),(20,24,3.1),(48,22,3.2),(92,-20,-.3),(118,60,-1.2),(-70,30,1.6),(-68,84,1.4),(-132,60,-1.4),(6,150,1.1),(66,176,2.6),(106,120,-.6),(150,96,-1.9)):
        if free(c,x,z)>7 and g(c,x,z)>-.5: chalet(c,m,x,z,ry,7+(abs(x)%3),8+(abs(z)%3))
    st(c,m,.985,1,4.5,40,8,(.12,.3,.66));st(c,m,.03,1,4.5,24,6,(.8,.16,.12));st(c,m,.50,-1,5,30,6,(.12,.3,.66),roof=False);st(c,m,.86,1,5,24,6,(.42,.2,.6))
    # ロープウェイ
    P=[(-60,-58),(-10,30),(60,140),(100,206),(150,300)];Y=[g(c,*p)+(14 if i not in(0,4) else 9) for i,p in enumerate(P)]
    for (x,z),y in zip(P,Y):
        if free(c,x,z)>2.5:
            yy=g(c,x,z);m.push((x,yy-1,z),.6);[m.tube([(sx*1.6,0,sz*1.6),(sx*.3,y-yy+.6,sz*.3)],.17,'steel',7) for sx in(-1,1) for sz in(-1,1)];[m.box((0,q*(y-yy)/4,0),(3.2*(1-q/5),.12,3.2*(1-q/5)),'steel',.02) for q in(1,2,3)];m.box((0,y-yy+.6,0),(5,.4,.6),'paint',.05,tint=(.8,.15,.1));m.pop();c.solid.append((x,z,3))
    for sd in(-1,1):
        for q in range(4):
            A,B=P[q],P[q+1];dx,dz=B[0]-A[0],B[1]-A[1];l=math.hypot(dx,dz);ox,oz=dz/l*2.2*sd,-dx/l*2.2*sd;pt=lambda t:(A[0]+dx*t+ox,Y[q]+(Y[q+1]-Y[q])*t-4*l/60*t*(1-t)*2.2-.4,A[1]+dz*t+oz);m.tube([pt(t) for t in np.linspace(0,1,16)],.05,'dark',5,cap=False)
            for t in(.25,.6,.9):
                x,y,z=pt(t);m.push((x,y,z),math.atan2(dx,dz));T=[(.8,.12,.1),(.95,.7,.1),(.1,.35,.75)][int(t*10+q)%3];m.box((0,-1.1,0),(.1,1.1,.1),'steel',.02);m.box((0,-3.3,0),(1.9,2.2,2.6),'paint',.35,tint=T);m.box((0,-2.4,0),(1.96,.85,2.2),'window',.1);m.pop()
    # 雪だるま・まつり灯
    for k in range(20):
        i=c.I(.015+k*.048);sd=1 if k%2 else -1;p,nx,nz=c.at(i,sd*(ww(c,i)+2.2))
        if .44<i/c.N<.69 or free(c,p[0],p[2])<1.2: continue
        c.add('snowman',p[0],g(c,p[0],p[2])-.08,p[2],math.atan2(-nx*sd,-nz*sd),rg.uniform(.9,1.3),k%4)
    def fr(x,z,h,d,sl,r):
        if d<3.2 or h<-.4 or sl>.95 or not ok(c,x,z,2): return
        n=float(fbm(x/40,z/40,3,31))
        if r.random()<.30+.55*n+(.2 if d<18 else 0): return('fir',r.uniform(.75,1.5)*(1 if d>10 else .8),.2)
        if r.random()<.05: return('rock'+str(int(r.integers(0,3))),r.uniform(.6,2.4),.3)
    scatter(c,4600,fr,3)
    for k in range(24):
        i=c.I(.02+k/24);sd=1 if k%2 else -1
        if a['nw'][i]!=sd: p,nx,nz=c.at(i,sd*(ww(c,i)+1.7));c.add('banner2',p[0],float(max(p[1],g(c,p[0],p[2]))),p[2],c.yaw(i),1,k%4)
