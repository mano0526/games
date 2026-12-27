# 人：なめらかな 式（距離の 場）から 形を 作る。顔の 絵は web/face.js が 描く（この形に はる）
# 使い方： python chara.py 出力先 [名前…]　座標は ゲームと同じ（x＝本人の左、y 上、z 前）
import numpy as np,sys,os,json,gzip,math
from skimage.measure import marching_cubes
import fast_simplification as fs
A=np.array
BN=['hips','spine','chest','neck','head','shL','uaL','laL','haL','fgL','fhL','thL','shR','uaR','laR','haR','fgR','fhR','thR','ulL','llL','ftL','toL','ulR','llR','ftR','toR','h1','h2','h3','g1','g2','g3','s1','s2','s3']
def skel(o):
    J=dict(hips=(0,.775,0),spine=(0,.88,0),chest=(0,1.01,0),neck=(0,1.195,-.012),head=(0,1.25,-.004));w=o.get('sw',.128);a=math.radians(48);d=A([math.sin(a),-math.cos(a),0]);
    s=A([w,1.152,-.008]);J['shL']=(.035,1.15,-.005);J['uaL']=tuple(s);e=s+d*.205;J['laL']=tuple(e);h=e+d*.195;J['haL']=tuple(h);f=h+d*.075;J['fgL']=tuple(f);J['fhL']=tuple(f+d*.036);J['thL']=tuple(h+d*.024+A([-.004,.0,.026]))
    J['ulL']=(.076,.765,0);J['llL']=(.084,.425,.008);J['ftL']=(.088,.095,-.018);J['toL']=(.092,.03,.075)
    for k in list(J):
        if k.endswith('L'):J[k[:-1]+'R']=(-J[k][0],J[k][1],J[k][2])
    J.update(o.get('J',{}))
    for k in BN:J.setdefault(k,J['head'])
    return {k:A(v,float) for k,v in J.items()},d
# ---- 距離の 場
L2=lambda p:np.sqrt((p*p).sum(-1))
def cone(a,b,ra,rb,sq=None):# 太さの かわる 棒。sq＝断面の つぶし（x,y,z 倍）
    a=A(a,float);b=A(b,float);s=A(sq or (1,1,1),float)
    def f(p):
        q=(p-a)/s;d=(b-a)/s;h=np.clip((q@d)/(d@d),0,1);return (L2(q-h[...,None]*d)-(ra+(rb-ra)*h))*s.min()
    return f
def ell(c,r):
    c=A(c,float);r=A(r,float)
    def f(p):q=(p-c)/r;k=L2(q);g=L2(q/r)+1e-9;return k*(k-1)/g
    return f
def box(c,h,r=.01,rot=None):
    c=A(c,float);h=A(h,float)-r
    def f(p):
        q=p-c
        if rot is not None:q=q@rot
        q=np.abs(q)-h;return L2(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
    return f
def smin(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def U(k,*F):
    def f(p):
        r=F[0](p)
        for g in F[1:]:r=smin(r,g(p),k)
        return r
    return f
def Sub(f,g,k=.01):return lambda p:-smin(-f(p),g(p),k)
def Int(f,g,k=.01):return lambda p:-smin(-f(p),-g(p),k)
def off(f,d):return lambda p:f(p)-d
def shell(f,t):return lambda p:np.abs(f(p))-t
def plane(n,d):n=A(n,float);n=n/np.linalg.norm(n);return lambda p:p@n-d
def mir(f):return lambda p:f(p*A([-1,1,1]))
def both(f):return lambda p:np.minimum(f(p),f(p*A([-1,1,1])))
def noise(f,amp,fr,seed=0):
    r=np.random.default_rng(seed);W=r.normal(size=(5,3))*fr;ph=r.random(5)*6.28
    return lambda p:f(p)+amp*sum(np.sin(p@W[i]+ph[i]) for i in range(5))/2.2
# ---- 部品
class Char:
    def __init__(s,name,o):s.name=name;s.o=o;s.J,s.d=skel(o);s.V=[];s.N=[];s.F=[];s.C=[];s.U=[];s.W=[];s.I=[];s.n=0;s.log=[]
    def seg(s,b):# 骨の 線
        J=s.J;E=dict(hips=('hips','spine'),spine=('spine','chest'),chest=('chest','neck'),neck=('neck','head'),shL=('shL','uaL'),uaL=('uaL','laL'),laL=('laL','haL'),haL=('haL','fgL'),fgL=('fgL','fhL'),ulL=('ulL','llL'),llL=('llL','ftL'),ftL=('ftL','toL'))
        for k in list(E):
            if k.endswith('L'):E[k[:-1]+'R']=(k[:-1]+'R',E[k][1][:-1]+'R')
        for c in 'hgs':E[c+'1']=(c+'1',c+'2');E[c+'2']=(c+'2',c+'3')
        a=J[b]
        if b in E:return a,J[E[b][1]]
        if b=='head':return a,a+A([0,.28,0])
        if b[:2]in('fh','th'):return a,a+s.d*A([1 if b.endswith('L') else -1,1,1])*.03
        if b[:2]=='to':return a,a+A([0,0,.06])
        return a,a+(a-J[b[0]+'2'])*1.0
    def weights(s,v,bones,sharp=5.):
        D=[]
        for b in bones:
            a,e=s.seg(b);d=e-a;h=np.clip(((v-a)@d)/(d@d+1e-9),0,1);D.append(L2(v-a-h[:,None]*d))
        D=np.stack(D,1);m=D.min(1,keepdims=True);w=1/(D+.012)**sharp;w/=w.max(1,keepdims=True);w[w<.04]=0;k=min(4,len(bones));ix=np.argsort(-w,1)[:,:k];ww=np.take_along_axis(w,ix,1);ww/=ww.sum(1,keepdims=True)
        id=A([BN.index(b) for b in bones])[ix]
        if k<4:id=np.pad(id,((0,0),(0,4-k)));ww=np.pad(ww,((0,0),(0,4-k)))
        return id,ww
    def add(s,v,n,f,col,bones,uv=None,sharp=5.,w=None):
        id,ww=w if w else s.weights(v,bones,sharp);s.V.append(v);s.N.append(n);s.F.append(f+s.n);s.C.append(np.full(len(v),col));s.U.append(uv if uv is not None else np.zeros((len(v),2)));s.I.append(id);s.W.append(ww);s.n+=len(v)
    def sdf(s,f,lo,hi,col,bones,res=.006,n=2000,uv=None,sharp=5.,name=''):
        lo=A(lo,float);hi=A(hi,float);g=[np.arange(lo[i],hi[i]+res,res) for i in range(3)];P=np.stack(np.meshgrid(*g,indexing='ij'),-1);D=f(P.reshape(-1,3)).reshape(P.shape[:3])
        if D.min()>=0 or D.max()<=0:raise Exception('から '+name)
        v,t,_,_=marching_cubes(D,0,spacing=(res,)*3);v=v+lo;t=t[:,::-1]
        if len(t)>n:v,t=fs.simplify(v.astype('f4'),t.astype('i4'),1-n/len(t),agg=2);v=v.astype(float)
        for _ in range(2):
            e=2e-3;G=np.stack([f(v+A(x)*e)-f(v-A(x)*e) for x in((1,0,0),(0,1,0),(0,0,1))],1)/(2*e);l=(G**2).sum(1,keepdims=True)+1e-6;st=f(v)[:,None]*G/l;v=v-np.clip(st,-res,res)
        N=G/np.sqrt(l);fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
        if ((fn*N[t[:,0]]).sum(1)>0).mean()<.5:t=t[:,::-1]
        s.add(v,N,t,col,bones,uv(v) if uv else None,sharp);s.log.append((name,len(t)));return v
    # 髪の ふさ：曲がった 先細りの 板
    def lock(s,P,w,th,col,bones,out,prof=None,n=9,sharp=6.,tw=0):
        P=[A(p,float) for p in P];T=np.linspace(0,1,n+1);k=len(P)-1;B=lambda t:sum(math.comb(k,i)*(1-t)**(k-i)*t**i*P[i] for i in range(k+1));c=A([B(t) for t in T]);tg=np.gradient(c,axis=0);tg/=np.linalg.norm(tg,axis=1)[:,None]
        M=12;a=np.arange(M)/M*2*np.pi;V=[];N=[]
        for j,t in enumerate(T):
            o=out(c[j]) if callable(out) else A(out,float);sd=np.cross(tg[j],o);sd/=np.linalg.norm(sd)+1e-9;o=np.cross(sd,tg[j])
            if tw:q=tw*t;sd,o=sd*math.cos(q)+o*math.sin(q),o*math.cos(q)-sd*math.sin(q)
            r=(prof(t) if prof else (min(1,.55+t*2.2)*(1-t**2.6)**.75))
            ww=max(w*r,.0006);hh=max(th*r**.7,.0005)
            x=np.sign(np.cos(a))*np.abs(np.cos(a))**.9;y=np.sin(a);y=np.where(y>0,y,y*.55)
            V.append(c[j]+np.outer(x*ww,sd)+np.outer(y*hh,o));nn=np.outer(x/ww*.8,sd)+np.outer(y/hh,o);nn=nn/np.linalg.norm(nn,axis=1)[:,None];N.append(nn)
        V=np.concatenate(V);N=np.concatenate(N);F=[]
        for j in range(n):
            for i in range(M):p,q=j*M+i,j*M+(i+1)%M;F+=[(p,q,p+M),(q,q+M,p+M)]
        F+=[(0,i+1,i) for i in range(1,M-1)];F+=[(n*M,n*M+i,n*M+i+1) for i in range(1,M-1)];F=A(F);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
        if ((fn*N[F[:,0]]).sum(1)).sum()<0:F=F[:,::-1]
        s.add(V,N,F,col,bones,None,sharp)
    def save(s,out):
        V=np.concatenate(s.V).astype('f4');N=np.concatenate(s.N);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;F=np.concatenate(s.F).astype('u2' if s.n<65536 else 'u4');C=np.concatenate(s.C).astype('u1');UV=np.concatenate(s.U).astype('f4');I=np.concatenate(s.I).astype('u1');W=np.round(np.concatenate(s.W)*255).astype(int);W[:,0]+=255-W.sum(1);W=W.astype('u1')
        q=np.round(V/2*32767).astype('i2');nn=np.round(N*127).astype('i1');u=np.round(np.clip(UV,-1,1)*32767).astype('i2');v4=np.zeros((len(V),4),'i2');v4[:,:3]=q;v4[:,3]=C;n4=np.zeros((len(V),4),'i1');n4[:,:3]=nn
        h=dict(v=len(V),f=int(F.size),i32=int(F.dtype=='u4'),J=[[round(float(x),4) for x in s.J[b]] for b in BN],B=BN,head=s.hd)
        b=json.dumps(h).encode();b+=b' '*((4-(len(b)+4)%4)%4);raw=np.uint32(len(b)).tobytes()+b+v4.tobytes()+n4.tobytes()+u.tobytes()+I.tobytes()+W.tobytes()+F.tobytes()
        open(f'{out}/{s.name}.bin.gz','wb').write(gzip.compress(raw,9));print(s.name,len(V),'点',F.size//3,'面',os.path.getsize(f'{out}/{s.name}.bin.gz')//1024,'KB',flush=True)
# 色の番号：0 肌 1 顔 2 髪 3 上着 4 上着の さし色 5 ズボン 6 くつ 7 手ぶくろ 8 金具 9 ベルト 10 中の服・えり巻き 11 くつ底 12 髪かざり 13 めがね 14 髪の うら 15 くつ下
def body(c):
    o=c.o;J=c.J;d=c.d;bw=o.get('bw',1.);S=lambda f:both(f)
    # ---- 頭
    hs=o.get('hs',1.);hc=A([0,1.412,-.012]);H=lambda x,y,z:hc+A([x,y,z])*hs;c.hd=dict(c=[float(x) for x in hc],s=hs)
    sk=ell(H(0,.018,-.006),A([.122,.128,.132])*hs);jw=cone(H(0,-.05,.022),H(0,-.112,.062),.082*hs,.026*hs,(1.0,1,1));ck=both(ell(H(.045,-.055,.045),A([.056,.056,.056])*hs))
    fc=U(.05,sk,jw,ck);
    # 目の くぼみは 作らず、正面を ゆるく 平らに
    fc=Int(fc,plane((0,.10,1),float(H(0,0,.128)@(A([0,.10,1])/np.linalg.norm([0,.1,1])))),.05)
    ns=cone(H(0,-.026,.110),H(0,-.041,.127),.008*hs,.0045*hs);fc=U(.022,fc,ns)
    er=both(Sub(ell(H(.124,-.012,-.012),A([.014,.032,.022])*hs),ell(H(.138,-.010,-.002),A([.010,.019,.012])*hs),.008));hd=U(.012,fc,er);c.face=fc
    lo,hi=H(-.15,-.16,-.16),H(.15,.16,.15);R=.112*hs;uv=lambda v:np.stack([(v[:,0]-hc[0])/R,(v[:,1]-(hc[1]-.022*hs))/R],1)*np.where(v[:,2:3]>hc[2]+.02*hs,1,0)-np.where(v[:,2:3]>hc[2]+.02*hs,0,1)
    c.sdf(hd,lo,hi,1,['head'],.0045,9000,uv,name='head')
    nk=cone((0,1.13,-.014),(0,1.305,-.010),.047*o.get('nw',1),.043*o.get('nw',1));c.sdf(nk,(-.08,1.12,-.08),(.08,1.31,.07),0,['chest','neck','head'],.007,300,sharp=4,name='neck')
    # ---- 手（手ぶくろ。指を 軽く 曲げた 形）
    h=J['haL'];sd=np.cross(d,A([0,0,1]));z=A([0,0,1.]);P=lambda a,b,q:h+d*a+z*b+sd*q  # a 指の 方、b 前（親指側）、q 手の甲
    hs2=o.get('hg',1.12);
    palm=box(P(.043,.0,0),(.037*hs2,.036*hs2,.0175*hs2),.016,rot=np.stack([d,z,sd],1));F=[palm]
    for i,(b,l) in enumerate(((.0275,.88),(.0095,1.0),(-.0085,.95),(-.0262,.78))):
        a0=P(.074,b*hs2,0);a1=P(.074+.036*l,b*1.06*hs2,-.004);a2=P(.074+.068*l,b*1.05*hs2,-.016);F+=[U(.004,cone(a0,a1,.0108*hs2,.0102*hs2),cone(a1,a2,.0102*hs2,.0088*hs2))]
    hand=lambda p:smin(palm(p),np.min([g(p) for g in F[1:]],0),.010);t0=P(.018,.026*hs2,-.004);t1=P(.047,.052*hs2,-.012);t2=P(.075,.060*hs2,-.020);th=U(.006,cone(t0,t1,.0145*hs2,.0118*hs2),cone(t1,t2,.0118*hs2,.0095*hs2));gl=U(.014,hand,th)
    cf=cone(h-d*.034,h+d*.012,.0335*hs2,.0275*hs2)
    for m,sx in(('L',1),('R',-1)):
        q=lambda f,sx=sx:(lambda p:f(p*A([sx,1,1])));b=h.copy();b[0]*=sx;c.sdf(q(gl),b-.13,b+.13,7,['ha'+m,'fg'+m,'fh'+m,'th'+m],.0042,2200,sharp=7,name='hand');c.sdf(q(cf),b-.09,b+.09,9 if o.get('cuff',1)==1 else 4,['la'+m,'ha'+m],.005,360,name='cuff')
    # ---- 足（登山ぐつ）
    a=J['ftL'];t=J['toL'];x=a[0]
    bt=U(.03,cone((x,.150,-.022),(x,.075,-.020),.049,.047),cone((x+.001,.058,-.032),(x+.005,.052,.075),.040,.043,(1.0,.88,1)),ell((x+.005,.050,.085),(.046,.043,.050)));bt=Int(bt,plane((0,-1,0),-.017),.008)
    so=Int(Int(off(bt,.0075),plane((0,1,0),.026),.006),plane((0,-1,0),0),.006);ank=cone((x,.158,-.021),(x,.176,-.021),.0535,.0525)
    tg=box((x,.105,.034),(.016,.045,.012),.008);la=lambda p:np.min([cone((x-.022,y0,z0),(x+.022,y0+.004,z0),.0042,.0042)(p) for y0,z0 in((.128,.031),(.108,.036),(.090,.046))],0)
    for m,sx in(('L',1),('R',-1)):
        q=lambda f,sx=sx:(lambda p:f(p*A([sx,1,1])));B=lambda l,u:(A([min(l[0]*sx,u[0]*sx),l[1],l[2]]),A([max(l[0]*sx,u[0]*sx),u[1],u[2]]))
        for f,co,n in((bt,6,1500),(so,11,700),(ank,15 if o.get('sock') else 4,360),(la,9,260)):l,u=B((.02,-.01,-.10),(.17,.24,.16));c.sdf(q(f),l,u,co,['ll'+m,'ft'+m,'to'+m] if f is not ank else ['ll'+m,'ft'+m],.0055 if f is not la else .0035,n,sharp=6,name='boot')
def torso(c,o):# 上着の 芯
    bw=o.get('bw',1.);return U(.06,cone((0,.80,0),(0,.90,0),.118*bw,.104*bw,(1.06,1,.84)),cone((0,.90,0),(0,1.06,.004),.106*bw,.112*bw,(1.10,1,.84)),both(cone((.06,1.115,-.004),(o.get('sw',.128)-.008,1.128,-.008),.062*bw,.052*bw)),cone((0,1.10,-.006),(0,1.19,-.012),.075,.050))
def legs(c,o,r=(.086,.064,.056),hem=.17,fold=.0025):
    J=c.J;x0,x1,x2=J['ulL'][0],J['llL'][0],J['ftL'][0];pel=cone((0,.80,0),(0,.775,0),.112*o.get('bw',1.),.112*o.get('bw',1.),(1.08,1,.86))
    k=J['llL'];ym=hem
    lg=U(.05,cone((x0,.75,0),(x1,.43,.006),r[0],r[1]),cone((x1,.43,.006),(x2,ym,-.018),r[1],r[2]))
    f=lambda p:smin(pel(p),np.minimum(lg(p),lg(p*A([-1,1,1]))),.035)
    f=noise(f,fold,38,3);f=Int(f,plane((0,-1,0),-ym),.006);return Int(f,plane((0,1,0),.858),.004)
def sleeve(c,o,r=(.060,.050,.045),end=.88,fold=.0022,start=0):
    J=c.J;a=J['uaL'];e=J['laL'];h=J['haL'];q=e+(h-e)*end;f=U(.03,cone(a-c.d*.01,e,r[0],r[1]),cone(e,q,r[1],r[2]));f=noise(f,fold,46,5)
    n=c.d;return Int(f,plane(n,float(q@n)),.006)
def base_out(c,o):
    """みんな 同じ しくみの 服：上着・そで・えり・ベルト・ハーネス"""
    J=c.J;bw=o.get('bw',1.);tor=torso(c,o);TB=['hips','spine','chest','shL','shR','uaL','uaR'];hem=o.get('hem',.80);lo,hi=(-.27,min(.68,hem-.03),-.22),(.27,1.30,.22)
    fl=o.get('flare',.0);jk=off(tor,.012);
    if hem<.72:TB+=['ulL','ulR']
    if fl:jk=U(.03,jk,cone((0,.90,0),(0,hem,0),.108*bw,(.120+fl)*bw,(1.06,1,.88)))
    jk=noise(jk,.0022,34,1);jk=Int(jk,plane((0,-1,0),-hem),.006);jk=Int(jk,plane((0,1,-.10),1.196),.008)
    c.sdf(jk,lo,hi,3,TB,.0062,3400,sharp=4.5,name='jacket')
    band=Int(Int(off(jk,.0085),plane((0,1,0),hem+.030),.004),plane((0,-1,0),-hem+.004),.004);c.sdf(band,lo,hi,4 if o.get('trim',1) else 3,['hips','ulL','ulR'] if hem<.72 else ['hips','spine'] if hem<.84 else ['hips','spine','chest'],.005,1600,sharp=4,name='hem')
    # 前の ひらき・ファスナー
    zp=Int(off(jk,.007),box((0,1.0,.16),(.008,.30,.12),.002),.002);c.sdf(zp,(-.03,hem,0),(.03,1.22,.2),4,['hips','spine','chest'],.0036,420,sharp=4,name='zip')
    if o.get('pocket',1):
        for sx in(1,-1):
            pk=Int(off(jk,.010),box((sx*.066,o.get('py',.925),.12),(.034,.026,.09),.008),.004);c.sdf(pk,(-.14,.8,.02),(.14,1.1,.2),4 if o.get('pocket')==2 else 3,['spine','chest','hips'],.0045,360,sharp=4,name='pocket')
    # 肩の 切りかえ
    if o.get('yoke'):yk=Int(off(jk,.0065),lambda p:-(p[...,1]-1.075+.05*np.abs(p[...,0])),.003);c.sdf(yk,lo,hi,4,TB,.0055,1700,sharp=4.5,name='yoke')
    sr=o.get('sr',(.061,.051,.046));sl=sleeve(c,o,sr,o.get('send',.90))
    for m,sx in(('L',1),('R',-1)):
        q=lambda f,sx=sx:(lambda p:f(p*A([sx,1,1])));B=(A([.03 if sx>0 else -.52,.80,-.12]),A([.52 if sx>0 else -.03,1.25,.12]));BB=['chest','sh'+m,'ua'+m,'la'+m]
        c.sdf(q(sl),*B,3 if o.get('slv',1) else 0,BB,.0060,1700,sharp=5,name='sleeve')
        if o.get('slv',1):
            e=J['laL'];h=J['haL'];qv=e+(h-e)*o.get('send',.90);cu=cone(qv-c.d*.030,qv+c.d*.002,sr[2]+.0055,sr[2]+.004);c.sdf(q(cu),*B,4,['la'+m],.0055,420,name='slcuff')
            if o.get('stripe'):a=J['uaL']+c.d*.085;st=Int(off(sl,.0062),lambda p,a=a:np.abs((p-a)@c.d)-.012,.002);c.sdf(q(st),*B,4,['ua'+m],.0045,700,name='stripe')
    # えり
    if o.get('collar','stand')=='stand':
        co=Int(shell(cone((0,1.15,-.012),(0,1.262,-.006),.078,.074,(1.05,1,1.0)),.0075),plane((0,-1,0),-1.168),.004);co=Int(co,plane((0,1,-.22),1.247),.005);co=Sub(co,lambda p:np.maximum(np.abs(p[...,0])-(.010+np.maximum(p[...,1]-1.17,0)*.42),-p[...,2]),.006);c.sdf(co,(-.12,1.13,-.12),(.12,1.29,.12),4 if o.get('colt',1) else 3,['chest','neck'],.0048,1500,sharp=3,name='collar')
    # ベルト・腰の 輪（鎖が つく所）
    bl=Int(Int(off(torso(c,o),.019+o.get('bel',0)),plane((0,1,0),.878),.003),plane((0,-1,0),-.842),.003);c.sdf(bl,(-.2,.82,-.2),(.2,.9,.2),9,['hips','spine'],.0052,900,sharp=4,name='belt')
    def tor_r(ct,ax,R,r):
        ct=A(ct,float);ax=A(ax,float);ax/=np.linalg.norm(ax)
        def f(p):q=p-ct;h=q@ax;l=L2(q-h[...,None]*ax);return np.sqrt((l-R)**2+h*h)-r
        return f
    for zz in(1,-1):
        zf=zz*(.112*bw*.84+.031+o.get('bel',0));c.sdf(tor_r((0,.856,zf),(1,0,.0),.020,.0052),(-.05,.81,zf-.05),(.05,.91,zf+.05),8,['hips'],.0032,700,name='ring')
    # 太ももの 輪（ハーネス）
    if o.get('harn',0):
        for m,sx in(('L',1),('R',-1)):
            x=J['ulL'][0];hr=cone((x,.705,0),(x+.001,.685,0),.0985*o.get('hrn',1),.0965*o.get('hrn',1));c.sdf(lambda p,sx=sx:hr(p*A([sx,1,1])),(-.2,.62,-.14),(.2,.78,.14),9,['ul'+m],.0062,420,name='harness')
def scarf(c,o):
    J=c.J;t=noise(U(.02,cone((-.045,1.205,.030),(.045,1.212,.030),.036,.036),cone((.045,1.212,.030),(.058,1.222,-.040),.036,.033),cone((.058,1.222,-.040),(-.058,1.222,-.040),.033,.033),cone((-.058,1.222,-.040),(-.045,1.205,.030),.033,.036)),.0025,40,8);c.sdf(t,(-.13,1.13,-.12),(.13,1.29,.11),10,['chest','neck'],.0052,1700,sharp=3,name='scarf')
    s1,s2,s3=J['s1'],J['s2'],J['s3'];e=s3+(s3-s2)*1.1;pr=lambda t:.62+.38*t if t<.93 else .9*(1-(t-.93)*4)
    c.lock([s1,s2,s3,e],.034,.009,10,['chest','s1','s2','s3'],(0,.15,-1),pr,12);c.lock([s1+A([.02,.0,.004]),s2+A([.045,.01,.004]),(s3+s2)/2+A([.06,.0,.0]),s3+A([.06,.02,0])],.030,.008,10,['chest','s1','s2','s3'],(0,.15,-1),pr,10)
def cap(c,cut,d=.013,col=2,n=2600):
    f=Int(off(c.face,d),cut,.010);c.sdf(f,(-.17,1.24,-.19),(.17,1.60,.17),col,['head'],.0055,n,name='haircap')
rad=lambda ct:(lambda p:(p-A(ct))/np.linalg.norm(p-A(ct)))
