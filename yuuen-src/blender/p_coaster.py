# ジェットコースター：線路・支柱・巻き上げの塔・乗り場・車両
from pw import *
import coaster as CO
from scipy.spatial import cKDTree as KD
import terr
def sea(x,z): return float(terr.H(x,z))-.05
def car(front):
    g=M();sh=Mt('paint','#ffffff',wear=.16,rough=-.25);tr=Mt('paint',PAL['must'],wear=.18,rough=-.2);dk=Mt('steel','#30343a',rough=.0,metal=.7);st=Mt('steel','#9aa0a5',metal=1.,rough=-.1);rb=Mt('rubber','#262626');le=Mt('leather','#2c2f36',rough=.05);li=Mt('wall','#4a4f57')
    # 車体：U字の 断面を 前後に
    def sec(w,h,b,n=9): # 左の ふち → 底 → 右の ふち
        a=np.linspace(0,np.pi/2,n);r=.26;L=[(-w,h)]+[(-w+r-r*np.cos(t),b+r-r*np.sin(t)) for t in a];return np.array(L+[(-x,y) for x,y in L[::-1]])
    zs=[-1.12,-1.06,-.7,0,.7,1.02,1.12];ws=[.60,.66,.69,.70,.69,.66,.60];hs=[.62,.66,.70,.64,.70,.74,.70];bs=[.22,.16,.13,.13,.13,.15,.20]
    if front: zs=zs[:-1]+[1.25,1.55,1.82,2.0,2.06];ws=ws[:-1]+[.655,.60,.48,.28,.06];hs=hs[:-1]+[.76,.66,.50,.38,.32];bs=bs[:-1]+[.15,.17,.21,.26,.30]
    S=[sec(w,h,b) for w,h,b in zip(ws,hs,bs)];P=np.array([np.c_[s[:,0],s[:,1],np.full(len(s),z)] for s,z in zip(S,zs)]);
    from scipy.interpolate import PchipInterpolator as PI
    zz=np.linspace(zs[0],zs[-1],26 if front else 14);P=PI(zs,P,axis=0)(zz);P[:,:,2]=zz[:,None];g.grid(P,sh);Pi=P*[.955,1,1]+[0,.03,0];g.grid(Pi,li,flip=True)
    if front: # 前の ふた
        t=np.linspace(0,1,9);k=[i for i,z in enumerate(zz) if z>=1.0];Q=[]
        for i in k: a,b=P[i,0],P[i,-1];h=.10*np.clip((zz[i]-1.0)/.25,0,1)*np.clip((2.06-zz[i])/.6,0,1);Q.append(np.stack([a+(b-a)*s+[0,h*np.sin(np.pi*s),0] for s in t]))
        g.grid(np.array(Q),sh,flip=True);g.poly(P[k[0]][::-1]*[.95,1,1],[0,0,-1],li)
        for sx in (1,-1): g.ball((sx*.40,.50,1.60),(.10,.075,.12),Mt('plaster','#fff3d6',emi=1),14,8,rotY(sx*.35));g.tube([np.array([sx*.40,.50,1.60])+rotY(sx*.35)@np.array([np.cos(a)*.115,np.sin(a)*.09,.045]) for a in np.linspace(0,2*np.pi,18,endpoint=False)],.014,st,6,loop=True)
        # かもめの 印（すじ）
        for j,(y0,c) in enumerate(((.60,PAL['must']),(.52,PAL['white']))):
            for sx in (1,-1): i=np.array([PI(zs,ws)(z)*1.004 for z in np.linspace(-1,1.7,20)]);z=np.linspace(-1,1.7,20);hh=PI(zs,hs)(z);g.grid(np.stack([np.stack([sx*i,hh*0+y0-.10*np.clip(z-1.,0,1)-d,z],1) for d in (0,.045)]),Mt('paint',c,wear=.2,rough=-.2),flip=sx>0)
    else:
        for z,s in ((zz[0],-1),(zz[-1],1)): i=0 if s<0 else -1;g.poly(P[i],[0,0,s],sh)
        for sx in (1,-1): g.grid(np.stack([np.stack([np.full(12,sx*.705),np.full(12,.60-d),np.linspace(-1.0,1.0,12)],1) for d in (0,.05)]),tr,flip=sx>0)
    if front: g.poly(P[0],[0,0,-1],sh)
    for e in (0,-1): g.tube(P[:(len(P) if not front else 17),e]+[0,.0,0],.024,tr,8) # ふちの 管
    g.box((0,.17,0),(1.24,.06,2.1),Mt('plate','#5a5f66',metal=.8),.01)
    # 席 2列
    for z in (-.62,.42):
        for sx in (1,-1):
            x=sx*.325;P_=spline([(x,.44,z+.40),(x,.46,z+.24),(x,.40,z+.02),(x,.44,z-.14),(x,.78,z-.24),(x,1.08,z-.30),(x,1.30,z-.31),(x,1.40,z-.27)],4);g.sweep(rect(.50,.13,.06,3),P_,le,up=(0,0,1) if 0 else (0,1,0),scale=np.interp(np.linspace(0,1,len(P_)),[0,.55,.78,.86,1],[1,1,.86,.62,.5]))
            for s2 in (1,-1): g.ball((x+s2*.235,.74,z-.18),(.055,.30,.10),le,10,8,rotX(-.22))
            g.box((x,.30,z+.05),(.5,.22,.5),dk,.03)
    # 台車と 車輪
    for z in (-.78,.78):
        g.box((0,.03,z),(1.0,.14,.34),dk,.03)
        for sx in (1,-1):
            g.box((sx*.60,.0,z),(.09,.46,.52),dk,.02)
            for dz in (-.17,.17):
                g.lathe([(0,-.045),(.085,-.045),(.105,-.03),(.105,.03),(.085,.045),(0,.045)],rb,16,(sx*.55,.175,z+dz),rotZ(np.pi/2));g.lathe([(0,.0),(.05,.0),(.05,.05),(0,.05)],st,10,(sx*.65,.175,z+dz),rotZ(-sx*np.pi/2));g.lathe([(0,-.035),(.075,-.035),(.075,.035),(0,.035)],rb,14,(sx*.55,-.155,z+dz),rotZ(np.pi/2))
            g.lathe([(0,-.035),(.075,-.035),(.075,.035),(0,.035)],rb,14,(sx*.70,.0,z))
    g.rod((0,.10,-1.1),(0,.10,-1.42),.045,dk,8)
    return g
def bar(): # ひざの 押さえ。まわる軸が もと
    g=M();st=Mt('steel','#c9ced2',metal=1.,rough=-.2);le=Mt('leather','#b8362b')
    for sx in (1,-1): g.tube(spline([(sx*.20,0,0),(sx*.21,.24,.02),(sx*.18,.36,-.14),(sx*.10,.36,-.30)],5),.024,st,8)
    g.tube([(-.17,.355,-.27),(0,.35,-.30),(.17,.355,-.27)],.055,le,12);g.tube(spline([(-.13,.40,-.16),(-.13,.52,-.17),(.13,.52,-.17),(.13,.40,-.16)],5),.017,st,8);g.rod((-.28,0,0),(.28,0,0),.03,st,8);return g
def make(W):
    w=CO.world();C,T,U,R,X=w['C'],w['T'],w['U'],w['R'],w['X'];ds=w['ds'];N=len(C);q=np.arange(N)*ds
    rl=Mt('paint',PAL['coral'],wear=.42,rough=-.12);sp=Mt('paint',PAL['coral'],wear=.40,rough=-.05);su=Mt('paint',PAL['white'],wear=.5,rough=.0);st=Mt('steel','#8b9095',metal=1.);co=Mt('conc','#cfc9bd');pl=Mt('plate','#7b8086',metal=.9)
    F=np.stack([R,U,T],2);wrap=lambda a,i:np.take(a,i,axis=0,mode='wrap');SEG=40
    st_i=(q<27)|(q>w['L']-15)
    for a in range(0,N,SEG):
        g=M();i=np.arange(a,min(a+SEG,N)+1);c,f=wrap(C,i),wrap(F,i)
        for sx in (1,-1): g.sweep(circ_(.072,9),c+f[:,:,0]*sx*.55,rl,f,caps=False)
        g.sweep(circ_(.17,12),c-f[:,:,1]*.60,sp,f,caps=False)
        for k in range(a,min(a+SEG,N),4):
            c0,f0=C[k%N],F[k%N];s0=c0-f0[:,1]*.60
            for sx in (1,-1): g.beam(c0+f0[:,0]*sx*.55-f0[:,1]*.05,s0+f0[:,0]*sx*.10,.06,.11,sp,f0[:,2],.008)
            g.beam(c0+f0[:,0]*.52-f0[:,1]*.075,c0-f0[:,0]*.52-f0[:,1]*.075,.07,.05,sp,f0[:,1],.006)
        # つなぎの つば（10mごと）
        c0,f0=C[a],F[a];g.push(c0-f0[:,1]*.6,f0@rotX(np.pi/2));g.lathe([(.16,-.05),(.27,-.05),(.27,.05),(.16,.05)],sp,16);g.pop()
        W.put(g)
    # 巻き上げの くさり・歩く道・手すり
    li=[i for i in range(N) if w['lift'][0]-1<q[i]<w['lift'][1]+1]
    for a in range(0,len(li)-1,SEG):
        g=M();i=np.array(li[a:a+SEG+1]);c,f=C[i],F[i];g.sweep(rect(.10,.03),c-f[:,:,1]*.03,st,f,smooth=False);g.sweep(rect(.20,.05),c-f[:,:,1]*.10,Mt('steel','#5a5f66',metal=.8),f,smooth=False)
        o=c+f[:,:,0]*1.12-f[:,:,1]*.32;up=np.stack([np.cross([0,1,0],f[:,:,2]),np.tile([0,1.,0],(len(i),1)),f[:,:,2]],2);g.sweep(rect(.62,.04),o,pl,f,smooth=False);g.sweep(circ_(.022,6),o+f[:,:,0]*.30+[0,1.0,0],su,f);g.sweep(circ_(.014,5),o+f[:,:,0]*.30+[0,.5,0],su,f)
        for k in range(0,len(i),6): p=o[k]+f[k][:,0]*.30;g.rod(p,p+[0,1.,0],.018,su,6);g.beam(o[k]-f[k][:,0]*.3,c[k]-f[k][:,1]*.6,.05,.05,su)
        W.put(g)
        for k in range(0,len(i),2):
            p=o[k]+f[k][:,0]*.30+[0,1.03,0];W.bulb(p,0,1,(a+k)%64/64,.04)
    # 線路に そう 電飾（夜に 走る 光）
    lo=-9
    for i in range(N):
        if q[i]-lo<1.15: continue
        lo=q[i];c0,f0=C[i],F[i]
        for sx in(1,-1): W.bulb(c0+f0[:,0]*sx*.66-f0[:,1]*.05,[0,3][int(q[i]//46)%2],4,(q[i]/30)%1,.046)
    # 支柱：下に ほかの 線路が 無い所をさがして 立てる
    t2=KD(C[:,[0,2]]);cols=[];LAST=-99
    def free(x,z,y,i,r=1.75):
        for j in t2.query_ball_point([x,z],r):
            if C[j,1]<y-1.2 or (abs(C[j,1]-y)<=1.2 and min(abs(i-j),N-abs(i-j))*ds>6): return 0
        if -90<x<-54 and -20<z<20: return 0
        return all((x-a)**2+(z-b)**2>9 for a,b in cols)
    inv=(U[:,1]<.35)
    i=0
    while i<N:
        ok=0
        if not inv[i] and not st_i[i] and C[i,1]>2.6 or (C[i,1]<=2.6 and not st_i[i] and not inv[i]):
            s0=C[i]-U[i]*.62
            for off in (0,.0,1.6,-1.6,2.6,-2.6,3.6,-3.6):
                h=np.array([R[i][0],0,R[i][2]]);h/=max(np.linalg.norm(h),1e-6);b=s0+h*off
                if free(b[0],b[2],s0[1],i): ok=1;break
        if ok:
            y0=sea(b[0],b[2]);H=s0[1]-y0;g=M();r=.17+.006*H;cols.append((b[0],b[2]))
            if H>16 or w['lift'][0]<q[i]<w['lift'][1]: # 組んだ 塔
                k=.7+.05*H;tp=s0-[0,.9,0];g.beam(s0-[0,.1,0],tp,.34,.34,su,T[i])
                for e in (1,-1):
                    for d in (1,-1): pass
                a=np.array([-h[2],0,h[0]]);
                L=[(e*k,d*k) for e in (1,-1) for d in (1,-1)];nn=max(2,int(H/3.4));B0=[np.array([s0[0],y0,s0[2]])+h*e+a*d for e,d in L];T0=[tp+h*np.sign(e)*.34+a*np.sign(d)*.34 for e,d in L]
                for p,t in zip(B0,T0): g.rod(p,t,.095,su,10);g.push(p);g.box((0,.12,0),(.9,.34,.9),co,.04);g.lathe([(0,.29),(.24,.29),(.24,.34),(0,.34)],su,12);g.pop();W.ccyl(p[0],p[2],.3,y0,3.)
                for m in range(nn):
                    f0,f1=m/nn,(m+1)/nn;A=[p+(t-p)*f0 for p,t in zip(B0,T0)];B_=[p+(t-p)*f1 for p,t in zip(B0,T0)]
                    for u_,v_ in ((0,1),(1,3),(3,2),(2,0)): g.rod(A[u_],B_[v_],.035,su,6);g.rod(A[v_],B_[u_],.035,su,6);g.rod(B_[u_],B_[v_],.045,su,6)
            else:
                e=np.array([b[0],y0,b[2]]);kn=np.array([b[0],s0[1]-max(.5,abs(b-s0).max()*.8),b[2]])
                if np.linalg.norm((b-s0)[[0,2]])>.3: g.tube(spline([s0,(s0+kn)/2+(0,-.05,0),kn],5),r*.85,su,12);g.rod(kn+[0,.02,0],e,r,su,14)
                else: g.rod(s0,e,r,su,14);kn=s0
                g.push(e);g.box((0,.10,0),(r*6,.36,r*6),co,.04);g.lathe([(0,.28),(r*2.3,.28),(r*2.3,.33),(r*1.1,.36),(r*1.1,.5),(0,.5)],su,16)
                for j in range(8): t=j*.785+.2;g.lathe([(0,.3),(.035,.3),(.035,.42),(0,.42)],st,6,(np.cos(t)*r*1.9,0,np.sin(t)*r*1.9))
                g.pop();W.ccyl(b[0],b[2],r+.1,y0,6)
                if H>9: # ひかえ
                    a=T[i]*[1,0,1];a/=np.linalg.norm(a)
                    for sg in (1,-1):
                        z=e+h*sg*H*.24
                        if free(z[0],z[2],s0[1],i,1.5): g.rod(z,[b[0],y0+H*.68,b[2]],r*.62,su,10);g.push(z);g.box((0,.1,0),(.9,.34,.9),co,.04);g.pop();cols.append((z[0],z[2]));W.ccyl(z[0],z[2],r,y0,4)
            W.put(g);i+=int((7.5 if H<8 else 9.5)/ds)
        else: i+=3
    # 宙返りの 支え：両がわの 塔から 上へ
    li=np.where((q>w['E'][11])&(q<w['E'][12]))[0];top=li[C[li,1].argmin()] if 0 else li[(-U[li,1]).argmax()];g=M();ct=C[top];
    for sz in (1,-1):
        base=np.array([ct[0],sea(ct[0],ct[2]+sz*6.5),ct[2]+sz*6.5]);tp=np.array([ct[0],ct[1]+1.6,ct[2]+sz*.9]);g.rod(base,tp,.30,su,16);W.ccyl(base[0],base[2],.5,-6,5);g.push(base);g.box((0,.1,0),(1.8,.5,1.8),co,.05);g.pop()
        for dx in (1,-1):
            p=np.array([ct[0]+dx*7,sea(ct[0]+dx*7,ct[2]+sz*6.2),ct[2]+sz*6.2]);g.rod(p,tp-[0,.8,0],.17,su,12);W.ccyl(p[0],p[2],.3,-6,4);g.push(p);g.box((0,.1,0),(1.1,.5,1.1),co,.05);g.pop()
            for k in li[::1]:
                pass
        g.beam(base+(tp-base)*.55,base*[1,1,1]+(tp-base)*.55,.1,.1,su) if 0 else None
    g.beam([ct[0],ct[1]+1.4,ct[2]-1.1],[ct[0],ct[1]+1.4,ct[2]+1.1],.4,.4,su);g.rod(ct-U[top]*.6,[ct[0],ct[1]+1.4,ct[2]],.16,su,12)
    for d in (-26,26): # 横の 支え
        k=(top+d)%N;s0=C[k]-U[k]*.6;sz=1 if s0[2]>ct[2] else -1;out=np.array([np.sign(s0[0]-ct[0])*3.2,0,sz*1.0]);b=np.array([s0[0]+out[0],sea(s0[0]+out[0],s0[2]+out[2]),s0[2]+out[2]]);g.rod(s0,[b[0],s0[1]-1.,b[2]],.13,su,10);g.rod([b[0],s0[1]-.9,b[2]],b,.2,su,14);W.ccyl(b[0],b[2],.3,-6,5)
    W.put(g)
    station(W,w)
    for n,f in (('car0',1),('car',0)): W.proto(n,car(f))
    W.proto('bar',bar())
    W.meta['coaster']=dict(ds=round(ds,6),L=round(w['L'],4),C=np.round(C,3).ravel().tolist(),T=np.round(T,4).ravel().tolist(),U=np.round(U,4).ravel().tolist(),st=np.round(w['st'],3).tolist(),G=np.round(w['G'],2).ravel().tolist(),HL=CO.HL,S0=w['S0'],lift=[float(x) for x in w['lift']],brk=float(w['brk']),E=[round(float(x),1) for x in w['E']],seat=[[sx*.325,.52,z+.05] for z in (.42,-.62) for sx in (-1,1)],pitch=2.62,n=5)
def circ_(r,n): a=np.arange(n)/n*2*np.pi;return np.stack([np.cos(a),np.sin(a)],1)*r
PH=2.02
def station(W,w):
    g=M();gl=M();x0,x1=-15.5,13.5;z0=CO.SZ;wh=Mt('paint',PAL['white'],wear=.45);tl=Mt('paint',PAL['teal'],wear=.4);dk=Mt('deck','#ab9478');fs=Mt('planks',PAL['cream'],wear=.45);rd=Mt('paint',PAL['coral'],wear=.35);st=Mt('steel','#8b9095',metal=1.);go=Mt('steel',PAL['gold'],metal=1.,rough=-.15)
    xm=(x0+x1)/2;L=x1-x0
    # 台：南＝のる、北＝おりる
    for za,zb in ((z0+1.0,z0+5.6),(z0-4.4,z0-1.0)):
        zm=(za+zb)/2;D=zb-za
        for i in range(int(L/3)): a=x0+i*L/int(L/3);b=a+L/int(L/3);g.box(((a+b)/2,PH-.05,zm),(b-a-.012,.10,D),dk,.01)
        g.box((xm,PH/2-.06,zm),(L-.1,PH-.12,D-.12),fs,.01);W.cbox(xm,zm,L/2,D/2,0,PH,k=2)
        e=za if za>z0 else zb;g.box((xm,PH+.004,e+(.16 if e==za else -.16)),(L,.014,.12),Mt('paint',PAL['must'],wear=.7),.003)
        for i in range(int(L/1.45)+1): x=x0+.1+i*(L-.2)/int(L/1.45);g.box((x,PH/2,(zb if za>z0 else za)+(.03 if za>z0 else -.03)),(.12,PH-.02,.06),tl,.01)
    # みぞの 中の ゴムの車
    for i in range(18): x=x0+1+i*1.6;g.lathe([(0,-.1),(.2,-.1),(.24,-.06),(.24,.06),(.2,.1),(0,.1)],Mt('rubber','#2a2a2a'),14,(x,CO.SY-.34,z0),rotX(np.pi/2) if 0 else rotZ(np.pi/2)@rotX(0));
    g.box((xm,.02,z0),(L,.1,2.0),Mt('conc','#8d877b'),.01)
    # 屋根：鉄の わくと 波板
    n=9;Hc=PH+3.5
    for i in range(n):
        x=x0+.5+i*(L-1)/(n-1)
        for z in (z0+5.2,z0-4.0): g.sweep(rect(.17,.17,.03,1),[(x,PH,z),(x,Hc,z)],wh,up=(1,0,0));g.box((x,PH+.08,z),(.34,.16,.34),tl,.02);g.box((x,Hc-.05,z),(.30,.12,.30),tl,.02);W.cbox(x,z,.12,.12,PH,PH+4)
        a=np.linspace(0,1,15);zz=z0-4.0+9.2*a;yy=Hc+2.1*np.sin(np.pi*a)**.8;P=np.stack([np.full(15,x),yy,zz],1);g.sweep(rect(.10,.16),P,tl,up=(1,0,0));g.rod((x,Hc,z0-4.),(x,Hc,z0+5.2),.035,wh,8)
        for k in range(1,14): g.rod(P[k],[x,Hc,P[k][2]],.018,wh,5)
        for z,s in ((z0+5.2,-1),(z0-4.,1)): g.tube(spline([(x,Hc-1.1,z),(x,Hc-.45,z+s*.25),(x,Hc,z+s*1.1)],6),.035,tl,8) # 飾りの 腕木
    a=np.linspace(-.06,1.06,33);zz=z0-4.0+9.2*a;yy=Hc+.10+np.where((a<0)|(a>1),-.35*np.maximum(-a,a-1)/.06,2.1*np.sin(np.pi*np.clip(a,0,1))**.8);xs=np.linspace(x0-.5,x1+.5,12)
    P=np.stack([np.stack([np.full(33,x),yy,zz],1) for x in xs]);g.grid(P,Mt('corr',PAL['teal'],wear=.5));g.grid(P-[0,.03,0],Mt('planks',PAL['cream'],wear=.2),flip=True)
    # のき飾り（波がた）と 電球
    for z,s in ((zz[-1],1),(zz[0],-1)):
        m=int((x1-x0+1)/.42)*6+1;x=np.linspace(x0-.5,x1+.5,m);d=.12+.13*np.abs(np.sin((x-x[0])/.42*np.pi));y=yy[0]+.03;Q=np.stack([np.stack([x,np.full(m,y),np.full(m,z)],1),np.stack([x,y-d,np.full(m,z+s*.02)],1)]);g.grid(Q,Mt('paint',PAL['cream'],wear=.35),flip=s<0);g.grid(Q-[0,0,s*.02],Mt('paint',PAL['cream'],wear=.35),flip=s>0);W.bulbs_on([(x0-.5,y+.02,z+s*.04),(x1+.5,y+.02,z+s*.04)],.42,0,1)
    for x in (x0-.5,x1+.5): # つま
        a2=np.linspace(0,1,25);z2=z0-4.+9.2*a2;y2=Hc+2.1*np.sin(np.pi*a2)**.8;P=np.stack([np.stack([np.full(25,x),y2+.12,z2],1),np.stack([np.full(25,x),np.maximum(Hc+.0,y2-.55),z2],1)]);
        for f in (0,1): g.grid(P+[(.02 if f else -.02),0,0],Mt('planks',PAL['cream'],wear=.4),flip=bool(f))
        W.bulbs_on(P[0]+[(.06 if x>0 else -.06),.0,0],.34,3,2)
    # 柵と 門：のる側は 列ごとの 小さい門
    def rail(a,b,y,h=1.05):
        a,b=np.array(a,float),np.array(b,float);l=np.linalg.norm(b-a);k=max(1,round(l/1.4))
        for i in range(k+1): p=a+(b-a)*i/k;g.rod([p[0],y,p[1]],[p[0],y+h,p[1]],.026,wh,8)
        for yy_,r in ((h,.032),(h*.55,.016),(h*.2,.016)): g.rod([a[0],y+yy_,a[1]],[b[0],y+yy_,b[1]],r,rd if yy_==h else wh,8)
        c=(a+b)/2;d=b-a;W.cbox(c[0],c[1],l/2,.05,y,y+h,-np.arctan2(d[1],d[0]),k=1)
    rail((x0,z0+5.55),(-3.2,z0+5.55),PH);rail((1.2,z0+5.55),(x1,z0+5.55),PH);rail((x0,z0+1.3),(x0,z0+5.55),PH);rail((x1,z0+1.3),(x1,z0+5.55),PH);rail((x0,z0-4.35),(x1,z0-4.35),PH);rail((x0,z0-4.35),(x0,z0-1.2),PH)
    # 段：南の まん中（x -3.2〜1.2）、北の 東はし（出口 → 線路の下を まわらず 東へ）
    ns=11
    for i in range(ns): y=PH*(ns-i)/(ns+1);g.box((-1.0,y-.09,z0+5.6+.16+i*.30),(4.4,.18,.33),dk,.012);g.box((-1.0,y/2-.1,z0+5.6+.18+i*.30),(4.3,max(y-.15,.04),.28),fs,.005);g.box((-1.0,y+.003,z0+5.6+.30+i*.30),(4.4,.012,.05),Mt('paint',PAL['must'],wear=.8),.002)
    W.ramp(-1.0,z0+5.6+ns*.15+.1,2.2,ns*.15+.12,PH,0,0)
    for x in (-3.2,1.2):
        g.tube([(x,PH+1.05,z0+5.6),(x,1.05,z0+5.6+ns*.3+.2)],.035,rd,8);g.rod((x,0,z0+5.6+ns*.3+.2),(x,1.05,z0+5.6+ns*.3+.2),.03,wh,8);g.rod((x,PH*.5,z0+5.6+ns*.15),(x,PH*.5+1.05,z0+5.6+ns*.15),.026,wh,8);W.cbox(x,z0+5.6+ns*.15,.05,ns*.15,0,PH+1,k=1)
    for i in range(ns): y=PH*(ns-i)/(ns+1);g.box((x1+.16+i*.30,y-.09,z0-2.7),(.33,.18,3.2),dk,.012);g.box((x1+.18+i*.30,y/2-.1,z0-2.7),(.28,max(y-.15,.04),3.1),fs,.005)
    W.ramp(x1+ns*.15+.1,z0-2.7,1.6,ns*.15+.12,PH,0,np.pi/2)
    # 運転室
    with g.at((x1-2.2,PH,z0+4.3)):
        g.box((0,.5,0),(2.2,1.0,1.7),fs,.02);g.box((0,2.35,0),(2.4,.12,1.9),tl,.03)
        for x in (-1.05,1.05):
            for z in (-.8,.8): g.box((x,1.65,z),(.09,1.35,.09),wh,.01)
        g.box((0,1.03,-.2),(2.0,.06,1.1),Mt('steel','#c9ced2',metal=1.),.01)
        for i in range(6): g.lathe([(0,0),(.045,0),(.04,.03),(0,.04)],Mt('paint',[PAL['coral'],PAL['must'],PAL['mint']][i%3],emi=1),10,(-.6+i*.24,1.07,-.3))
        for q_ in ((0,-.81,0),(1.06,0,1),(-1.06,0,1),(0,.81,0)): gl.box((x1-2.2+q_[0],PH+1.65,z0+4.3+q_[1]),(.02,1.3,1.5) if q_[2] else (2.0,1.3,.02),Mt('steel','#dfeeee',rough=-.4),.002)
    W.cbox(x1-2.2,z0+4.3,1.15,.9,PH,PH+2.4)
    W.put(g);W.put(gl,glass=1)
    for x in (-11,-3,5): W.light((x,Hc+.6,z0+.6),'#ffd19a',60,11);W.light((x,Hc+.6,z0-3),'#ffd19a',30,8)
    # 部屋の つりランプ
    h=M()
    for x in (-12,-7,-2,3,8):
        for z in (z0+3.2,z0-2.6): h.rod((x,Hc,z),(x,Hc-.5,z),.01,st,5);h.lathe([(.03,.0),(.05,-.05),(.22,-.16),(.23,-.18)],tl,18,(x,Hc-.5,z));h.ball((x,Hc-.68,z),.075,Mt('plaster','#ffd9a0',emi=1),12,8)
    W.put(h)
