# 地面：舗装・ふち石・草・浜・護岸・木の 遊歩道・まわりの 丘
from pw import *
import terr as TR
from terr import *
import mapbox_earcut as EC
from scipy.spatial import Delaunay
def polys(p): return [p] if p.geom_type=='Polygon' else [q for q in getattr(p,'geoms',[]) if q.geom_type=='Polygon']
def flat(g,p,mt,y=0.):
    for q in polys(p):
        if q.area<.02: continue
        rs=[np.array(q.exterior.coords)[:-1]]+[np.array(i.coords)[:-1] for i in q.interiors];v=np.concatenate(rs);e=np.cumsum([len(r) for r in rs]);t=EC.triangulate_float64(v,e.astype('u4')).reshape(-1,3)
        a=v[t];cr=(a[:,1,0]-a[:,0,0])*(a[:,2,1]-a[:,0,1])-(a[:,1,1]-a[:,0,1])*(a[:,2,0]-a[:,0,0]);t[cr>0]=t[cr>0][:,::-1]
        g.raw(np.c_[v[:,0],np.full(len(v),y),v[:,1]],np.tile([0,1,0],(len(v),1)),v*mt.u,t,mt)
def line(g,ls,prof,mt,y=0,sm=False): # 線に そって ふち石
    for l in ([ls] if ls.geom_type in('LineString','LinearRing') else ls.geoms):
        if l.length<.6: continue
        n=max(2,int(l.length/.8));p=np.array([l.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)]);lp=l.is_ring;P=np.c_[p[:,0],np.full(len(p),y),p[:,1]]
        g.sweep(prof,P[:-1] if lp else P,mt,smooth=sm,loop=lp,caps=not lp,edge=.0)
def make(W):
    G=M();V=Mt # 地面（光の絵を 使う）
    def cut(p,*q): return p.difference(UU(q)) if q else p
    band=PAVE.difference(PAVE.buffer(-.75))
    ring=Point(0,0).buffer(17.2,64).difference(Point(0,0).buffer(15.6,64));ring2=Point(0,0).buffer(24,64).difference(Point(0,0).buffer(23,64));inn=Point(0,0).buffer(15.6,64)
    cring=Point(0,50).buffer(11.6,48).difference(Point(0,50).buffer(10.6,48))
    gut=UU([box(24,-6.4,86,-5.9),box(24,5.9,86,6.4)]);mid_=box(24,-.45,86,.45)
    sp=UU([ring,ring2,cring]);core=PAVE.difference(PAVE.buffer(-.75)).difference(box(-96,-24,-93,24))
    mos=[] # 広場の 放射もよう
    for i in range(12): a=i*np.pi/6+np.pi/12;c,s=np.cos(a),np.sin(a);mos.append(Polygon([(c*7.6-s*.5,s*7.6+c*.5),(c*15.4-s*1.3,s*15.4+c*1.3),(c*15.4+s*1.3,s*15.4-c*1.3),(c*7.6+s*.5,s*7.6-c*.5)]))
    mos=UU(mos).intersection(inn)
    flat(G,UU([core,ring,ring2,cring,gut]).intersection(PAVE),V('sett'))
    r=PAVE.difference(UU([core,ring,ring2,cring,gut]));flat(G,mos,V('mosaic'));r=r.difference(mos);flat(G,mid_,V('mosaic'));r=r.difference(mid_)
    pz=UU([PLZ,CAR]).intersection(r);flat(G,pz,V('plaza'));r=r.difference(pz);st=UU([STREET,GATE]).intersection(r);flat(G,st,V('street'));r=r.difference(st);bk=BK.intersection(r).difference(UU([CAR,SP2,HF]));flat(G,bk,V('gravel','#b7a68c'));r=r.difference(bk);flat(G,r,V('street','#eee6da',uv=.9))
    flat(G,KART,V('asphalt','#c9cacc'))
    # 木の遊歩道：板は 横むき。下は 海
    D=M();nb=int((99+36)/.18)
    W.put(slab:=M()) if 0 else None
    flat(G,DECK,V('deck','#a89377',uv=1.15))
    W.put(G,glass=2)
    # ふち石
    g=M();cu=Mt('curb','#c9c3b7',wear=0);prof=[(-.09,-.1),(.09,-.1),(.09,.10),(.07,.125),(-.07,.125),(-.09,.10)]
    edge=UU([PAVE,DECK,KART]).boundary
    op=UU([box(-97,-40,-92,100),box(26,43,28,57),box(26,14,104,25)]);line(g,edge.difference(op),prof,cu)
    W.put_many(g) if hasattr(W,'put_many') else None
    split(W,g)
    # 草の 地面：道の外
    gr=LAND.difference(ALLP);bd=[]
    for q in polys(gr):
        for l in [q.exterior]+list(q.interiors): n=int(l.length/1.2)+1;bd+=[l.interpolate(i/n,normalized=True).coords[0] for i in range(n)]
    x,z=np.meshgrid(np.arange(-103.5,116.5,1.7),np.arange(-106.5,107.5,1.7));x=x.ravel()+rng.uniform(-.5,.5,x.size);z=z.ravel()+rng.uniform(-.5,.5,z.size);k=contains_xy(gr.buffer(-.7),x,z);P=np.vstack([np.array(bd),np.c_[x[k],z[k]]]);T_=Delaunay(P).simplices;c=P[T_].mean(1);T_=T_[contains_xy(gr,c[:,0],c[:,1])]
    terrain(W,P,T_,.02)
    # 遠く：だんだん 粗い ます
    a=np.r_[np.arange(-420,-190,22),np.arange(-190,190,6.),np.arange(190,900,26)];b=np.r_[np.arange(-620,-190,24),np.arange(-190,190,6.),np.arange(190,640,24)];x,z=np.meshgrid(a,b);n,m=len(a),len(b);P=np.c_[x.ravel(),z.ravel()];i=(np.arange(m-1)[:,None]*n+np.arange(n-1)).ravel();T_=np.r_[np.c_[i,i+n,i+1],np.c_[i+1,i+n,i+n+1]];c=P[T_].mean(1);inl=contains_xy(LAND,c[:,0],c[:,1]);
    T_=T_[~(inl|(H(c[:,0],c[:,1])<-8.2))];bd=np.array([LAND.exterior.interpolate(i/220,normalized=True).coords[0] for i in range(220)])
    terrain(W,P,T_,-.02,far=1)
    # 護岸の 石がきと 手すり
    g=M();sw=Mt('stone','#b9b2a6');
    g.grid(np.stack([np.stack([np.full(60,-104.3-(0 if y>-1 else .5)),np.full(60,y),np.linspace(-37,104,60)],1) for y in (-.05,-1.2,-6.)]),sw,flip=True);g.box((-104.35,-.07,33.),(.5,.22,141.),cu,.03)
    split(W,g)
    g=M();wh=Mt('paint',PAL['white'],wear=.55);tl=Mt('paint',PAL['teal'],wear=.55)
    for i in range(0,68):
        z=-35.5+i*2.;g.lathe([(0,.0),(.09,.0),(.09,.06),(.045,.10),(.04,.5),(.055,.55),(.04,.6),(.04,1.02),(.075,1.08),(.05,1.16),(0,1.18)],tl,10,(-103.9,.02,z))
        if i<67:
            for y,r_ in ((1.04,.034),(.62,.018),(.18,.018)): g.rod((-103.9,y,z),(-103.9,y,z+2),r_,wh,8)
            for j in range(1,8): g.rod((-103.9,.18,z+j*.25),(-103.9,.62,z+j*.25),.009,wh,5)
            g.tube([(-103.9,.83+np.sin(t)*.19,z+1+np.cos(t)*.19) for t in np.linspace(0,2*np.pi,14,endpoint=False)],.011,wh,5,loop=True)
    split(W,g);W.cbox(-104.1,32,.15,68.5,-3,1.3,k=1);W.cbox(-99,-36.2,5.2,.12,-3,1.1,k=1)
    # 高さの表（1m）
    xs=np.arange(-112,121);zs=np.arange(-112,113);X,Z=np.meshgrid(xs,zs);h=H(X.ravel(),Z.ravel()).reshape(X.shape);W.meta['hm']=dict(x0=-112,z0=-112,nx=len(xs),nz=len(zs),h=np.round(h*50).astype(int).ravel().tolist())
    # 足もとの 種類（.5m）：0 舗装 1 草 2 砂 3 板 4 アスファルト 9 園の外
    xs=np.arange(-112,121,.5);zs=np.arange(-112,113,.5);X,Z=[a.ravel() for a in np.meshgrid(xs,zs)];k=np.full(len(X),9,'u1');k[contains_xy(LAND,X,Z)]=1;k[(Z<-33)&(X<shore(Z)+4.5+1.5*np.sin(Z*.5))&(k==1)]=2;k[contains_xy(PAVE,X,Z)]=0;k[contains_xy(DECK,X,Z)]=3;k[contains_xy(KART,X,Z)]=4;k[H(X,Z)<-2.6]=9
    W.bufs['mask']=k;W.meta['mask']=dict(x0=-112,z0=-112,nx=len(xs),nz=len(zs),d=.5)
def split(W,g): # 大きい物を 三角の 場所で ますに 分ける
    P,N,U,C,A,F=g.fin();c=P[F].mean(1);k=np.floor(c[:,0]/40).astype(int)*1000+np.floor(c[:,2]/40).astype(int)
    for q in np.unique(k):
        f=F[k==q];u,iv=np.unique(f,return_inverse=True);m=M();m.P,m.N,m.U,m.C,m.A,m.F=[P[u]],[N[u]],[U[u]],[C[u]],[A[u]],[iv.reshape(-1,3)];m.n=len(u);W.put(m)
def terrain(W,P,T_,dy,far=0):
    x,z=P[:,0],P[:,1];h=H(x,z)+dy;e=.6;N=nrm(np.stack([H(x-e,z)-H(x+e,z),np.full(len(x),2*e),H(x,z-e)-H(x,z+e)],1));V=np.c_[x,h,z]
    a=V[T_];cr=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);T_=T_.copy();T_[cr[:,1]<0]=T_[cr[:,1]<0][:,::-1];c=V[T_].mean(1)
    s=shore(c[:,2]);b=(c[:,2]<-33)&(c[:,0]<s+4.5+1.5*np.sin(c[:,2]*.5));kind=np.where(b,'sand','grass')
    ps=c[:,0]//40*1000+c[:,2]//40 if not far else c[:,0]//200*1000+c[:,2]//200
    for kd,mt,col in (('sand',Mt('sand'),'#ffffff'),('grass',Mt('grass'),'#ffffff')):
        for q in np.unique(ps[kind==kd]):
            f=T_[(kind==kd)&(ps==q)];u,iv=np.unique(f,return_inverse=True);tint=np.ones((len(u),3))*(1. if not far else 1.);
            if kd=='grass': t=np.clip(.5+.5*nz(x[u]*2,z[u]*2,5),0,1)[:,None];tint=np.array([.60,.90,.52])*(1-t)+np.array([.80,1.0,.58])*t
            if far and kd=='grass': tint=tint*np.array([.50,.66,.52])
            m=M();m.raw(V[u],N[u],np.c_[x[u],z[u]]*mt.u,iv.reshape(-1,3),mt,col=tint);W.put(m,glass=2)
