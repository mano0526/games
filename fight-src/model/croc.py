"""ワダツ（ワニの獣人）：毛は なし、うろこ（種類7。もようは realbody.js のシェーダー）。平たく長い口・ずらりと並ぶ歯・背中の とげ板・太いしっぽ"""
import chars
from chars import *
BACK=np.array([.150,.175,.085]);SIDE=np.array([.275,.290,.150]);BEL=np.array([.70,.63,.42]);DRK=np.array([.055,.062,.035]);BONE=np.array([.82,.76,.60])
def plate(p,n,up,w,l,h):
    """背中の とげ板：たてに長い 屋根の形"""
    s=np.cross(up,n);s/=np.linalg.norm(s);V=np.array([p-up*l-n*.006,p-s*w-n*.006,p+up*l*.9-n*.006,p+s*w-n*.006,p-up*l*.15+n*h,p-up*l*.65+n*h*.75]);T=np.array([(0,1,5),(1,4,5),(1,2,4),(2,3,4),(3,5,4),(3,0,5)])
    V=V[T].reshape(-1,3);T=np.arange(len(V)).reshape(-1,3);N=normals(V,T)
    if (N@n).mean()<0:T=T[:,::-1]
    return V,T
def croc():
    M=Mesh();ts=[(U+'universal-male-young-maxmuscle-averageweight',.55),(U+'universal-male-young-maxmuscle-maxweight',.45),(U+'caucasian-male-young',1),(U+'proportions/male-young-maxmuscle-averageweight-idealproportions',.8),('torso/torso-muscle-pectoral-incr',.5),('torso/torso-muscle-dorsi-incr',.9),('torso/torso-vshape-incr',.4),('torso/torso-scale-depth-incr',.3),('neck/neck-scale-horiz-incr',1),('neck/neck-scale-depth-incr',1)]
    for l in'lr':ts+=[(f'armslegs/{l}-upperarm-shoulder-muscle-incr',.6),(f'armslegs/{l}-lowerarm-muscle-incr',.8),(f'armslegs/{l}-hand-scale-incr',.9),(f'armslegs/{l}-foot-scale-incr',.9),(f'armslegs/{l}-hand-fingers-diameter-incr',.7),(f'armslegs/{l}-lowerleg-scale-horiz-incr',.25)]
    P,J,s=body_common(ts,1.86,0);Wv=W;top=1.0;hem=.40;hd=J[IDX['Head']];cut=hd[1]-.045
    keep=~((P[:,1]<top-.05)&(P[:,1]>hem+.05)&(np.abs(P[:,0])<.36))&~((P[:,1]>cut)&(np.abs(P[:,0])<.12))&~((P[:,1]>hd[1]-.155)&(np.abs(P[:,0])<.105)&(P[:,2]>hd[2]-.05))
    b,_=tris(['body'],keep);V,T,w,_=compact(P,b,Wv);V=smooth(V,T,45,.6,sm(.17,.03,np.abs(np.abs(V[:,0])-.09))*(V[:,2]>0)*(V[:,1]>1.1)*(V[:,1]<1.45)*(np.abs(V[:,0])<.2));N=normals(V,T);x,y,z=V.T;n1=noise3(V,9,1);n2=noise3(V,24,2);torso=np.abs(x)<.23
    def skin_(V,N,bel,n1,n2):
        c=mixc(np.tile(SIDE,(len(V),1)),BACK,np.clip(.45+.9*(n1-.5)+.55*np.clip(-N[:,2],-.4,1),0,1));c=mixc(c,DRK,sm(.60,.74,n2)*.75);return mixc(c,BEL,bel)
    bel=sm(.10,.55,N[:,2])*sm(.185,.12,np.abs(x))*torso*(y>.9)
    for S in('Left','Right'):
        h=J[IDX[S+'Hand']];g=(x*np.sign(h[0])>.19)&(y>.7);bel=np.maximum(bel,sm(.25,.8,-N[:,0]*np.sign(h[0])-.35*N[:,1])*g*.75)
    bel=np.maximum(bel,(y<.08)*sm(.05,.02,y)*.6);c=skin_(V,N,bel,n1,n2);M.add(V,T,lin(c),.50,0,SCALE,w,N)
    for S in('Left','Right'):   # つめ
        for f in('Thumb','Index','Middle','Ring','Pinky'):
            a,b3=J[IDX[f'{S}Hand{f}2']],J[IDX[f'{S}Hand{f}3']];d=b3-a;d/=np.linalg.norm(d);q=V[np.linalg.norm(V-b3-d*.02,axis=1)<.03];tip=b3+d*(((q-b3)@d).max()-.006 if len(q) else .02);dn=np.array([0,-1.,.15])
            v,t=tube([tip-d*.012,tip+d*.008,tip+d*.026+dn*.005,tip+d*.040+dn*.015],[.0070,.0078,.0050,.0006],8);M.add(v,t,lin([.13,.11,.085]),.25,0,GLOSS,one(len(v),IDX[f'{S}Hand{f}3']))
        ft=J[IDX[S+'ToeBase']]
        for k in range(-2,3):
            fx=ft[0]+k*.021*np.sign(ft[0]);q=V[(np.abs(V[:,0]-fx)<.011)&(V[:,1]<.05)&(V[:,2]>ft[2])];zt=q[:,2].max() if len(q) else ft[2]+.1;tp=np.array([fx,.024,zt-.006]);v,t=tube([tp-[0,0,.01],tp+[0,.003,.012],tp+[0,-.006,.030],tp+[0,-.018,.040]],[.0085,.009,.005,.0006],8);M.add(v,t,lin([.13,.11,.085]),.25,0,GLOSS,one(len(v),IDX[S+'ToeBase']))
    # 頭
    O=np.array([0,hd[1]+.085,hd[2]+.005]);k=1.10;h=.0045
    gx=np.arange(-.20,.2001,h);gy=np.arange(-.28,.17,h);gz=np.arange(-.22,.42,h);X,Y,Z=np.meshgrid(gx,gy,gz,indexing='ij');A=np.abs(X)
    def el(cx,cy,cz,rx,ry,rz,tilt=0):
        dy,dz=Y-cy,Z-cz
        if tilt:dy,dz=dy*np.cos(tilt)-dz*np.sin(tilt),dy*np.sin(tilt)+dz*np.cos(tilt)
        q=np.sqrt(((A-cx)/rx)**2+(dy/ry)**2+(dz/rz)**2);return(q-1)*min(rx,ry,rz)
    def su(a,b,r):t=np.clip(.5+.5*(b-a)/r,0,1);return b*(1-t)+a*t-r*t*(1-t)
    def sd(a,b,r):return -su(-a,b,r)
    ln=lambda z,a,b:np.clip((z-a)/(b-a),0,1)
    u=ln(Z,.03,.34);hw=.082-.036*u+.010*np.exp(-((u-.52)/.10)**2)+.010*np.exp(-((u-.93)/.09)**2);tp=.052-.030*u+.010*np.exp(-((u-.95)/.08)**2)   # 上あご：幅と 高さを 前後で変える
    box=lambda hw,lo,hi,z0,z1,r:(lambda a,b,c:np.sqrt(np.maximum(a,0)**2+np.maximum(b,0)**2+np.maximum(c,0)**2)+np.minimum(np.maximum(a,np.maximum(b,c)),0)-r)(A-hw+r,np.abs(Y-(lo+hi)/2)-(hi-lo)/2+r,np.abs(Z-(z0+z1)/2)-(z1-z0)/2+r)
    up_=su(el(0,.022,-.035,.102,.066,.110),box(hw,-.030,tp,-.02,.345,.024),.03);up_=su(up_,el(.046,.066,.040,.026,.024,.046),.018);up_=su(up_,el(.016,.034,.322,.014,.014,.018),.010)
    up_=su(up_,el(.026,.040,.13,.008,.012,.09,tilt=-.10),.016)   # 鼻すじの うね
    lo_=su(box(hw*.90,-.082+.012*u,-.036,-.05,.330,.020),el(.066,-.050,-.030,.048,.058,.080),.03);d=np.minimum(up_,lo_);d=su(d,el(0,-.03,-.055,.098,.072,.085),.02)
    wv=-.033+.006*np.sin(np.clip(Z,.03,.34)*52+1.2)+.030*sm(.03,-.05,Z);gap=np.maximum(np.abs(Y-wv)-.0052,-(Z-.012));d=sd(d,gap,.004)   # 波うつ 口の線
    d=su(d,el(0,-.12,-.050,.116,.15,.114),.05);d=su(d,el(0,-.215,-.028,.150,.105,.108),.08);d=sd(d,el(.016,.050,.330,.005,.006,.009),.004);d=sd(d,el(.064,.062,.050,.014,.013,.020),.006)
    hv,ht,_,_=marching_cubes(d,0,spacing=(h,h,h));hv+=[gx[0],gy[0],gz[0]];hv=smooth(hv,ht,2,.4);Nh=normals(hv,ht)
    if (Nh*(hv-hv.mean(0))).sum(1).mean()<0:ht=ht[:,::-1];Nh=-Nh
    lx,ly,lz=hv.T;ax=np.abs(lx);m1=noise3(hv,16,4);m2=noise3(hv,40,6);bl=np.clip(sm(-.030,-.052,ly)*sm(.35,-.1,Nh[:,1])+sm(-.02,-.055,ly)*(lz<.02)*sm(-.02,.03,lz+.03),0,1)*sm(-.13,-.03,lz);bl=np.maximum(bl,sm(-.075,-.095,ly)*sm(-.05,.35,Nh[:,2]));c=skin_(hv,np.c_[Nh[:,0],Nh[:,1],-np.clip(Nh[:,1],0,1)],bl,m1,m2)
    bar=(lz>.115)*(ly<-.0)*(ly>-.09)*sm(.55,.75,np.sin(lz*95+2*m1));c=mixc(c,DRK,bar*.5);zz=np.clip(lz,.03,.34);mg=np.abs(ly-(-.033+.006*np.sin(zz*52+1.2)));mo=sm(.0075,.0045,mg)*(lz>.01);c=mixc(c,[.16,.07,.06],mo)
    hv2=hv*k+O;wh_=np.zeros((len(hv),len(BN)));u=sm(-.09,-.18,ly);wh_[:,IDX['Head']]=1-u;wh_[:,IDX['Neck']]=u*(1-sm(-.18,-.26,ly)*.7);wh_[:,IDX['Spine2']]=u*sm(-.18,-.26,ly)*.7;wy=-.033+.006*np.sin(zz*52+1.2);jw=(ly<wy)*sm(-.015,.040,lz-.35*np.clip(-ly-.085,0,1))*np.where(lz>.075,1,sm(-.115,-.085,ly));wh_=np.c_[wh_*(1-jw)[:,None],jw];M.add(hv2,ht,lin(c),.46,0,SCALE,wh_,Nh)
    Hd=IDX['Head'];wd=lambda z:np.interp(z,gz,hw[0,0])
    for g in(1,-1):
        ec=np.array([g*.0555,.0610,.0500]);u_,v_=np.meshgrid(np.linspace(0,np.pi,26),np.linspace(0,2*np.pi,33));dv=np.stack([np.sin(u_)*np.cos(v_),np.sin(u_)*np.sin(v_),np.cos(u_)],-1).reshape(-1,3);e=[]
        for i in range(32):
            for q in range(25):a=i*26+q;e+=[(a,a+26,a+1),(a+1,a+26,a+27)]
        e=np.array(e);fw=np.array([g*.80,.05,.60]);fw/=np.linalg.norm(fw);an=np.degrees(np.arccos(np.clip(dv@fw,-1,1)));cc=np.tile([.12,.09,.03],(len(dv),1));cc=mixc(cc,[.86,.62,.10],sm(56,50,an));cc=mixc(cc,[.50,.40,.08],sm(26,14,an));side=np.cross(fw,[0,1.,0]);side/=np.linalg.norm(side);sl=np.abs(dv@side);cc=mixc(cc,[.01,.01,.01],sm(.17,.12,sl+.10*np.abs(dv[:,1])**2)*(an<44))   # たての ひとみ
        q=dv*.0195+ec;M.add(q*k+O,e if (normals(q,e)*dv).sum()>0 else e[:,::-1],lin(cc),.05,0,GLOSS,one(len(q),Hd),dv)
        lv=dv*.0218+ec
        for dr,th,co in(((-g*.10,.95,.10),.36,BACK*1.1),((g*.15,-.97,.05),.50,SIDE)):
            dr=np.array(dr)/np.linalg.norm(dr);q_=dv@dr;m_=(q_[e]>th).all(1);lt=e[m_];cc=mixc(np.tile(co,(len(lv),1)),DRK,sm(th+.3,th+.1,q_));lt=lt if (normals(lv,e)*dv).sum()>0 else lt[:,::-1];M.add(lv*k+O,np.concatenate([lt,lt[:,::-1]]),lin(cc),.45,0,GLOSS,one(len(lv),Hd),dv)
        for i,zt in enumerate(np.linspace(.050,.322,15)):   # 歯：上は 下むき（外がわ）、下は 上むき
            big=1.0+.75*(i in(6,7,13,14))+.25*np.sin(i*2.3);wx=wd(zt);my=-.033+.006*np.sin(zt*52+1.2)
            p=np.array([g*(wx-.0040),my+.006,zt]);v,t=tube([p,p+[g*.0022,-.010*big,.001],p+[g*.0012,-.0195*big,-.001]],[.0046*big**.5,.0036*big**.5,.0004],7);M.add(v*k+O,t,lin(BONE*(.9+.15*np.sin(i*7.1))),.25,0,GLOSS,one(len(v),Hd))
            if i<14:
                z2=zt+.0098;p=np.array([g*(wd(z2)*.90-.0030),my-.008,z2]);v,t=tube([p,p+[g*.0015,.009,.0],p+[g*.0005,.0175,-.001]],[.0042,.0032,.0004],7);M.add(v*k+O,t,lin(BONE*.92),.25,0,GLOSS,one(len(v),len(BN),len(BN)+1))
    # 前歯
    for i in(-1.5,-.5,.5,1.5):
        p=np.array([i*.017,-.030,.336-.003*abs(i)]);v,t=tube([p,p+[0,-.010,.002],p+[0,-.021,.0]],[.0050,.0038,.0004],7);M.add(v*k+O,t,lin(BONE),.25,0,GLOSS,one(len(v),Hd))
    # 背中の とげ板（首のうしろ → 腰）
    av=np.concatenate([V,hv2]);an_=np.concatenate([N,Nh]);aw=np.concatenate([np.c_[w,np.zeros(len(w))],wh_]);bk=an_[:,2]<-.35;av,an_,aw=av[bk],an_[bk],aw[bk];rows=np.arange(1.0,hd[1]+.09,.046)
    for r,yy in enumerate(rows):
        f=np.clip((yy-1.0)/(hd[1]+.09-1.0),0,1);nk=sm(hd[1]-.16,hd[1]-.05,yy)
        for cx,sz in((.024,1.),(.070,.86),(.116,.66)):
            if cx>.10 and (nk>.3 or f<.1):continue
            if cx>.05 and nk>.85:continue
            for g in(1,-1):
                i=np.argmin((av[:,0]-g*cx)**2+(av[:,1]-yy-(cx>.05)*.02)**2+.02*(av[:,2]-av[:,2].min())**2);n=an_[i];up=np.array([0,1.,0]);up=up-n*(up@n);up/=np.linalg.norm(up);v,t=plate(av[i],n,up,.0195*sz,.021*sz,.024*sz*(1+.25*nk));cc=np.tile(BACK*.85,(len(v),1));cc=mixc(cc,SIDE*1.15,np.clip((v-av[i])@n/.022,0,1)*.7);M.add(v,t,lin(cc),.55,0,GLOSS,np.repeat(aw[i:i+1],len(v),0))
    pv,pt,pw=pants(P,J,Wv,top,hem,1.10,10);n=noise3(pv,5,9);pc=np.tile([.235,.095,.055],(len(pv),1))*(1+.3*(n[:,None]-.5));cv=cavity(pv,pt,normals(pv,pt),4);pc*=(1-.35*sm(0,.004,cv))[:,None];pc=mixc(pc,[.16,.11,.07],.45*sm(.58,.40,pv[:,1])*noise3(pv,14,4));M.add(pv,pt,lin(pc),.9,0,CLOTH,pw)
    v,t=belt_rope(pv,.965);M.add(v,t,lin([.50,.41,.27]),.9,0,WRAP,nearestW(v,pv,pw))
    # しっぽ：太い根もと → 細い先。上に とげ板
    pts=[];m=34;zb=pv[(np.abs(pv[:,0])<.04)&(np.abs(pv[:,1]-.90)<.03),2].min();b0=np.array([0,.90,zb+.05])
    for i in range(m):u=i/(m-1);pts.append(b0+[0,-.60*np.sin(u*1.75)*(1-.18*u)+.07*u**3,-.98*u-.02])
    pts=np.array(pts);uu=np.linspace(0,1,m);rr=np.interp(uu,[0,.08,.35,.7,1],[.088,.092,.068,.036,.008]);v,t=tube(pts,rr,20);u=np.clip(((v[:,None]-pts[None])**2).sum(2).argmin(1)/(m-1),0,1);nn=normals(v,t);dw=np.clip(-nn[:,1],0,1);c=skin_(v,np.c_[nn[:,0],nn[:,1],-nn[:,1]],sm(.55,.9,dw)*.9,noise3(v,9,21),noise3(v,22,22));c=mixc(c,DRK,sm(.45,.7,np.sin(u*40+2*noise3(v,8,23)))*.55*(1-dw))
    v=v.copy();v[:,1]+=np.where(nn[:,1]>.6,.010*np.interp(u,[0,.4,1],[.6,1,.5]),0)
    VV,TT,CC,NN,UU=[v],[t],[c],[nn],[u];o_=len(v)
    for i in range(2,m-1):
        tg=pts[i+1]-pts[i-1];tg/=np.linalg.norm(tg);nu=np.cross([1.,0,0],tg);nu=nu if nu[1]>0 else -nu
        for sx in((1,-1) if i<m*.55 else (0,)):
            sd_=np.array([1.,0,0])*sx;nn_=nu*.93+sd_*.36 if sx else nu;nn_/=np.linalg.norm(nn_);pz=pts[i]+nn_*rr[i]*.97;hh=.030*np.interp(uu[i],[0,.5,1],[1,1.25,.6]);q,tq=plate(pz,nn_,-tg,.016*np.interp(uu[i],[0,1],[1.15,.45]),.019,hh)
            VV.append(q);TT.append(tq+o_);o_+=len(q);CC.append(mixc(np.tile(BACK*.8,(len(q),1)),SIDE*1.1,np.clip((q-pz)@nn_/.03,0,1)*.6));NN.append(normals(q,tq));UU.append(np.full(len(q),uu[i]))
    v=np.concatenate(VV);t=np.concatenate(TT);c=np.concatenate(CC);nn=np.concatenate(NN);u=np.concatenate(UU);tw=np.zeros((len(v),6));q=u*5.999
    for i in range(6):tw[:,i]=np.clip(1-np.abs(q-i-.5),0,1)
    tw/=tw.sum(1,keepdims=True);chars.TAIL.append((v,t,lin(c),nn,tw,[pts[int(i*(m-1)/6)] for i in range(6)],1));M.p=[p[:6]+(np.c_[p[6],np.zeros((len(p[0]),len(BN)+1-p[6].shape[1]))],)+p[7:] for p in M.p];chars.JAW=np.array([0,-.040,-.004])*k+O;return M.out(),J,None
