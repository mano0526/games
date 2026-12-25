# 使い方: WHO=yata|nosu python3 jetpaint.py
from paint import *
W=os.environ.get('WHO','yata');Y=W=='yata';D=load(W);P,Nn,I,AO,A=D['pos'],D['nrm'],D['pid'],D['ao'],D['a'];H=P.shape[0]
Nn/=np.linalg.norm(Nn,axis=-1,keepdims=True)+1e-6
pid=np.rint(I[...,0]).astype(int);pid[~A]=-1;x,y,z=P[...,0],P[...,1],P[...,2];ay=np.abs(y);nz=Nn[...,2]
J=json.load(open(f'{OUT}/{W}.json'))
dx=np.linalg.norm(np.diff(P,axis=1,prepend=P[:,:1]),axis=-1);tx=np.median(dx[A&(dx<.03)&(dx>1e-5)]);print('1点の大きさ mm',tx*1000)
n1=noise3(P,.8,1);n2=noise3(P,5,2);n3=noise3(P,30,3,3);st=noise3(P,9,4,4,(.09,1,1));st2=noise3(P,26,5,3,(.05,1,1))
C=np.zeros(P.shape,np.float32);R=np.full(x.shape,.5,np.float32);M=np.zeros_like(R);h=np.zeros_like(R)
def lay(m,c,r=None,mt=None):
    m=np.clip(m,0,1).astype(np.float32);C[:]=C*(1-m[...,None])+np.array(c,np.float32)*m[...,None]
    if r is not None:R[:]=R*(1-m)+r*m
    if mt is not None:M[:]=M*(1-m)+mt*m
# 塗り分け
if Y:c0,c1,c2,cr=(.175,.195,.215),(.105,.120,.138),(.30,.325,.345),(.075,.082,.09)
else:c0,c1,c2,cr=(.135,.120,.105),(.040,.040,.043),(.21,.215,.215),(.035,.034,.036)
lay(np.ones_like(R),c0,.5,0)
# 角ばった迷彩（大きな かけら）
r=np.random.default_rng(5 if Y else 9);pts=np.stack([r.uniform(0,20,70),r.uniform(0,8,70)],1);d1=np.full(x.shape,1e9,np.float32);id_=np.zeros(x.shape,np.float32)
for k,(a,b) in enumerate(pts):
    q=(x-a+.9*(ay-b)*(k%2*2-1)*.6)**2*.35+(ay+np.abs(z)*.6-b)**2;m=q<d1;d1[m]=q[m];id_[m]=r.random()
top=ss(-.25,.05,nz)
lay((id_>.55)*top*A,c1);lay(1-ss(-.55,-.25,nz),c2)
lay((x<2.05+.0*n1)&(pid==0),cr,.42)
sk=(pid<=3)|(pid==8)|(pid==9)
# 板の継ぎ目
dist=np.full(x.shape,9.,np.float32);pi=np.zeros_like(dist);al=np.zeros_like(dist)
def pan(m,p,u,v):
    d,i,t=p(u[m],v[m]);dist[m]=d;pi[m]=i;al[m]=t
F=pid==0;side=F&(np.abs(nz)<.62);topb=F&~side
pan(topb,Pan(2.05,21,-.02,3.2,.42,2.6,11),x,ay);pan(side,Pan(2.05,21,-2,2.2,.38,2.2,12),x,z)
for q,s_ in((1,21),(2,22),(3,23)):
    m=pid==q;pan(m,Pan(0,1.0,0,7.6,.10,.42,s_) if 0 else Pan(0,3.4,0,7.6,.42,2.1,s_),I[...,1]*3.4,I[...,2])
m=pid==8;dist[m]=9
gro=np.exp(-(dist/(tx*.85))**2)*sk;big=(pi>.86)
h-=.0028*gro
# 点検口の のこぎり目・小さなふた
r=np.random.default_rng(31)
for k in range(46):
    a,b=r.uniform(3,17),r.uniform(.1,1.9);w,hh=r.uniform(.10,.30),r.uniform(.08,.2);bt=k%2
    m=topb&((nz<0)==bool(bt))&(np.abs(x-a)<w+.02)&(np.abs(ay-b)<hh+.02)
    if m.any():
        q=np.maximum(np.abs(x[m]-a)-w,np.abs(ay[m]-b)-hh);g=np.exp(-(q/(tx*.8))**2);h[m]-=.0022*g;pi[m]=np.where(q<0,.3+.4*r.random(),pi[m]);gro[m]=np.maximum(gro[m],g)
        fr=np.exp(-((q+.018)/(tx*.9))**2)*((np.abs(((x[m]+ay[m])/.05)%1-.5)<.16));h[m]-=.0008*fr;gro[m]=np.maximum(gro[m],fr*.6)
# 鋲（継ぎ目から 2.2cm の所に 4.5cm おき）
riv=np.exp(-((dist-.024)/(tx*1.0))**2)*(np.abs((al/.045)%1-.5)<.17)*sk*(pi>.3);h-=.00035*riv
C*=(1+(pi[...,None]-.5)*.17)*(1+(n1[...,None]-.5)*.34)*(1+(n2[...,None]-.5)*.16);R+=(pi-.5)*.13+(n2-.5)*.16+(n3-.5)*.10
lay((big&sk)*.45,np.array(c0)*1.28) # 塗り直した板
# 前縁の 色ちがいの帯と はげ
wg=(pid>=1)&(pid<=3);ch=I[...,1]
lay(wg*(1-ss(.028,.034,ch)),np.array(cr)*1.5,.55);lay(wg*(ss(.965,.97,ch)),np.array(c1)*.9)
chip=wg*(1-ss(.0,.035,ch+ (n3-.45)*.10))*(n3>.47)+(pid==10)*(n3>.60)*.8;lay(chip,(.55,.54,.52),.34,.9)
lay(sk*(gro>.35)*(n3>.63)*.75,(.46,.46,.45),.36,.85)
# 風に流れた汚れ（継ぎ目から後ろへ のびる）
dirt=ss(.47,.74,st)*.55+ss(.5,.8,st2)*.45
lay(sk*dirt*(.42+.25*(nz<0)),np.array((.045,.040,.034)),.66)
lay(sk*ss(.55,.8,noise3(P,14,8,3,(.12,1,1)))*.20*(nz>0),np.array((.36,.35,.33)),.6)
lay(gro*sk*(.30+.35*n1),(.022,.021,.020),.8);lay(riv*.10,(.03,.03,.03),.7)
# 油もれ（下がわ）
lay(sk*(nz<-.2)*ss(.60,.78,noise3(P,11,12,3,(.06,1,1)))*.55,(.025,.018,.012),.35)
# エンジンの後ろ：焼けた金属と すす
nx=J['noz'][0][0]-1.35;ny=abs(J['noz'][0][1]);rr=np.hypot(ay-ny,z+.02)
bare=(pid==0)*ss(nx-1.5,nx-1.35,x+(n3-.5)*.02)*(rr<.82);lay(bare,(.40,.385,.37),.36,.95)
soot=(sk)*ss(nx-3.2,nx+.4,x+(st-.5)*2.4)*np.exp(-np.maximum(rr-.62,0)*1.5)*.72;lay(soot,(.022,.020,.019),.72)
N_=pid==4;u=np.clip((x-nx)/1.35,-1.5,1)
heat=np.stack([.36-.14*u+.035*np.sin(u*7+n2*3),.33-.14*u+.012*np.sin(u*7+1),.31-.11*u+.035*np.sin(u*7+2.6)],-1)*(.75+.5*st[...,None])
C[N_]=np.clip(heat,.03,1)[N_];R[N_]=(.34+.22*n2+.2*n3)[N_];M[N_]=1
ins=N_&(rr<.60*(1-.16*np.clip(u,0,1)))&((Nn[...,1]*(ay-ny)*np.sign(y)+Nn[...,2]*(z+.02))<0);C[ins]=(np.array((.13,.115,.10))*(.5+n2[...,None]))[ins];R[ins]=.75;M[ins]=.5
lay(N_*ss(.25,1,u)*(.35+.6*st),(.03,.027,.025),.7,.4)
# 機銃口の すす
gx,gy,gz=J['gun'];g=(sk)*np.exp(-(((y-gy)/.20)**2+((z-gz)/.20)**2))*ss(gx-.2,gx,x)*np.exp(-np.maximum(x-gx,0)/1.3);lay(g*(.5+.7*st),(.015,.014,.013),.75)
# そのほかの部品
def pt(k,c,r,mt=0,nn=.3):m=pid==k;C[m]=(np.array(c,np.float32)*(1+nn*(n2[...,None]-.5)*2))[m];R[m]=(r+(n3-.5)*.2)[m];M[m]=mt
pt(5,(.42,.42,.41),.55);lay((pid==5)*ss(E:=J['gun'][0]+1.2,J['gun'][0]+3.4,x),(.02,.02,.02),.8)
fan=(pid==5)&(np.abs(Nn[...,0])>.8);C[fan]=.05
pt(10,c0,.45);pt(6,(.028,.029,.031),.62);pt(11,(.060,.068,.045),.85,0,.5);pt(12,(.62,.62,.60) if Y else (.05,.05,.055),.28);pt(13,(.012,.010,.008),.08);pt(9,c1 if Y else (.05,.05,.05),.5)
m=pid==7;pt(7,(.52,.53,.53),.42);mx=x[m].min();lay(m*(np.abs(x-mx-1.12)<.035),(.45,.30,.03),.5);lay(m*(np.abs(x-mx-1.9)<.03),(.28,.10,.02),.5);lay(m*(x-mx<.17),(.02,.02,.022),.12);lay(m*(n3>.62)*.6,(.12,.11,.10),.6)
gl=(pid==7)&False
sens=(pid==8)&(x<3.2)&(x>1.9)&(ay<.3)&(z>0);C[sens]=(.01,.012,.02);R[sens]=.06
# 印と 文字
dc=Dec(D);AK=(.42,.030,.022) if Y else (.55,.32,.03)
def put(img,o,u,v,w,hh,f,c,al=.92,dp=1.2):
    q=dc(img,o,u,v,w,hh,f,dp)[...,3]*al*(1-.65*(n3>.62))*(1-.35*dirt);lay(q,c,.52)
fx,fy,fz=(15.75,2.05,1.35) if Y else (17.1,1.75,1.4)
sp=np.array((0,np.sin(np.radians(27 if Y else -9)),np.cos(np.radians(27 if Y else -9))))
if Y:
    q=(pid==2)&(I[...,2]>2.05);lay(q*.95,AK,.48);lay((pid==2)*(np.abs(I[...,2]-1.96)<.03),(.7,.7,.68));
else:lay((pid==2)&(I[...,2]>2.5),AK,.5);lay((pid==1)&(I[...,2]>6.2),AK,.5)
for sg in(1,-1):
    for fc in(1,-1):
        u=np.array((fc*sg*1.,0,0))*(1 if 1 else 0);s2=sp*np.array((1,sg,1));fn=np.cross(u,s2);u=u if fn@np.array((0,1,0))*0==0 else u
        o=np.array((fx,sg*fy,fz)) if Y else np.array((fx,sg*fy,fz))
        if Y:put(art('crow'),o+s2*.0,u,s2,1.35,1.35,fn,(.70,.70,.68),.9,.6)
        else:put(art('claw'),o,u,s2,1.0,1.1,fn,(.55,.32,.03),.9,.6)
        put(art('text','41' if Y else '07'),o-s2*.95+np.array((.35,0,0)),u,s2,.62,.42,fn,(.55,.56,.56) if Y else (.4,.38,.35),.8,.6)
    f=(0,sg,0)
    put(art('text','417' if Y else '207'),(3.0 if Y else 3.4,0,-.12),(-sg*-1. if 0 else sg*1.*-1,0,0),(0,0,1),.72,.30,f,(.045,.05,.055) if Y else (.45,.42,.36),.9,1.4)
    put(art('text','DANGER'),(5.5,0,-.42),(-sg,0,0),(0,0,1),.42,.07,f,(.5,.04,.03),.9,2.5);put(art('arrow'),(5.1,0,-.42),(-sg,0,0),(0,0,1),.22,.14,f,(.5,.04,.03),.9,2.5)
    put(art('tri'),(4.2,0,.12),(-sg,0,0),(0,0,1),.15,.15,f,(.5,.04,.03),.9,1.4);put(art('text','RESCUE'),(4.5,0,.13),(-sg,0,0),(0,0,1),.30,.055,f,(.6,.45,.05),.9,1.4)
    cc=(.40,.42,.43) if Y else (.48,.28,.03)
    put(art('round'),(13.2 if Y else 12.3,sg*4.5,0),(0,-1,0),(-1,0,0),1.05,1.05,(0,0,1),cc,.85);put(art('round'),(13.2 if Y else 12.3,sg*4.5,0),(0,1,0),(-1,0,0),1.05,1.05,(0,0,-1),(.10,.11,.12),.85)
    put(art('round'),(8.6,0,-.05),(-sg,0,0),(0,0,1),.62,.62,f,cc,.75,3)
    for k in range(5):put(art('text',['NO STEP','NO PUSH','LIFT','FUEL','GND'][k]),(9.5+k*1.1,sg*(1.5+.22*(k%3)),0),(0,-1,0),(-1,0,0),.20,.045,(0,0,1),(.40,.40,.40),.75)
# くぼみの かげ・仕上げ
n3h=noise3(P,60,9,2);h+=(n3h-.5)*.00022*sk+(noise3(P,2.2,10,2)-.5)*.010*sk*(1-gro) # 板の たわみ（反射が ゆらぐ）
NM=height2n(cv2.GaussianBlur(h.astype(np.float32),(0,0),.6),A,1/tx)
AO=np.clip(AO,0,1)**.9;C*=(.55+.45*AO[...,None])
save(W,C,np.clip(R,.05,1),np.clip(M,0,1),AO,NM,A)
import shutil
