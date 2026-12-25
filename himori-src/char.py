# 侍・敵の造形（鎧の小札板、着物のしわ、手、面、笠、刀）。束縛姿勢のまま作り、骨の重みを付ける
from blib import *
from skel import *
BI={n:i for i,n in enumerate(N)};PV={k:np.array(v,float) for k,v in POS.items()}
def ss(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def wchain(P,ch,end,bl=.05):
    """骨の列 ch に沿った重み。関節の前後 bl(m) でなめらかに混ぜる"""
    P=np.asarray(P,float);sh=P.shape[:-1];p=P.reshape(-1,3);pts=[PV[c] for c in ch]+[np.array(end,float)];acc=0;best=np.full(len(p),1e9);par=np.zeros(len(p));cum=[0]
    for a,b in zip(pts,pts[1:]):
        d=b-a;L=np.linalg.norm(d);t=(p-a)@d/L/L;tc=np.clip(t,0,1);ds=np.linalg.norm(p-a-d*tc[:,None],axis=1);k=ds<best-1e-9;best=np.where(k,ds,best);par=np.where(k,acc+tc*L,par);acc+=L;cum.append(acc)
    J=np.zeros((len(p),4),int);W=np.zeros((len(p),4));bb=bl if np.ndim(bl) else [bl]*len(ch)
    w=np.zeros((len(p),len(ch)));w[:,0]=1
    for i in range(1,len(ch)):s=ss(cum[i]-bb[i],cum[i]+bb[i],par);w[:,:i]*=(1-s)[:,None];w[:,i]=s
    o=np.argsort(-w,1)[:,:4];J[:,:o.shape[1]]=np.array([BI[c] for c in ch])[o];W[:,:o.shape[1]]=np.take_along_axis(w,o,1);W/=W.sum(1,keepdims=True);return J.reshape(sh+(4,)),W.reshape(sh+(4,))
def one(P,b):n=np.asarray(P).shape[:-1];J=np.zeros(n+(4,),int);J[...,0]=BI[b];W=np.zeros(n+(4,));W[...,0]=1;return J,W
TORSO=lambda P,bl=.06:wchain(P,['hips','spine','chest','neck','head'],PV['head']+[0,.2,0],[0,.06,.08,.03,.04])
def ridge(P,f,s,o=3):
    r=0;a=1
    for i in range(o):r=r+a*(1-2*np.abs(vnoise(P,f,s+i*7)));a*=.5;f*=2
    return r/1.75
def limb(m,path,rad,mat,wf,fold=.012,k=40,n=46,seed=0,sx=1,joint=None,flare=None,sag=0,uvs=1,front=None):
    """袖・袴など：しわの入った筒"""
    path=np.asarray(path,float);tt=np.linspace(0,1,len(path));t=np.linspace(0,1,n);c=np.stack([np.interp(t,tt,path[:,i]) for i in range(3)],1)
    for _ in range(3):c[1:-1]=(c[:-2]+c[1:-1]*2+c[2:])/4
    r=np.interp(t,np.linspace(0,1,len(rad)),rad);T,X,Y=frames(c,(0,0,1));a=np.linspace(0,2*np.pi,k);L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))])
    A=np.broadcast_to(a[None],(n,k));LL=np.broadcast_to(L[:,None],(n,k));q=np.stack([np.cos(A)*1.4+LL*1.2,np.sin(A)*1.4,LL*2.2],-1)
    d=ridge(q,1.5,seed,3)*fold+fbm(np.stack([np.cos(A)*3,np.sin(A)*3,LL*2+0*A],-1),1,2,seed+3)*fold*.9
    if joint is not None:
        for j,w,amp in joint:g=np.exp(-((LL-j*L[-1])/w)**2);d=d+g*amp*np.sin((LL+.018*np.sin(A+seed))*2*np.pi/.038)*(.6+.4*np.cos(A-1.5))
    if sag:g=ss(.62,.95,t)[:,None];d=d+g*sag*ridge(np.stack([A*.7,LL*16,0*A],-1),1,seed+8,2)
    R=(r[:,None]+d);sy=1;P=c[:,None]+X[:,None]*(np.cos(A)*R*sx)[...,None]+Y[:,None]*(np.sin(A)*R*sy)[...,None];P[:,-1]=P[:,0]
    J,W=wf(P);UV=np.stack([A*r.mean()*1.0,LL],-1)*uvs;surf(m,P,mat,UV=UV,J=J,W=W,flip=True);return P
def sheet(m,f,nu,nv,mat,wf,th=.006,uvn=None,flip=False,**kw):
    u=np.linspace(0,1,nu);v=np.linspace(0,1,nv);P=np.array([[f(a,b) for b in v] for a in u],float);J,W=wf(P)
    if uvn:UV=np.stack(np.meshgrid(u*uvn[0],v*uvn[1],indexing='ij'),-1)+[float(rng.integers(5)),0]
    else:UV=None
    surf(m,P,mat,UV=UV,double=th,flip=flip,J=J,W=W,back=False,**kw);return P
def lame(m,ce,ax,ay,a0,a1,y0,y1,out0,out1,wf,mat='lace',n=26,th=.007,rim=True):
    """小札板1段：楕円の帯。y0上端→y1下端、out は外への開き"""
    def f(u,v):
        a=a0+(a1-a0)*u;o=out0+(out1-out0)*v+.006*math.sin(v*math.pi);return [ce[0]+math.sin(a)*(ax+o),y0+(y1-y0)*v,ce[2]+math.cos(a)*(ay+o)]
    w=abs(a1-a0)*(ax+ay)/2;sheet(m,f,n,5,mat,wf,th,(w/.05,1),flip=a1>a0)
def flat(m,o,X,Y,Z,w0,w1,h,curve,mat,wf,uvn=None,th=.007,nu=12,nv=5,edge=0):
    """四角い板（袖・草摺の1段）：X 横、Y 下、Z 外。w0→w1 幅、curve 反り"""
    o,X,Y,Z=[np.array(q,float) for q in(o,X,Y,Z)]
    def f(u,v):s=(u-.5)*2;w=(w0+(w1-w0)*v)/2;return o+X*s*w+Y*h*v+Z*(-curve*s*s+.005*math.sin(v*3.14))
    fl=np.dot(np.cross(X,Y),Z)<0;return sheet(m,f,nu,nv,mat,wf,th,uvn or ((w0+w1)/2/.05,1),flip=fl)
def cord(m,pts,r,mat,wf,k=6,n=None):
    p=np.asarray(pts,float)
    if n:
        from scipy.interpolate import CubicSpline
        p=CubicSpline(np.arange(len(p)),p)(np.linspace(0,len(p)-1,n))
    if not np.isscalar(r):r=np.interp(np.linspace(0,1,len(p)),np.linspace(0,1,len(r)),r)
    q=M();tube(q,p,r,mat,k=k);q.fin();J,W=wf(q.P);q.j=[J];q.w=[W];app(m,q)
def app(m,q):
    q.fin();m.p.append(q.P);m.n.append(q.N);m.uv.append(q.UV);m.c.append(q.C);m.j.append(q.JJ);m.w.append(q.WW)
    for k,F in q.FF.items():m.f.setdefault(k,[]).append(F+m.k)
    m.k+=len(q.P)
def rig(q,wf):q.fin();J,W=wf(q.P);q.j=[J];q.w=[W];return q
def voxel(caps,vox,smooth=4):
    """カプセルの集まり→ひとかたまりの有機的な形（手など）。caps=[(a,b,ra,rb)]"""
    import bpy
    q=M()
    for a,b,ra,rb in caps:
        a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);t=np.concatenate([-np.cos(np.linspace(0,np.pi/2,5))*ra/L,np.linspace(0,1,4)[1:-1],1+np.sin(np.linspace(0,np.pi/2,5))*rb/L]);
        r=[ra*math.sin(x)+1e-4 for x in np.linspace(0,np.pi/2,5)]+list(ra+(rb-ra)*np.linspace(0,1,4)[1:-1])+[rb*math.cos(x)+1e-4 for x in np.linspace(0,np.pi/2,5)];tube(q,a+(b-a)*t[:,None],np.array(r),'x',k=14)
    o=to_bl(q,'v');md=o.modifiers.new('r','REMESH');md.mode='VOXEL';md.voxel_size=vox;sm=o.modifiers.new('s','SMOOTH');sm.iterations=smooth;sm.factor=.5;dc=o.modifiers.new('d','DECIMATE');dc.ratio=.24
    dg=bpy.context.evaluated_depsgraph_get();me=o.evaluated_get(dg).to_mesh();P=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3)[:,[0,2,1]]*[1,1,-1];me.calc_loop_triangles();F=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('vertices',F);bpy.data.objects.remove(o);return P,F.reshape(-1,3)
def hand(m,s,mat='skin',cloth='cloth1',plate='lacq'):
    """にぎり手。親指側(+Z)へ柄が抜ける"""
    x=1 if s=='L' else -1;w=PV['hand'+s];d=np.array([x*math.sqrt(.5),-math.sqrt(.5),0]);g=np.array([0,0,1.]);i=np.cross(g,d)*x;i=i if i[0]*x<0 else -i # i=手のひら側（内）
    T=lambda a,b,c:w+d*a+g*b+i*c
    C=[(T(-.03,0,0),T(.02,0,0),.027,.028),(T(.02,-.022,-.004),T(.085,-.028,-.008),.018,.017),(T(.02,-.004,-.004),T(.09,-.008,-.010),.019,.017),(T(.02,.014,-.004),T(.088,.014,-.009),.019,.017),(T(.02,.026,-.002),T(.08,.034,-.006),.018,.016)]
    for k in range(4):
        b=.036-.0215*k;L=[.95,1.02,.98,.85][k];p=[T(.086,b,-.008),T(.086+.034*L,b*.98,.006),T(.108,b*.95,.036*L),T(.082,b*.93,.042*L),T(.070,b*.92,.030)]
        for a,q,r in zip(p,p[1:],(.0115,.0108,.010,.0092)):C.append((a,q,r,r*.94))
    C+=[(T(.022,.026,.006),T(.05,.052,.022),.017,.0135),(T(.05,.052,.022),T(.082,.047,.040),.0128,.011),(T(.082,.047,.040),T(.103,.032,.046),.011,.009)]
    P,F=voxel(C,.0042,5);J,W=one(P,'hand'+s);N_=normals(P,F);UV=np.stack([P@d,P@g+P@i*.7],1);m.add(P,F,UV,mat,N=N_,J=J,W=W)
    wf=lambda P:one(P,'hand'+s)
    # 手甲
    def f(u,v):a=(u-.5)*1.9;r=.034;return T(-.035+v*.125,math.sin(a)*r*1.35*(1-.18*v),-math.cos(a)*r*.92+.004)
    sheet(m,f,12,8,plate,wf,.004,flip=(x<0));
    for v in(-.02,.05):cord(m,[T(v,math.sin(a)*.036,-math.cos(a)*.032) for a in np.linspace(0,6.28,15)],.0032,'cord',wf,k=5)
def head(m,skin='skin',mask=True,menpo=None,eyes=True,beard=False,brow=False):
    c=np.array([0,1.665,.018]);nu,nv=52,44;u=np.linspace(-np.pi,np.pi,nu);v=np.linspace(.02,np.pi-.02,nv);U,V=np.meshgrid(u,v,indexing='ij')
    S=np.stack([np.sin(V)*np.sin(U),np.cos(V),np.sin(V)*np.cos(U)],-1);P=S*[.076,.112,.095];x,y,z=[P[...,i].copy() for i in range(3)];G=lambda cx,cy,sx,sy:np.exp(-((np.abs(x)-cx)/sx)**2-((y-cy)/sy)**2)*(z>0)
    zz=G(0,-.018,.011,.022)*.020+G(0,-.032,.013,.010)*.013+G(.0,.012,.010,.03)*.007;zz=zz+G(.028,.022,.024,.008)*.0075-G(.031,.004,.015,.011)*.0125+G(.046,-.018,.02,.018)*.006+G(0,-.055,.022,.006)*.006+G(0,-.066,.02,.006)*.007-G(0,-.0605,.024,.0022)*.004+G(0,-.09,.02,.014)*.012-G(.05,-.055,.018,.02)*.007
    P[...,2]+=zz;jaw=ss(-.03,-.10,y);P[...,0]*=1-.22*jaw;P[...,2]-=(z<0)*jaw*.03
    P=P+c;J,W=wchain(P,['neck','head'],PV['head']+[0,.2,0],.03);surf(m,P,skin,UV=np.stack([U*.09,V*.11],-1),flip=True,J=J,W=W)
    if eyes:
        for s in(-1,1):
            q=M();stub=[(.0,-.0125)]+[(.0125*math.cos(a),.0125*math.sin(a)) for a in np.linspace(-1.4,1.4,9)]+[(0,.0125)];lathe(q,stub,'eye',k=16);app(m,rig(M().merge(q,t=c+[s*.030,.004,.0775]),lambda P:one(P,'head')))
            q=M();lathe(q,[(0,-.0070)]+[(.0070*math.cos(a),.0070*math.sin(a)) for a in np.linspace(-1.3,1.3,7)]+[(0,.0070)],'hair',k=12);app(m,rig(M().merge(q,t=c+[s*.0295,.0035,.0845]),HD)) # 黒目
            if brow:
                for i in range(26):w=i/25;p=c+np.array([s*(.013+.036*w),.0215+.010*w-.012*w*w,.0985-.020*w*w]);cord(m,[p,p+[s*.006,.0035*(1-w),.003],p+[s*.012,.001-.003*w,.001-.004*w]],[.0017,.0015,.0004],'hair',HD,k=3)
            for up in(0,1):sheet(m,lambda a,b:c+[s*.030+(a-.5)*.031,.004+(1 if up else -1)*(.0128-(.0022 if up else 0)-b*(.0075 if up else .0065)-abs(a-.5)**2*.022),.0815+.0095*math.cos((a-.5)*2.6)-.002*(1-b)],8,4,skin,lambda P:one(P,'head'),.0015,flip=bool(up))
    # 首・耳
    limb(m,[[0,1.42,-.03],[0,1.5,-.026],[0,1.60,-.01]],[.066,.058,.06],skin,TORSO,fold=0,k=24,n=8)
    for s in(-1,1):
        q=M();stones_like(q,[.008,.030,.018]);app(m,rig(M().merge(q,t=c+[s*.077,0,-.008]),lambda P:one(P,'head')));[k.append(k.pop()) for k in[]]
        m.f.setdefault(skin,[]).extend(m.f.pop('ear',[]))
def stones_like(q,r):
    u=np.linspace(0,6.2832,13);v=np.linspace(0,np.pi,9);S=np.array([[[math.sin(b)*math.cos(a),math.cos(b),math.sin(b)*math.sin(a)] for b in v] for a in u]);surf(q,S*r,'ear')
HD=lambda P:one(P,'head')
def menpo(m,oni=False,mat='lacq'):
    c=np.array([0,1.665,.018])
    def f(u,v):
        a=(u-.5)*2.7;y=-.012-.105*v+.010*math.cos(a*2)*(1-v);r=.088-.012*v;w=.083-.016*v;p=np.array([math.sin(a)*w,y,math.cos(a)*(r+.018)+.004]);x=p[0]
        g=lambda cx,cy,sx,sy:math.exp(-((abs(x)-cx)/sx)**2-((y-cy)/sy)**2)*(p[2]>0)
        p[2]+=g(0,-.030,.013,.02)*.024+g(.03,-.045,.02,.012)*.009-g(0,-.064,.028,.005)*.012+g(0,-.09,.02,.014)*.014
        if oni:p[2]+=g(.022,-.052,.012,.01)*.012;p[1]+=g(.05,-.02,.02,.02)*.014
        return c+p
    sheet(m,f,40,26,mat,HD,.004,flip=True)
    if oni:
        for s in(-1,1):
            for k,(x,l,d) in enumerate(((.022,.024,1),(.013,.016,-1))):cord(m,[c+[s*x,-.062,.112],c+[s*x*1.05,-.062+d*l*.6,.121],c+[s*x*1.1,-.062+d*l,.117]],[.0045,.003,.0006],'bone',HD,k=6)
        g=np.random.default_rng(3)
        for i in range(80):
            a=g.uniform(-1,1);p=c+[math.sin(a)*.03,-.095,.10+math.cos(a)*.012];cord(m,[p,p+[g.normal(0,.01),-.04,.012],p+[g.normal(0,.02),-.10,.006]],[.0014,.001,.0004],'whair',HD,k=3)
    for i in range(3):lame(m,[0,0,-.01],.076,.090,-1.25,1.25,1.555-i*.030,1.52-i*.030,.0+i*.007,.012+i*.007,lambda P:wchain(P,['neck','head'],PV['head']+[0,.2,0],.03),n=20,th=.004)
    for s in(-1,1):cord(m,[c+[s*.078,-.035,.045],c+[s*.086,.0,0],c+[s*.07,.03,-.07],c+[0,.03,-.104]],.003,'cord',HD,k=5,n=12)
def hair_top(m,knot=True,seed=1,mat='hair',long=False):
    c=np.array([0,1.665,.018]);g=np.random.default_rng(seed)
    # 生えぎわ：額は まん中が すこし下がり、こめかみで上がり、もみあげへ 下りる
    def edge(a):t=abs(((a+math.pi)%6.2832)-math.pi);e=1.17+.05*math.exp(-(t/.22)**2)-.05*math.exp(-((t-.62)/.2)**2);w=float(ss(.95,1.35,t));return e*(1-w)+1.95*w+.016*math.sin(a*23+seed)+.010*math.sin(a*41)
    S=lambda a,b,r=1.:c+np.array([math.sin(b)*math.sin(a)*.0785,math.cos(b)*.1150,math.sin(b)*math.cos(a)*.0975-.001])*r
    sheet(m,lambda u,v:S((u-.5)*6.2832,max(.001,v*edge((u-.5)*6.2832))),56,14,mat,HD,.002,flip=True)
    k0=np.array([0,.80,-.60]);k0/=np.linalg.norm(k0) # とかした髪：頭の丸みに そって、結び目（後ろの上）へ 集まる
    N=(110 if long else 230) if knot else 90 # 笠で 隠れる人は 少なく
    for i in range(N):
        a=(i+g.uniform(-.4,.4))/N*6.2832*(1 if i%3 else 5.03);b=edge(a)*(g.uniform(.99,1.05) if i%3 else g.uniform(.35,.95))
        d0=np.array([math.sin(b)*math.sin(a),math.cos(b),math.sin(b)*math.cos(a)]);om=math.acos(float(np.clip(d0@k0,-1,1)));L=1. if knot else g.uniform(.6,.9);lift=g.uniform(1.008,1.030);sw=g.normal(0,.05);pts=[]
        for t in np.linspace(0,L,7):
            d=(math.sin((1-t)*om)*d0+math.sin(t*om)*k0)/max(1e-4,math.sin(om));d=nrm(d+np.array([sw*math.sin(t*3.14),0,0]));pts.append(c+np.array([d[0]*.0785,d[1]*.1150,d[2]*.0975-.001])*(1.0+(lift-1)*min(1,t*5+.25)))
        w=g.uniform(.0017,.0031);cord(m,pts,[w*.25,w,w,w*.8],mat,HD,k=3,n=8)
    k=c+[0,.09,-.078]
    if knot:
        if long: # 笠の下から見える 後ろの束：太い芯を たばね、先は ばらけて細くなる。うなじには おくれ毛
            for i in range(150):
                e=g.normal(0,1,3)*(.55 if i<70 else 1.);L=g.uniform(.30,.47);sw=.012*math.sin(i*.7);w=g.uniform(.0026,.0048);cord(m,[k+e*.006,k+[0,.035,-.03]+e*.010,k+[e[0]*.013,-.03,-.082+e[2]*.010],k+[e[0]*.021+sw*.5,-.03-L*.45,-.098+e[2]*.012],k+[e[0]*.017+sw,-.03-L*.8,-.092+e[2]*.012],k+[e[0]*.012+sw*1.6,-.03-L,-.084+e[2]*.012]],[w*.7,w,w,w,w*.7,.0004],mat,lambda P:wchain(P,['chest','neck','head'],PV['head']+[0,.2,0],.05),k=3,n=10)
            for i in range(70):
                a=math.pi+g.uniform(-1.15,1.15);b=edge(a)*g.uniform(.93,1.0);p=S(a,b,1.012);cord(m,[p,p+[0,-.014,-.003],p+[g.normal(0,.004),-g.uniform(.022,.05),g.uniform(-.002,.008)]],[.0016,.0011,.0002],mat,HD,k=3,n=5)
        for i in range(0 if long else 60):
            e=g.normal(0,1,3);L=.11;cord(m,[k+e*.006,k+[0,.035,-.03]+e*.009,k+[0,-.02 if long else .03,-.085]+e*.014,k+[0,-L,-.10 if long else -.13]+e*(.03 if long else .02)],[.003,.004,.0035,.001],mat,HD if not long else lambda P:wchain(P,['chest','neck','head'],PV['head']+[0,.2,0],.05),k=3,n=9)
        for q in range(3):cord(m,[k+[math.cos(a)*.015,.012+q*.006,-.008+math.sin(a)*.015] for a in np.linspace(0,6.28,11)],.0035,'cord',HD,k=5)
    for i in range(46):
        if g.random()<(1 if long else .8): # 前髪は わきへ流し、目もとを あける
            a=g.uniform(.42,1.35)*(1 if g.random()<.62 else -1);sg=np.sign(a);p=c+np.array([math.sin(a)*.079,.055,math.cos(a)*.094]);cord(m,[p,p+[sg*.010+g.normal(0,.004),-.035,.012],p+[sg*.016+g.normal(0,.008),-.085,-.004]],[.0013,.0010,.0003],mat,HD,k=3);continue
        a=g.uniform(-1.3,1.3);p=c+np.array([math.sin(a)*.078,.055,math.cos(a)*.092]);cord(m,[p,p+[g.normal(0,.014),-.035,.016],p+[g.normal(0,.03),-.09,.012]],[.0012,.0009,.0003],mat,HD,k=3)
def kasa(m):
    """菅笠"""
    c=np.array([0,1.735,-.005]);R0=.305;n=26;t=np.linspace(0,1,n);q=M();pr=[(R0*x+.002,.150*(1-x**1.12)+.004*math.cos(x*60)*(x>.05)) for x in t]
    lathe(q,pr[::-1],'straw',k=64,noise=.006);q2=M();lathe(q2,[(a,b-.007) for a,b in pr],'straw',k=48);q.merge(q2);g=np.random.default_rng(5)
    for a in np.linspace(0,2*np.pi,17)[:-1]:tube(q,[[math.sin(a)*R0*x,.150*(1-x**1.12)+.0045,math.cos(a)*R0*x] for x in np.linspace(.04,1,9)],.0022,'straw',k=4)
    k=1500;a=g.uniform(0,6.2832,k);r=R0*g.uniform(.80,1.0,k);o=np.stack([np.sin(a),0*a,np.cos(a)],1);b=o*r[:,None]+np.stack([0*a,.150*(1-(r/R0)**1.12)+.004,0*a],1);l=g.uniform(.015,.06,k)[:,None];tn=np.stack([np.cos(a),0*a,-np.sin(a)],1);dd=o*l+tn*g.normal(0,.012,(k,1))-np.array([0,1,0])*l*.52+[0,.004,0];w=tn*.0011
    q.add(np.stack([b-w,b+w,b+dd],1).reshape(-1,3),np.vstack([np.arange(k*3).reshape(-1,3),np.arange(k*3).reshape(-1,3)[:,::-1]]),np.repeat(g.random((k,2)),3,0),'straw',N=np.repeat(nrm(o+[0,1.2,0]),3,0),rnd=.5)
    R=rot([1,0,0],.10);app(m,rig(M().merge(q,R,c),HD))
    for s in(-1,1):cord(m,[c+[s*.10,.045,.02],c+[s*.088,-.05,.055],c+[s*.055,-.17,.075],c+[0,-.19,.082]],.004,'cord',HD,k=6,n=16)
def jingasa(m,mat='lacq'):
    c=np.array([0,1.70,.01]);q=M();pr=[(.0,.115),(.05,.108),(.11,.080),(.165,.035),(.205,.0),(.208,-.004)];lathe(q,pr[::-1],mat,k=40,edge=.1);lathe(q,[(a*.97,b-.008) for a,b in pr],'leather',k=40);app(m,rig(M().merge(q,rot([1,0,0],.07),c),HD))
    cord(m,[c+[math.sin(a)*.209,-.004-.0,math.cos(a)*.209+.0] for a in np.linspace(0,6.283,41)],.004,mat,HD,k=5)
    for s in(-1,1):cord(m,[c+[s*.10,.02,.02],c+[s*.084,-.04,.045],c+[s*.05,-.135,.07],c+[0,-.15,.075]],.0035,'cord',HD,k=5,n=14)
def kabuto(m,horn=True):
    c=np.array([0,1.69,.005]);q=M();nr=32;pr=[(.112*math.sin(b),.128*math.cos(b)) for b in np.linspace(.05,1.62,14)]
    lathe(q,pr[::-1],'lacq',k=64,edge=.1)
    for i in range(nr):a=i/nr*6.2832;tube(q,[[math.sin(a)*.114*math.sin(b),.130*math.cos(b),math.cos(a)*.114*math.sin(b)] for b in np.linspace(.12,1.6,9)],.0024,'metal' if i%4==0 else 'lacq',k=4)
    lathe(q,[(.03,.122),(.032,.130),(.024,.137),(.014,.140),(.010,.134)],'gold',k=20)
    lathe(q,[(.114,-.012),(.119,-.006),(.119,.010),(.115,.014)],'gold',k=48);app(m,rig(M().merge(q,None,c),HD))
    sheet(m,lambda u,v:c+[math.sin((u-.5)*2.3)*(.117+.045*v),-.002-.030*v,math.cos((u-.5)*2.3)*(.119+.062*v)],24,6,'lacq',HD,.004,flip=True) # 眉庇
    for i in range(5):lame(m,[0,0,.0],.118,.12,1.05,2*np.pi-1.05,1.682-i*.036,1.640-i*.036,.004+i*.017,.026+i*.019,HD,n=44,th=.005)
    for s in(-1,1):sheet(m,lambda u,v:c+[s*(.118+.055*u+.02*v),-.012-.055*v+.02*u,.062-.01*u+.045*v*(1-u)],8,6,'lace',HD,.005,(2,1),flip=s>0)
    if horn:
        for s in(-1,1):
            t=np.linspace(0,1,22);p=np.stack([s*(.018+.15*np.sin(t*1.75)),.045+.34*t**1.15,.128-.05*t+.03*np.sin(t*3)],1)+c;w=.021*(1-t**2.2)+.001;fr=nrm(np.gradient(p,axis=0));sd=nrm(np.cross(fr,[0,0,1]));P=np.stack([p-sd*w[:,None],p+[0,0,.006],p+sd*w[:,None]],1);J,W=HD(P);surf(m,P,'gold',double=.004,flip=False,J=J,W=W,edge=np.tile([1,0,1],22))
        q=M();lathe(q,[(0,0),(.030,0),(.032,.005),(.022,.010),(.0,.013)],'gold',k=28);app(m,rig(M().merge(q,rot([1,0,0],1.45),c+[0,.052,.122]),HD))
    g=np.random.default_rng(8)
    for i in range(260):a=g.uniform(1.0,5.28);p=c+[math.sin(a)*.10,-.01,math.cos(a)*.10-.0];L=g.uniform(.22,.42);o=np.array([math.sin(a),0,math.cos(a)]);cord(m,[p,p+o*.055+[0,-.09,0],p+o*.075+[g.normal(0,.02),-L,g.normal(0,.02)]],[.0022,.002,.0005],'whair',lambda P:wchain(P,['chest','neck','head'],PV['head']+[0,.2,0],.06),k=3)
def legs(m,o):
    H='cloth2'
    for s in'LR':
        x=1 if s=='L' else -1;t,k,f,to=[PV[a+s] for a in('thigh','shin','foot','toe')];wf=lambda P,s=s:wchain(P,['hips','thigh'+s,'shin'+s,'foot'+s],PV['toe'+s],[0,.09,.07,.03]);b=o.get('bulk',1)
        limb(m,[[x*.085,.97,-.005],t+[x*.012,-.06,0],(t+k)/2+[x*.014,0,-.004],k+[x*.004,.02,.008],k+[0,-.10,-.008],k+[0,-.17,-.014]],np.array([.118,.128,.128,.112,.100,.066])*b,H,wf,fold=.015,seed=3+x,joint=[(.62,.07,.004)],sag=.016,n=60,k=48)
        # 脚絆・すね当て
        limb(m,[k+[0,-.13,-.012],(k+f)/2+[0,-.02,-.014],f+[0,.03,.0]],[.062,.055,.043],'wrap',wf,fold=.0025,k=26,n=34,seed=9)
        if o.get('suneate',1):
            for i in range(5):
                a=(i-2)*.42;p0=k+[0,-.085,-.006];p1=f+[0,.055,.004];d=np.array([math.sin(a+x*.12),0,math.cos(a+x*.12)])
                sheet(m,lambda u,v:(p0+(p1-p0)*v)+d*(.074-.020*v+.004*math.sin(v*3.1))+np.cross([0,1,0],d)*(u-.5)*(.027-.006*v),4,8,'lacq',wf,.004,flip=True,edge=.35)
            for v in(.12,.5,.88):p=(k+[0,-.085,-.006])*(1-v)+(f+[0,.055,.004])*v;r=.077-.020*v;cord(m,[p+[math.sin(a)*r,.0,math.cos(a)*r] for a in np.linspace(0,6.283,21)],.004,'cord',wf,k=5)
            sheet(m,lambda u,v:k+[math.sin((u-.5)*2)*.108*b,.05-.12*v,math.cos((u-.5)*2)*.128*b+.012*math.sin(v*3.14)],12,8,'lace',lambda P:one(P,'shin'+s),.006,(4,1.),flip=True)
        # 足（足袋）と草鞋
        n=20;kk=18;Z=np.linspace(-.062,.185,n);P=[]
        for i,z in enumerate(Z):
            u=i/(n-1);w=.034+.013*ss(.25,.78,u)-.030*ss(.86,1.,u)-.02*(1-ss(0,.1,u));h=.092*(1-ss(.18,.72,u))+.040-.020*ss(.7,1,u)-.03*(1-ss(0,.09,u));ring=[]
            for j in range(kk):a=j/(kk-1)*2*np.pi;yy=math.sin(a);ring.append([x*.010*ss(.4,1,u)+math.cos(a)*w*(1 if yy<0 else 1-.45*(h>.07)*max(0,yy)),(max(0,yy)**.85*h if yy>0 else yy*.012)+.014,z])
            P.append(ring)
        P=np.array(P)+[f[0],0,f[2]+.012];wt=lambda P:wchain(P,['shin'+s,'foot'+s,'toe'+s],PV['toe'+s]+[0,0,.09],[0,.03,.03]);J,W=wt(P);surf(m,P,'tabi',J=J,W=W,flip=True);[surf(m,np.stack([P[e],np.tile(P[e].mean(0),(kk,1))],1),'tabi',J=np.stack([J[e]]*2,1),W=np.stack([W[e]]*2,1),flip=e==0) for e in(0,-1)]
        sheet(m,lambda u,v:np.array([f[0]+x*.010*ss(.4,1,u)+(v-.5)*2*(.040+.012*ss(.25,.75,u)-.022*ss(.88,1,u)-.012*(1-ss(0,.08,u))),.002+.003*math.sin(u*70),f[2]-.058+u*.262]),40,6,'straw',wt,.013,flip=False)
        for z,h,w in((-.01,.10,.040),(.045,.082,.046),(.10,.055,.050)):cord(m,[[f[0]+math.cos(a)*w,.008+max(0,math.sin(a))*h,f[2]+z+.012] for a in np.linspace(-.1,3.25,15)],.004,'straw',wt,k=5)
        cord(m,[[f[0]+math.sin(a)*.046,.098+.004*math.sin(a*2),f[2]+math.cos(a)*.050] for a in np.linspace(0,6.283,19)],.0045,'straw',wt,k=5)
    # 腰まわり
    def f(u,v):
        a=(u-.5)*2*np.pi;y=1.055-.17*v;p=np.array([math.sin(a),0,math.cos(a)]);r=np.array([.158+.052*v**.8,1,.122+.045*v**.8]);d=.007*math.sin(a*17+math.sin(a*3)*2)*v+.004*math.sin(a*31);return p*(r+d)+[0,y,-.004]
    sheet(m,f,90,12,H,lambda P:wchain(P,['hips','spine'],PV['chest'],.05),.004,flip=True)
def torso(m,o):
    a=np.linspace(-np.pi,np.pi,72);ys=np.array([1.0,1.05,1.12,1.2,1.28,1.36,1.41,1.445,1.47,1.49]);wx=np.array([.158,.150,.152,.162,.172,.176,.160,.118,.078,.064])*o.get('bulk',1);wz=np.array([.122,.116,.118,.126,.132,.126,.112,.092,.074,.064])*o.get('bulk',1);yy=np.linspace(1.0,1.49,34);X=np.interp(yy,ys,wx);Z=np.interp(yy,ys,wz)
    P=np.zeros((72,34,3));A=a[:,None];q=np.stack([np.sin(A)*1.5+0*yy,yy[None]*3+0*A,np.cos(A)*1.5+0*yy],-1);d=ridge(q,1.7,4)*.010;P[...,0]=np.sin(A)*(X+d);P[...,1]=yy;P[...,2]=np.cos(A)*(Z+d)-.018*ss(1.0,1.3,yy);P[-1]=P[0]
    J,W=TORSO(P);surf(m,P,o.get('torso','cloth1'),flip=False,UV=np.stack([A*.16+0*yy,yy[None]+0*A],-1),J=J,W=W)
    # えり（左前）。鎧の下では胸元だけ
    from scipy.interpolate import CubicSpline
    arm=o.get('sode') is not None
    for s,off in((-1,.002),(1,.009)):
        pts=[[0,1.478,-.112],[s*.062,1.482,-.075],[s*.082,1.462,-.005],[s*.066,1.402,.078],[s*.022,1.300,.120],[-s*.045,1.19,.126],[-s*.095,1.08,.106]];e=(4.6 if s<0 else 6) if not arm else 3.4
        c=CubicSpline(np.arange(7),pts)(np.linspace(0,e,44));t=nrm(np.gradient(c,axis=0));o_=nrm((c-[0,0,-.02])*[1,0,1]);o_[:,1]=.35*np.clip((c[:,1]-1.33)*8,0,1);o_=nrm(o_-t*np.sum(o_*t,1,keepdims=True));w=nrm(np.cross(t,o_));b=0 if arm else .010*o.get('bulk',1);Q=np.stack([c+w*(v-.5)*.046+o_*(off+b+.007*math.sin(v*3.14)) for v in np.linspace(0,1,6)],1);J,W=TORSO(Q);surf(m,Q,'collar',double=.004,J=J,W=W,flip=True,back=False)
def arms(m,o,sides='LR'):
    b=o.get('bulk',1)
    for s in'LR':
        x=1 if s=='L' else -1;a,f,h=[PV[k+s] for k in('arm','fore','hand')];d=nrm(h-a);wf=lambda P,s=s:wchain(P,['chest','clav'+s,'arm'+s,'fore'+s,'hand'+s],h+d*.1,[0,.03,.055,.055,.02])
        limb(m,[[x*.050,1.440,-.022],[x*.105,1.437,-.022],[x*.155,1.424,-.02],a+d*.075,a+d*.17,f,f+d*.035],np.array([.040,.054,.062,.064,.064,.069,.074])*b,o.get('sleeve','cloth1'),wf,fold=.0075,seed=20+x,joint=[(.30,.05,.0035),(.93,.07,.0045)],sag=.007,n=54,k=40)
        if o.get('sode') is None: # 着物の そでつけの縫い目
            q=a+d*.055;up=nrm(np.cross(d,[0,0,1.]))*x;up=up if up[1]>0 else -up;cord(m,[q+(up*math.cos(k)+np.array([0,0,1.])*math.sin(k))*.0665*b for k in np.linspace(0,6.283,25)],.0016,o.get('sleeve','cloth1'),wf,k=4)
        limb(m,[f-d*.05,f+d*.05,f+d*.14,h-d*.005],np.array([.058,.056,.047,.036])*b,'mail' if o.get('kote',1) else 'wrap',wf,fold=.003,seed=31,n=36,k=30)
        if o.get('kote',1):
            g=np.array([0,0,1.]);up=np.cross(d,g)*x;up=up if up[1]>0 or up[0]*x>0 else -up
            for i in range(5):
                an=(i-2)*.44;q=up*math.cos(an)+g*math.sin(an)*1;sheet(m,lambda u,v:f+d*(.045+.175*v)+q*(.063-.016*v+.002*math.sin(v*3.1))*b+np.cross(d,q)*(u-.5)*(.023-.006*v),4,7,'lacq',wf,.004,flip=False,edge=.35)
            q=M();lathe(q,[(0,.013),(.018,.011),(.032,.005),(.036,0)][::-1],'lacq',k=20,edge=.3);z=up;xx=nrm(np.cross(z,g));Rm=np.stack([xx,z,np.cross(xx,z)],1);app(m,rig(M().merge(q,Rm,f+up*.062*b),lambda P:one(P,'fore'+s)))
            for v in(.055,.13,.205):r=.066-.018*(v/.2);cord(m,[f+d*v+(up*math.cos(k)+g*math.sin(k))*r*b for k in np.linspace(0,6.283,19)],.0034,'cord',wf,k=5)
        hand(m,s,plate='lacq' if o.get('kote',1) else 'leather')
def do_(m,o):
    """胴・草摺・袖"""
    T_=lambda P:wchain(P,['hips','spine','chest'],PV['neck'],[0,.05,.06]);c=[0,0,-.012]
    for i in range(6):
        y=1.255-i*.047;k=1-.055*math.sin(i/5*1.9);lame(m,c,.176*k,.142*k,-np.pi,np.pi,y,y-.057,0,.010,T_,n=64,th=.006)
    for sg,ang in((1,1.0),(-1,1.12)):
        for i in range(3):an=ang*(1-.12*i);m0=0 if sg>0 else np.pi;lame(m,c,.172-.004*i,.140-.008*i,m0-an,m0+an,1.293+i*.044,1.243+i*.044,.0,.011,T_,mat='lace' if i<2 else 'lacq',n=30,th=.006)
    lame(m,c,.166,.128,-.72,.72,1.402,1.374,-.004,.008,T_,mat='lacq',n=24,th=.007)
    for s in(-1,1):sheet(m,lambda u,v:np.array([s*(.082+.034*v),1.385+.085*math.sin(u*3.1416)**.7,.118-.262*u]),18,5,'leather',lambda P:wchain(P,['spine','chest'],PV['neck'],.05),.012,flip=s>0)
    # 総角（背中の飾り結び）
    y0=1.37;z=-.166;wf=lambda P:one(P,'chest')
    for s in(-1,1):cord(m,[[0,y0,z],[s*.045,y0+.030,z-.004],[s*.062,y0-.002,z-.004],[s*.03,y0-.018,z-.006],[0,y0-.004,z-.010]],.0055,'cord',wf,k=7,n=26);cord(m,[[0,y0-.005,z-.006],[s*.016,y0-.07,z-.014],[s*.024,y0-.16,z-.012]],.0055,'cord',wf,k=7,n=12);[cord(m,[[s*.024+math.cos(q)*.005,y0-.16,z-.012+math.sin(q)*.005],[s*.026+math.cos(q)*.012,y0-.225,z-.012+math.sin(q)*.012]],[.003,.002],'cord',wf,k=4) for q in np.linspace(0,6,14)]
    n=o.get('kus',5)
    for b,o0,X,Z,w in(('kusF',[-.088,.975,.142],[1,0,0],[0,0,1],.145),('kusF',[.088,.975,.142],[1,0,0],[0,0,1],.145),('kusB',[-.088,.975,-.164],[1,0,0],[0,0,-1],.145),('kusB',[.088,.975,-.164],[1,0,0],[0,0,-1],.145),('kusL',[.192,.975,-.012],[0,0,1],[1,0,0],.20),('kusR',[-.192,.975,-.012],[0,0,1],[-1,0,0],.20)):
        X=nrm(np.array(X,float)+np.array([0,0,-.35*np.sign(o0[0])*np.sign(Z[2])]) if Z[2] else X);Z=np.array(Z,float)
        for i in range(n):flat(m,np.array(o0)+Z*(.004+.010*i)+[0,-.047*i,0],X,[0,-1,0],Z,w+.008*i,w+.014+.008*i,.056,.014,'lace',lambda P,b=b:one(P,b))
        for q in(-.3,.3):cord(m,[np.array(o0)+X*w*q+[0,.05,0]-Z*.012,np.array(o0)+X*w*q+Z*.006],.004,'cord',lambda P:one(P,'hips'),k=5)
    for s in o.get('sode','LR'):
        x=1 if s=='L' else -1;Z=nrm([x,.42,0]);Y=nrm([x*.42,-1,0]);o0=np.array([x*.212,1.478,-.02]);N_=o.get('soden',6)
        flat(m,o0-Y*.03,[0,0,1],Y,Z,.20,.21,.040,.026,'lacq',lambda P:one(P,'sode'+s),uvn=(1,1),nu=16,edge=.3)
        for i in range(N_):flat(m,o0+Y*(.004+.040*i)+Z*(.004*i+.002),[0,0,1],Y,Z,.215+.005*i,.225+.005*i,.050,.030,'lace',lambda P:one(P,'sode'+s),nu=16)
def belt(m,o,swords=True):
    wf=lambda P:one(P,'hips')
    for i,(y,r) in enumerate(((1.012,.0),(1.030,.004),(1.048,.001))):lame(m,[0,0,-.008],.166+r,.134+r,-np.pi,np.pi,y+.013,y-.013,.004,.004,lambda P:wchain(P,['hips','spine'],PV['chest'],.05),mat='sash',n=48,th=.008)
    if swords:
        for off,L,r in((0,.735,.0205),(.055,.44,.018)):
            t=np.linspace(0,1,26);b=np.array([.175+off*.25,1.005+off*.5,.135-off*.5]);d=nrm([.24,-.30,-1]);up=nrm(np.cross(np.cross(d,[0,1,0]),d));p=b+d*(t*L)[:,None]+up*(-.045*4*(t*(1-t)))[:,None]*L+0;q=M()
            sweep(q,p,np.array([[math.cos(a)*.62,math.sin(a)] for a in np.linspace(0,6.283,13)[:-1]]),'saya',scale=np.full(26,r),up=up);tube(q,p[:3],r*1.12,'horn',k=14);tube(q,p[-3:],r*1.05,'metal',k=14)
            for e in(.16,.2,.24):tube(q,[p[int(e*25)]+up*math.sin(a)*(r+.003)+nrm(np.cross(d,up))*math.cos(a)*(r*.62+.004) for a in np.linspace(0,6.283,13)],.0036,'cord',k=5,cap=False)
            app(m,rig(q,lambda P:one(P,'saya')))
            if off:q=M();hilt(q);R_=np.stack([np.cross(up,-d),up,-d],1);app(m,rig(M().merge(q,R_,b+d*-.0+(-d)*.0,sc=.82),lambda P:one(P,'saya')))
        cord(m,[[.21,.98,.03],[.24,.88,.05],[.235,.78,.02],[.225,.72,.03]],.005,'cord',lambda P:one(P,'saya'),k=6,n=16)
    # 前結び
    for s in(-1,1):sheet(m,lambda u,v:np.array([s*(.02+.05*v+.012*math.sin(v*5)),1.02-.22*v,.142+.02*math.sin(v*4)+.004*math.cos(u*9)])+np.array([(u-.5)*.045,0,0]),6,12,'sash',lambda P:one(P,'hips'),.004,flip=True)
def hilt(m,L=.26,ts=True):
    """柄・鍔。原点=鍔、+Z が刃先、+Y が峰"""
    P=np.array([[0,0,-z] for z in np.linspace(.012,L,14)]);P[:,1]-=.010*(np.linspace(0,1,14)**2);pr=np.array([[math.cos(a)*.0105,math.sin(a)*.0168] for a in np.linspace(0,6.283,17)[:-1]]);sweep(m,P,pr,'tsuka',scale=1-.10*np.sin(np.linspace(0,1,14)*3.14),up=[0,1,0],uo=[0,0]);
    for a,b in((0,2),(-2,None)):sweep(m,P[a:b],pr*1.14,'metal',up=[0,1,0])
    if ts:
        q=M();n=36;an=np.linspace(0,2*np.pi,n+1);
        for z0,z1,f in((-.0025,.0025,0),):
            r=[.0,.034,.0385,.0385,.034,0];z=[-.0022,-.0022,-.0034,.0034,.0022,.0022];PP=np.array([[[math.cos(a)*r_*(1+.06*abs(math.cos(2*a))),math.sin(a)*r_*1.04*(1+.06*abs(math.cos(2*a))),z_] for a in an] for r_,z_ in zip(r,z)]);surf(q,PP,'tsuba',flip=True,edge=np.repeat([0,0,1,1,0,0],n+1))
        m.merge(q);tube(m,[[0,0,.0],[0,0,.022]],.0165,'gold',k=14)
def katana(L=.72,w=.030):
    """刀身：しのぎ造り、反り。UV.y=刃(0)→峰(1)"""
    m=M();hilt(m);n=40;t=np.linspace(0,1,n);k=[];z=t*L;cur=.020*(t**2)*L/.72*1.15;W=w*(1-.26*t);tip=ss(.955,1,t)
    sec=[(0,-.5,0),(.0030,.12,.6),(.0034,.18,.68),(.0024,.5,1),(-.0024,.5,1),(-.0034,.18,.68),(-.0030,.12,.6),(0,-.5,0)];P=np.zeros((n,8,3));U=np.zeros((n,8,2))
    for j,(x,y,v) in enumerate(sec):P[:,j,0]=x*(1-.25*t)*(1-tip*.9);yy=y*W;P[:,j,1]=yy*(1-tip)+tip*(.5*W-.0008*j*0)+cur;P[:,j,2]=z;U[:,j,0]=z/ .2;U[:,j,1]=v
    for a,b in((0,1),(1,2),(2,3),(3,4),(4,5),(5,6),(6,7)):surf(m,P[:,a:b+1],'blade',UV=U[:,a:b+1],flip=True,edge=.0)
    return m
def yari():
    m=M();tube(m,[[0,0,z] for z in np.linspace(-1.05,1.35,20)],.0145,'beam',k=12,noise=.0015);lathe_z(m,[(.016,1.18),(.018,1.2),(.017,1.36),(.013,1.39)],'metal')
    n=20;t=np.linspace(0,1,n);w=.017*(1-ss(.72,1,t))*(1-.25*t);P=np.stack([np.stack([w*c,w*0+s*.0055*(1-ss(.8,1,t)),1.38+t*.30],1) for c,s in((1,0),(0,1),(-1,0),(0,-1),(1,0))],1);U=np.stack(np.broadcast_arrays(t[:,None]*1.5,np.array([0,.9,0,.9,0])[None]),-1)
    for a in range(4):surf(m,P[:,a:a+2],'blade',UV=U[:,a:a+2],flip=True)
    for i in range(40):a=i*.7;tube(m,[[math.cos(a)*.016,math.sin(a)*.016,1.17],[math.cos(a)*.035,math.sin(a)*.035-.01,1.12],[math.cos(a)*.03,math.sin(a)*.03-.03,1.03]],[.002,.002,.0006],'redhair',k=3,cap=False)
    for z in np.linspace(-.35,.25,16):tube(m,[[math.cos(a)*.0155,math.sin(a)*.0155,z+a*.003] for a in np.linspace(0,6.283,9)],.0028,'cord',k=4,cap=False)
    return m
def lathe_z(m,pr,mat,k=18):q=M();lathe(q,pr,mat,k=k);m.merge(q,np.array([[1,0,0],[0,0,1],[0,1,0]],float)@np.diag([1,1,-1])@np.diag([1,1,-1]))
def kanabo():
    m=M();z=np.linspace(-.42,1.0,18);r=np.interp(z,[-.42,-.05,.1,.95,1.],[.019,.021,.034,.058,.048]);sweep(m,np.stack([0*z,0*z,z],1),circ(1,8),'iron8',scale=r,edge=np.ones(8)*.7)
    for i,zz in enumerate(np.linspace(.2,.92,9)):
        for a in np.arange(8)/8*2*np.pi+.39*0:rr=np.interp(zz,z,r);d=np.array([math.cos(a),math.sin(a),0]);tube(m,[d*rr*.9+[0,0,zz],d*(rr+.012)+[0,0,zz],d*(rr+.024)+[0,0,zz]],[.012,.010,.001],'metal',k=7,cap=False)
    for zz in(.13,.55,.97):tube(m,[[0,0,zz-.015],[0,0,zz+.015]],np.interp(zz,z,r)*1.12,'metal',k=16)
    for zz in np.linspace(-.38,-.02,22):tube(m,[[math.cos(a)*.0215,math.sin(a)*.0215,zz+a*.0026] for a in np.linspace(0,6.283,9)],.0045,'cord',k=4,cap=False)
    tube(m,[[math.cos(a)*.034,math.sin(a)*.034,-.445] for a in np.linspace(0,6.283,19)],.006,'metal',k=6,cap=False);return m
def fur(m):
    """毛皮の肩かけ"""
    wf=lambda P:TORSO(P);g=np.random.default_rng(4)
    q=sheet(m,lambda u,v:np.array([math.sin((u-.5)*5.2)*(.10+.135*v**.7),1.475-.12*v**1.5-.03*abs(math.sin((u-.5)*5.2))*v,math.cos((u-.5)*5.2)*(.085+.095*v)*-1-.01]),50,12,'fur',wf,.012,flip=False)
    k=5200;i=g.integers(0,49,k);j=g.integers(0,11,k);p=q[i,j]+(q[i+1,j]-q[i,j])*g.random((k,1))+(q[i,j+1]-q[i,j])*g.random((k,1));o=nrm(p-[0,1.40,-.02]);d=nrm(o*.9+[0,-.9,0]+g.normal(0,.25,(k,3)))*g.uniform(.03,.075,(k,1));w=nrm(np.cross(d,o))*.0022;V=np.stack([p-w,p+w,p+d],1).reshape(-1,3);F=np.arange(k*3).reshape(-1,3);J,W=wf(V);m.add(V,np.vstack([F,F[:,::-1]]),np.tile([[0,0],[.01,0],[0,.1]],(k,1)),'fur',N=np.repeat(nrm(o+[0,.3,0]),3,0),J=J,W=W,rnd=.5)
def mask_cloth(m):
    """覆面：顔の形に そわせた布。鼻の山・ほほの しわ・首もとの たるみ"""
    c=np.array([0,1.665,.018]);e=lambda x,y,cx,cy,sx,sy:math.exp(-((abs(x)-cx)/sx)**2-((y-cy)/sy)**2)
    def f(u,v):
        a=(u-.5)*6.2832;ca,sa=math.cos(a),math.sin(a);fr=max(0,ca);y=(-.010+.010*(1-fr))*(1-v)+(-.112-.020*fr)*v
        q=max(.60,math.sqrt(max(0,1-(max(y,-.108)/.112)**2)));jaw=min(1,max(0,(-.03-y)/.07));jaw=jaw*jaw*(3-2*jaw)
        x=q*.0835*sa*(1-.20*jaw);z=q*.103*ca-(jaw*.028 if ca<0 else 0)
        if ca>0:z+=e(x,y,0,-.024,.015,.026)*.030+e(x,y,0,-.066,.026,.016)*.010+e(x,y,0,-.094,.024,.016)*.016+e(x,y,.046,-.018,.024,.02)*.005
        w=.0022*math.sin(y*150+abs(a)*4.2)*min(1,abs(sa)*1.4)+.0016*math.sin(u*70+v*9)*v;return c+[x+sa*w,y+.0016*math.sin(u*41),z+ca*w]
    sheet(m,f,80,26,'sash',HD,.0035,flip=True)
    for s in(-1,1): # 後ろの結び目
        cord(m,[c+[0,-.006,-.105],c+[s*.018,-.004,-.122],c+[s*.030,-.05,-.128],c+[s*.036,-.11,-.118]],[.006,.008,.007,.004],'sash',HD,k=6)
def build(kind):
    m=M();o=dict(hero=dict(sode='L',kus=4,soden=6),bandit=dict(kote=0,suneate=0),spear=dict(sode='',kus=3),brute=dict(kote=1,suneate=1,bulk=1.16),boss=dict(sode='LR',kus=6,soden=8,bulk=1.04))[kind]
    legs(m,o);torso(m,o);arms(m,o);belt(m,o,swords=kind in('hero','boss','bandit'))
    if kind in('hero','boss','spear'):do_(m,o)
    if kind=='hero':head(m,brow=True);menpo(m,mat='menpo');hair_top(m,True,long=True);kasa(m)
    if kind=='bandit':head(m,brow=True);mask_cloth(m);hair_top(m,True,seed=4)
    if kind=='spear':head(m,brow=True);hair_top(m,False,seed=6);jingasa(m);mask_cloth(m)
    if kind=='brute':head(m,brow=True);hair_top(m,True,seed=9);menpo(m,True);fur(m)
    if kind=='boss':head(m,brow=True);menpo(m,True,'menpo');kabuto(m)
    return m.fin()
def yumi():
    """和弓：握りは下から三分の一。+Z が上、+Y が射手の側"""
    m=M();z=np.linspace(-.74,1.42,60);L=np.where(z<0,.74,1.42);u=np.abs(z)/L;y=.26*u**2.2-.10*np.clip(u-.80,0,1)**1.3*4*.5;P=np.stack([z*0,y,z],1)
    pr=np.array([[math.cos(a)*.0125,math.sin(a)*.0095] for a in np.linspace(0,6.283,13)[:-1]]);sweep(m,P,pr,'lacq',scale=1-.35*u**2,up=[0,1,0],edge=np.ones(12)*.5)
    for z0 in list(np.linspace(-.62,-.16,5))+list(np.linspace(.16,1.28,9)):
        i=np.abs(z-z0)<.022;tube(m,P[i] if i.sum()>1 else P[np.argsort(np.abs(z-z0))[:2]],.0135,'cord',k=10)
    i=np.abs(z)<.085;tube(m,P[i],.0165,'leather',k=12);return m
