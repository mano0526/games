"""コハク（白狐の獣人）：白い毛・琥珀の目・大きな耳・ふさふさの しっぽ。紺の そでなし と 朱の 短い袴"""
import chars
from chars import *
RED=np.array([.62,.055,.030]);WH=np.array([.94,.92,.885]);ASH=np.array([.47,.43,.41]);PINK=np.array([.62,.40,.36]);INK=np.array([.045,.035,.035])
def fox():
    M=Mesh();F='female-young-';ts=[(U+'universal-'+F+'maxmuscle-averageweight',.60),(U+'universal-'+F+'averagemuscle-averageweight',.40),(U+'asian-'+F[:-1],1),(U+'proportions/'+F+'maxmuscle-averageweight-idealproportions',.75),('breast/'+F+'maxmuscle-averageweight-mincup-maxfirmness',.6),('torso/torso-muscle-dorsi-incr',.25)]
    for l in'lr':ts+=[(f'armslegs/{l}-upperleg-muscle-incr',.5),(f'armslegs/{l}-lowerleg-muscle-incr',.4),(f'armslegs/{l}-hand-scale-incr',.45),(f'armslegs/{l}-foot-scale-incr',.45)]
    P,J,s=body_common(ts,1.70,0);Wv=W;top=1.0;hem=.40;hd=J[IDX['Head']];cut=hd[1]-.040
    keep=~((P[:,1]<top-.05)&(P[:,1]>hem+.05)&(np.abs(P[:,0])<.36))&~((P[:,1]>cut)&(np.abs(P[:,0])<.12))&~((P[:,1]>hd[1]-.150)&(np.abs(P[:,0])<.105)&(P[:,2]>hd[2]-.05))
    b,_=tris(['body'],keep);V,T,w,_=compact(P,b,Wv);N=normals(V,T);x,y,z=V.T;n1=noise3(V,9,1);n2=noise3(V,24,2);torso=np.abs(x)<.16
    c=np.tile(WH,(len(V),1))*(1+.10*(n1-.5)+.06*(n2-.5))[:,None];hand=np.zeros(len(V))
    for S in('Left','Right'):hand=np.maximum(hand,w[:,[i for n,i in IDX.items() if n.startswith(S+'Hand')]].sum(1))
    elb=abs(J[IDX['LeftForeArm']][0]);c=mixc(c,ASH,np.clip(.75*sm(elb+.10,elb+.24,np.abs(x))*(y>.7)+.75*sm(.24,.08,y),0,.8))   # 手先・足先へ いくほど 灰
    fur=np.where(torso,.011,.008)*(1-.6*sm(.5,1,hand))*np.where(y<.1,.6,1);fur+=.010*sm(cut-.09,cut,y)*torso;M.add(V,T,lin(c),.80,fur,FUR,w,N)
    for S in('Left','Right'):   # つめ
        for f in('Thumb','Index','Middle','Ring','Pinky'):
            a,b3=J[IDX[f'{S}Hand{f}2']],J[IDX[f'{S}Hand{f}3']];d=b3-a;d/=np.linalg.norm(d);q=V[np.linalg.norm(V-b3-d*.02,axis=1)<.03];tip=b3+d*(((q-b3)@d).max()-.006 if len(q) else .02);dn=np.array([0,-1.,.15])
            v,t=tube([tip-d*.010,tip+d*.006,tip+d*.018+dn*.004,tip+d*.028+dn*.012],[.0050,.0055,.0036,.0005],8);M.add(v,t,lin(INK),.22,0,GLOSS,one(len(v),IDX[f'{S}Hand{f}3']))
        ft=J[IDX[S+'ToeBase']]
        for k in range(-2,3):
            fx=ft[0]+k*.018*np.sign(ft[0]);q=V[(np.abs(V[:,0]-fx)<.010)&(V[:,1]<.05)&(V[:,2]>ft[2])];zt=q[:,2].max() if len(q) else ft[2]+.1;tp=np.array([fx,.020,zt-.006]);v,t=tube([tp-[0,0,.01],tp+[0,.003,.010],tp+[0,-.005,.022],tp+[0,-.014,.030]],[.006,.0065,.0036,.0005],8);M.add(v,t,lin(INK),.22,0,GLOSS,one(len(v),IDX[S+'ToeBase']))
    # 頭
    O=np.array([0,hd[1]+.056,hd[2]+.012]);k=1.04;h=.0040
    gx=np.arange(-.17,.1701,h);gy=np.arange(-.24,.27,h);gz=np.arange(-.19,.28,h);X,Y,Z=np.meshgrid(gx,gy,gz,indexing='ij');A=np.abs(X)
    def el(cx,cy,cz,rx,ry,rz,tilt=0):
        dy,dz=Y-cy,Z-cz
        if tilt:dy,dz=dy*np.cos(tilt)-dz*np.sin(tilt),dy*np.sin(tilt)+dz*np.cos(tilt)
        q=np.sqrt(((A-cx)/rx)**2+(dy/ry)**2+(dz/rz)**2);return(q-1)*min(rx,ry,rz)
    def su(a,b,r):t=np.clip(.5+.5*(b-a)/r,0,1);return b*(1-t)+a*t-r*t*(1-t)
    def sd(a,b,r):return -su(-a,b,r)
    d=el(0,.036,-.020,.090,.084,.102);d=su(d,el(.056,-.014,.004,.050,.056,.066),.035)              # 頭・ほお
    d=su(d,el(.036,.052,.068,.030,.018,.036),.022);d=su(d,el(0,.014,.095,.027,.029,.085,tilt=.20),.030)   # まゆの骨・鼻すじ
    d=su(d,el(.014,-.018,.142,.022,.021,.066,tilt=.05),.020);d=su(d,el(0,-.004,.200,.0125,.0105,.013),.010)   # 細い 口先・鼻
    d=su(d,el(0,-.050,.098,.024,.014,.078,tilt=-.10),.010)                                       # 下あご
    d=su(d,el(0,-.110,-.045,.055,.14,.066),.05);d=su(d,el(0,-.18,-.010,.060,.075,.058),.05)        # 首
    d=sd(d,el(0,-.0385,.158,.030,.0060,.064,tilt=.02),.005);d=sd(d,el(0,.001,.214,.0025,.014,.010),.003)      # 口の線・鼻の みぞ
    e_=np.clip((Y-.070)/.122,0,1);wd=.043*(1-e_)**.70+.0025;dp=.019*(1-e_)**.6+.0045;ex_=A-.055-.022*e_;ez_=Z+.032+.010*e_;ear=np.maximum((np.sqrt((ex_/wd)**2+(ez_/dp)**2)-1)*.010,np.maximum(.060-Y,Y-.193))
    ec_=(np.sqrt((ex_/(wd*.70))**2+((ez_-.015)/.013)**2)-1)*.010;ear=sd(ear,np.maximum(ec_,.088-Y),.004);d=su(d,ear,.014);d=sd(d,el(.044,.030,.104,.019,.0125,.022),.007)
    hv,ht,_,_=marching_cubes(d,0,spacing=(h,h,h));hv+=[gx[0],gy[0],gz[0]];hv=smooth(hv,ht,2,.45);Nh=normals(hv,ht)
    if (Nh*(hv-hv.mean(0))).sum(1).mean()<0:ht=ht[:,::-1];Nh=-Nh
    lx,ly,lz=hv.T;ax=np.abs(lx);c=np.tile(WH,(len(hv),1))*(1+.10*(noise3(hv,14,4)[:,None]-.5));c=mixc(c,ASH,.38*sm(.02,.07,ly)*sm(.03,-.06,lz)+.30*np.exp(-(ax/.016)**2)*sm(.05,.09,lz)*(ly>-.005))
    eu=np.clip((ly-.070)/.122,0,1);iw=.043*(1-eu)**.70+.0025;inn=(ly>.088)*sm(.80,.55,np.abs(ax-.055-.022*eu)/iw)*sm(-.036-.012*0,-.028,lz+.012*eu);c=mixc(c,PINK,inn*.75);c=mixc(c,ASH*.45,sm(.45,.95,eu)*(ly>.10)*(1-inn)*.9)   # 耳：内は うす桃、先は 灰
    ed=np.hypot((ax-.0445-(ly-.030)*.35)/.0235,(ly-.030+(.0445-ax)*.45)/.0140);ln=sm(1.18,.92,ed)*sm(.05,.075,lz);tail=np.exp(-((ly-.030-(ax-.066)*.75)/.0042)**2)*sm(.060,.066,ax)*sm(.088,.080,ax)*sm(.02,.05,lz);c=mixc(c,INK,np.clip(ln,0,1)*.95)   # 目の ふち（目じりへ 流れる）
    # 狐の面のような 朱の くまどり：目じり・ひたい・ほお
    tl2=np.exp(-((ly-.036-(ax-.060)*.80)/.0075)**2)*sm(.056,.062,ax)*sm(.098,.084,ax)*sm(.0,.03,lz);fh=np.exp(-(ax/(.0065*sm(.112,.070,ly)+.0008))**2)*sm(.050,.060,ly)*sm(.116,.104,ly)*sm(.0,.03,lz)+np.exp(-((ax-.017-(ly-.075)*.25)/.0036)**2)*sm(.062,.068,ly)*sm(.098,.088,ly)*sm(.0,.03,lz);ck=np.exp(-((ly+.006-(ax-.05)*.35)/.0052)**2)*sm(.050,.058,ax)*sm(.090,.078,ax)*sm(-.01,.02,lz);c=mixc(c,RED,np.clip(tl2+fh+ck,0,1)*(1-ln)*.95)
    nose=np.clip(sm(.192,.199,lz)*sm(-.017,-.011,ly)*sm(.017,.012,ax),0,1);c=mixc(c,INK,nose);mth=sm(.0072,.0040,np.abs(ly+.0385+.004*np.sin(np.clip(lz,.09,.2)*40)))*sm(.082,.100,lz)*(ax<.036);c=mixc(c,INK*1.6,mth*.9)
    fl=.0042+.034*sm(.045,.082,ax)*sm(.045,-.02,ly)*sm(-.10,-.03,lz)*sm(.075,.02,lz)+.010*sm(-.02,-.10,lz)*(ly<.10)+.014*sm(-.07,-.13,ly);fl*=1-.75*sm(.05,.12,lz);fl*=(1-nose)*(1-mth);fl*=sm(.90,1.30,ed+(lz<.06)*9);fl=np.where(ly>.095,.0045+.010*inn*sm(.17,.10,ly),fl)
    hv2=hv*k+O;wh_=np.zeros((len(hv),len(BN)));u=sm(-.085,-.17,ly);wh_[:,IDX['Head']]=1-u;wh_[:,IDX['Neck']]=u*(1-sm(-.16,-.24,ly)*.7);wh_[:,IDX['Spine2']]=u*sm(-.16,-.24,ly)*.7;M.add(hv2,ht,lin(c),np.where(nose>.5,.30,.80),fl,FUR,wh_,Nh)
    Hd=IDX['Head']
    for g in(1,-1):
        ec=np.array([g*.0420,.0295,.0790]);u_,v_=np.meshgrid(np.linspace(0,np.pi,26),np.linspace(0,2*np.pi,33));dv=np.stack([np.sin(u_)*np.cos(v_),np.sin(u_)*np.sin(v_),np.cos(u_)],-1).reshape(-1,3);e=[]
        for i in range(32):
            for q in range(25):a=i*26+q;e+=[(a,a+26,a+1),(a+1,a+26,a+27)]
        e=np.array(e);fw=np.array([g*.30,-.01,.95]);fw/=np.linalg.norm(fw);an=np.degrees(np.arccos(np.clip(dv@fw,-1,1)));sd_=np.cross(fw,[0,1.,0]);sd_/=np.linalg.norm(sd_);sl=np.abs(dv@sd_)
        cc=np.tile([.10,.07,.05],(len(dv),1));cc=mixc(cc,[.86,.47,.06],sm(50,45,an));cc=mixc(cc,[.62,.26,.03],sm(26,16,an));cc=mixc(cc,[.01,.01,.01],sm(.15,.10,sl+.16*(dv[:,1]*1.)**2)*(an<34));q=dv*.0205+ec;M.add(q*k+O,e if (normals(q,e)*dv).sum()>0 else e[:,::-1],lin(cc),.05,0,GLOSS,one(len(q),Hd),dv)
        lv=dv*.0224+ec
        for dr,th,co in(((-g*.42,.90,.12),.34,WH*.9),((g*.30,-.95,.10),.50,WH*.9)):   # まぶた：目じりの 上がった 切れ長
            dr=np.array(dr)/np.linalg.norm(dr);q_=dv@dr;m_=(q_[e]>th).all(1);lt=e[m_];cc=mixc(np.tile(co,(len(lv),1)),INK,sm(th+.34,th+.16,q_));lt=lt if (normals(lv,e)*dv).sum()>0 else lt[:,::-1];M.add(lv*k+O,np.concatenate([lt,lt[:,::-1]]),lin(cc),.6,0,GLOSS,one(len(lv),Hd),dv)
        v,t=tube([[g*.0150,-.034,.166],[g*.0152,-.043,.167],[g*.0148,-.052,.164]],[.0040,.0030,.0004],8);M.add(v*k+O,t,lin([.82,.78,.68]),.25,0,GLOSS,one(len(v),Hd))   # 牙
        for i in range(6):
            a=.32-.13*i;p0=np.array([g*.024,-.014-.005*(i%3),.158-.006*(i//3)]);dd=np.array([g*.95,a*.55,-.30]);v,t=tube([p0,p0+dd*.045,p0+dd*.095+[0,-.005,0]],[.0007,.0005,.0002],4);M.add(v*k+O,t,lin([.10,.09,.09]),.4,0,GLOSS,one(len(v),Hd))   # ひげ
    sv,sw=shirt(M,P,J,Wv,dict(lo=.985,gi=1,fine=1,arm=.150,col=[.060,.085,.165],trim=[.66,.12,.06],side=.045,knots=()))
    pv,pt,pw=pants(P,J,Wv,top+.02,hem,1.25,11);n=noise3(pv,5,9);pc=np.tile([.56,.085,.045],(len(pv),1))*(1+.26*(n[:,None]-.5));cv=cavity(pv,pt,normals(pv,pt),4);pc*=(1-.38*sm(0,.004,cv))[:,None];pc=mixc(pc,[.30,.10,.07],.35*sm(.52,.40,pv[:,1])*noise3(pv,14,4));M.add(pv,pt,lin(pc),.86,0,CLOTH,pw)
    q=np.abs(sv[:,0])<.2;belt(M,J,np.r_[pv,sv[q]],np.r_[pw,sw[q]],1.03,.046,[.72,.60,.34],1.);chars.BELT.clear()
    # しっぽ：ふさふさ（まん中が 太い）。先は 灰
    pts=[];m=30;b0=np.array([0,.93,pv[(np.abs(pv[:,0])<.03)&(np.abs(pv[:,1]-.93)<.03),2].min()+.03])
    for i in range(m):u=i/(m-1);pts.append(b0+[0,-.40*np.sin(u*2.0)*(1-.35*u)+.22*u*u,-.80*u])
    uu=np.linspace(0,1,m);v,t=tube(pts,np.interp(uu,[0,.10,.45,.72,.92,1],[.022,.034,.072,.070,.034,.006]),18);u=np.clip(((v[:,None]-np.array(pts)[None])**2).sum(2).argmin(1)/(m-1),0,1);c=np.tile(WH,(len(v),1))*(1+.12*(noise3(v,8,31)[:,None]-.5));c=mixc(c,ASH*.8,sm(.74,.90,u+.10*(noise3(v,14,32)-.5)));tw=np.zeros((len(v),6));q=u*5.999
    for i in range(6):tw[:,i]=np.clip(1-np.abs(q-i-.5),0,1)
    tw/=tw.sum(1,keepdims=True);chars.TAIL.append((v,t,lin(c),normals(v,t),tw,[np.array(pts[int(i*(m-1)/6)]) for i in range(6)]));return M.out(),J,None
