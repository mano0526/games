# 葉と 花の 板の絵（4×4ます）：本物の葉の 写し取り（Poly Haven, CC0）を 切り出して 小枝に 組む。 python leaf.py 素材置き場 yuuen/t
import cv2,sys,numpy as np
from scipy import ndimage as nd
S,O=sys.argv[1:3];rng=np.random.default_rng(5);Z=512
def cut(n,suf='',th=22,mn=900,flt=None):
    d=f'{S}/mdl/{n}/textures/{n}{suf}';c=cv2.imread(d+'_diff_1k.jpg').astype('f4')/255;m=cv2.imread(d+'_nor_gl_1k.jpg').astype('f4')/255;a=(c.max(2)*255>th).astype('u1');a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((3,3),'u1'));l,k=nd.label(a);o=[]
    for i,s in enumerate(nd.find_objects(l)):
        q=(l[s]==i+1);ar=q.sum()
        if ar<mn: continue
        q=cv2.erode(np.pad(q,2).astype('u1'),np.ones((3,3),'u1'))[2:-2,2:-2].astype('f4');o.append((c[s],m[s],q,s,ar))
    return o
class Tile:
    def __init__(s): s.c=np.zeros((Z*2,Z*2,3),'f4');s.n=np.full((Z*2,Z*2,3),.5,'f4');s.n[...,0]=1;s.a=np.zeros((Z*2,Z*2),'f4')
    # 葉を 置く：根元の点 p(0..1)、向き an（上＝0）、長さ L、base＝元の絵で 根元が ある側（0 下 1 左 2 右 3 上）
    def leaf(s,q,p,an,L,base=0,sh=1.,tint=(1,1,1),sq=1.,cen=False):
        c,m,a,_,_=q
        if base: c,m,a=[np.rot90(x,{1:1,2:3,3:2}[base]) for x in(c,m,a)]
        h,w=a.shape;k=L*Z*2/h;co,si=np.cos(an),np.sin(an);px,py=p[0]*Z*2,p[1]*Z*2;ax,ay=w/2,(h/2 if cen else h)
        A=np.array([[k*co*sq,-k*si,0],[k*si*sq,k*co,0]],'f4');A[0,2]=px-A[0,0]*ax-A[0,1]*ay;A[1,2]=py-A[1,0]*ax-A[1,1]*ay
        f=dict(flags=cv2.INTER_AREA if k<.6 else cv2.INTER_LINEAR);sz=(Z*2,Z*2);C,N,K=[cv2.warpAffine(np.ascontiguousarray(x),A,sz,**f) for x in(c,m,a)];K=np.clip(K*1.6-.3,0,1)
        nx,ny=N[...,2]*2-1,-(N[...,1]*2-1);N=np.stack([N[...,0],-(nx*si+ny*co)*.5+.5,(nx*co-ny*si)*.5+.5],-1)
        # 下の葉に 影
        b=cv2.GaussianBlur(K,(0,0),9);s.c*=(1-.42*np.roll(b,6,0)*(1-K))[...,None];K=K[...,None];C=C*np.array(tint[::-1],'f4')*sh;s.c=s.c*(1-K)+C*K;s.n=s.n*(1-K)+N*K;s.a=np.maximum(s.a,K[...,0])
    def stem(s,pts,w0,w1,col):
        m=np.zeros((Z*2,Z*2),'f4');n=len(pts)
        for i in range(n-1): cv2.line(m,tuple(int(v*Z*2) for v in pts[i]),tuple(int(v*Z*2) for v in pts[i+1]),1.,max(1,int(w0+(w1-w0)*i/n)),cv2.LINE_AA)
        K=m[...,None];s.c=s.c*(1-K)+np.array(col[::-1],'f4')*K;s.n=s.n*(1-K)+np.array([1,.5,.5],'f4')*K;s.a=np.maximum(s.a,m)
    def out(s):
        a=cv2.resize(s.a,(Z,Z),interpolation=cv2.INTER_AREA);c=s.c.copy();k=s.a>.25;ix=nd.distance_transform_edt(~k,return_distances=False,return_indices=True);c=c[ix[0],ix[1]];n=s.n[ix[0],ix[1]];e=np.zeros((Z,Z));e[6:-6,6:-6]=1;return cv2.resize(c,(Z,Z),interpolation=cv2.INTER_AREA),cv2.resize(n,(Z,Z),interpolation=cv2.INTER_AREA),a*e
def curve(a,b,bend,n=14): t=np.linspace(0,1,n)[:,None];a,b=np.array(a),np.array(b);d=b-a;return a+d*t+np.array([-d[1],d[0]])*np.sin(t*np.pi)*bend
def spray(L,base,tint,n=(5,9),ln=.17,seed=0,fl=None,brown=(.30,.22,.15),fill=1.):
    global rng;rng=np.random.default_rng(seed);t=Tile();tw=[];main=curve((.5,.985),(.5+rng.uniform(-.05,.05),.16),rng.uniform(-.06,.06));tw.append((main,1.))
    for i in range(int(n[0]*2)):
        k=.12+.80*i/(n[0]*2);p=main[int(k*13)];sd=1 if i%2 else -1;l=(.40*(1-abs(k-.42)*.9))*rng.uniform(.85,1.1);an=sd*rng.uniform(.75,1.15);tw.append((curve(p,p+np.array([np.sin(an),-np.cos(an)])*l,sd*rng.uniform(-.15,.08)),.6))
    order=[]
    for c,w in tw: t.stem(c,9*w,3*w,brown)
    for c,w in tw:
        d=np.gradient(c,axis=0);m=int(n[1]*fill*(1.5 if w==1 else 1))
        for j in range(m):
            k=.18+.82*j/(m-1);i=min(13,int(k*13));sd=1 if j%2 else -1;an=np.arctan2(d[i][0],-d[i][1])+(sd*rng.uniform(.5,1.15) if j<m-1 else 0);order.append((rng.random()+k*.5,c[i],an,ln*rng.uniform(.75,1.15)))
    order.sort(key=lambda q:q[0])
    for r,p,an,l in order:
        i=rng.integers(len(L));g=rng.uniform(.82,1.12);t.leaf(L[i],p,an,l,base[i] if isinstance(base,list) else base,.72+.32*min(r,1),(tint[0]*rng.uniform(.88,1.12),tint[1]*g/g,tint[2]*g),rng.uniform(.7,1.))
    if fl:
        F,k,s0,tn=fl
        for _ in range(k):
            r=np.sqrt(rng.random())*.36;a=rng.random()*6.283;t.leaf(F[rng.integers(len(F))],(.5+r*np.cos(a),.46+r*np.sin(a)*1.05),rng.random()*6.283,s0*rng.uniform(.8,1.15),0,rng.uniform(.9,1.08),tn,rng.uniform(.75,1),cen=True)
    return t.out()
def tuft(L,n,hh,seed,tint=(1,1,1),fl=None):
    global rng;rng=np.random.default_rng(seed);t=Tile()
    for i in range(n): x=rng.uniform(.12,.88);t.leaf(L[rng.integers(len(L))],(x,.995),(x-.5)*.5+rng.uniform(-.12,.12),hh*rng.uniform(.6,1.1)*(1-.5*abs(x-.5)),0,.55+.5*i/n,tuple(np.array(tint)*rng.uniform(.85,1.12)),rng.uniform(.8,1.2))
    if fl:
        F,k,s0,tn=fl
        for _ in range(k): x=rng.uniform(.14,.86);y=rng.uniform(.10,.55);t.stem(curve((.5+(x-.5)*.6,.99),(x,y),.05),4,3,(.28,.38,.14));t.leaf(F[rng.integers(len(F))],(x,y),rng.uniform(-.4,.4),s0*rng.uniform(.8,1.1),0,1.05,tn,rng.uniform(.7,1.),cen=True)
    return t.out()
P=cut('periwinkle_plant');co=lambda q:q[0][q[2]>.5].mean(0);W=lambda q:q[2].shape
pf=[q for q in P if co(q)[2]>.55 and co(q)[0]>.35];pl=[q for q in P if co(q)[1]>co(q)[2]*1.08 and co(q)[0]<.2 and .6<W(q)[0]/W(q)[1]<4 or (co(q)[1]>co(q)[2]*1.08 and co(q)[0]<.2 and W(q)[1]>W(q)[0]*1.3 and W(q)[0]<220)];pl=[q for q in pl if q[4]>1500];pb=[0 if W(q)[0]>W(q)[1] else 1 for q in pl]
I=[q for q in cut('island_tree_01','_leaves') if q[4]>4000];ib=[3 if q[3][0].start<450 and 0 else 0 for q in I]
T=[q for q in cut('tree_small_02','_leaves',30) if 2500<q[4]<9000 and q[3][1].start<560][:9]
G=[q for q in cut('flower_gazania') if co(q)[2]>.6 and q[4]>20000];GL=[q for q in cut('flower_gazania') if co(q)[1]>co(q)[2] and 5000<q[4]<26000 and W(q)[1]>W(q)[0]*1.5]
E=[q for q in cut('flower_empodium') if 4000<q[4] and q[3][0].start>480 and q[3][1].start>560]
B=[q for q in cut('grass_bermuda_01',th=30,mn=500)];B=[q for q in B if W(q)[0]>60 and W(q)[0]*2.2>W(q)[1] and W(q)[0]<460];V=[q for q in cut('potted_plant_01','_leaves',30) if q[4]>14000 and q[3][1].start<620]
print(len(pf),len(pl),pb,len(I),len(T),len(G),len(GL),len(E),len(B),len(V))
gr=(.86,1.05,.9)
L=[spray(pl,pb,(.80,.92,.9),(6,8),.17,1),spray(pl,pb,(.92,1.,.8),(6,8),.16,2),spray(pl,pb,(.7,.86,.8),(6,9),.15,3),spray(pl,pb,(1.05,1.02,.7),(6,8),.15,4),
 spray(I,ib,(.86,.96,.9),(5,8),.20,5),spray(I,ib,(.75,.9,.85),(5,9),.18,6),spray(pl,pb,(.8,.95,.8),(5,8),.15,7,(pf,9,.2,(1,.95,1.))),spray(pl,pb,(.8,.95,.8),(5,8),.15,8,(E or pf,13,.17,(1.15,1.15,1.1))),
 tuft(B,26,.95,9,(.92,1.02,.75)),tuft(B,34,.72,10,(.86,1.,.72)),tuft(B,20,.6,11,(.85,1,.7),(G,6,.26,(1,1,1))),tuft(B,20,.62,12,(.85,1,.7),(pf,9,.17,(1.1,.8,.95))),
 spray(pl,pb,(.75,.9,.8),(4,4),.13,13,(pf,60,.13,(1.5,1.62,1.32)),fill=.5),spray(V,0,(.8,.95,.8),(5,5),.20,14),tuft(B,18,.6,15,(.85,1,.7),(E or pf,9,.19,(1.2,1.2,1.12))),spray(pl,pb,(.95,.95,.95),(6,8),.17,16)]
g=lambda i:np.vstack([np.hstack([L[y*4+x][i] if L[y*4+x][i].ndim==3 else L[y*4+x][i][...,None] for x in range(4)]) for y in range(4)])
c,n,a=g(0),g(1),g(2);cv2.imwrite(O+'/leafc.webp',np.clip(np.dstack([c,a])*255+.5,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,90]);cv2.imwrite(O+'/leafn.webp',np.clip(n*255+.5,0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,85])
cv2.imwrite(sys.argv[3],cv2.resize(np.clip((c*a+(1-a)*np.array([.75,.62,.5]))*255,0,255).astype('u1'),(1200,1200),interpolation=3)) if len(sys.argv)>3 else 0
