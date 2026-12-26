# そよかぜ草原の お城
from lib import *
s=reset();random.seed(5);R=np.random.RandomState(5);J=json.load(open(f'{S}/w/n/castle.json'));N=J['nodes'];ND=np.array([[n[0],n[1]] for n in N])
SEG=[(N[i][:2],N[k][:2]) for i in range(len(N)) for k in N[i][3]]
LP=np.array([n[:2] for n in N[:J['N']]])
CX,CY=640,520  # お城のまん中
def isle(x,y):  # 島の ふち（プラス＝中）
    d,_=segdist(x,y,[(LP[i],LP[(i+1)%len(LP)]) for i in range(len(LP))]);from matplotlib.path import Path
    return d
def inside(x,y):
    c=LP.mean(0);ang=np.arctan2(y-c[1],x-c[0]);a=np.arctan2(LP[:,1]-c[1],LP[:,0]-c[0]);r=np.hypot(LP[:,0]-c[0],LP[:,1]-c[1]);o=np.argsort(a);a=a[o];r=r[o];rr=np.interp(ang,np.r_[a-2*np.pi,a,a+2*np.pi],np.r_[r,r,r]);return rr-np.hypot(x-c[0],y-c[1])
def HF(x,y):
    e=inside(x,y)+78+fbm(x,y,.012,3)*34+fbm(x,y,.05,4,2)*7           # 島の ふちまで
    top=2.3+fbm(x,y,.004,5,2)*.35+3.6*smooth(420,60,np.hypot((x-1600)*.95,(y-430)*.85))+1.3*smooth(330,120,np.hypot(x-CX,(y-CY)*1.1))
    top=top+.7*smooth(200,40,np.hypot(x-330,y-560))
    dp,_=segdist(x,y,SEG);
    z=-3.0+(top+3.0)*smooth(-34,26,e);z=np.where(e<26,z+.35*fbm(x,y,.04,6)*smooth(-60,0,e)*smooth(40,0,e),z)
    # ほり と 小川
    q=np.maximum(np.abs(x-CX)/232,np.abs(y-CY)/178);qr=np.hypot(np.maximum(np.abs(x-CX)-150,0),np.maximum(np.abs(y-CY)-96,0));mo=smooth(52,74,qr)*smooth(122,100,qr)
    st,_=segdist(x,y,[((445,560),(330,625)),((330,625),(250,600)),((250,600),(120,618)),((120,618),(-40,640))]);sm=smooth(40,17,st+fbm(x,y,.03,8)*7)
    cut=np.maximum(mo,sm);z=z*(1-cut)+np.minimum(z,-1.5)*cut
    # 向こう岸：なだらかな丘と 森
    far=smooth(-250,-420,y+fbm(x,y,.006,9)*70+np.abs(x-920)*.05);z=np.maximum(z,-3+far*(5.6+3.6*fbm(x,y,.0045,10,3)+5.5*smooth(-420,-800,y)))
    for a,b,r in((-150,300,120),(-230,820,95),(2070,250,130),(2110,900,110),(2010,1210,70),(150,1230,60),(1500,1280,55)):  # 小さな島
        ee=r-np.hypot(x-a,(y-b)*1.15)+fbm(x,y,.02,int(a)%97)*26;z=np.maximum(z,-3+(4.4+r*.012)*smooth(-22,30,ee))
    fl=smooth(74,34,dp);  # 道は 平らに（たての でこぼこを ならす）
    return z,dict(path=smooth(31.5,28.5,dp+fbm(x,y,.09,11,2)*2.2),near=smooth(80,30,dp),yard=smooth(64,58,qr),wet=cut)
L=Land(HF)
# 道の高さを なめらかに：マスの高さを 決めて 道にそって のばす
nz=[float(max(1.9,L.at(*n[:2]))) for n in N]
for _ in range(3):nz=[(nz[i]*2+sum(nz[k] for k in N[i][3])/max(1,len(N[i][3])))/3 for i in range(len(N))]
d,v=segdist(L.X,L.Y,[(N[i][:2],N[k][:2],nz[i],nz[k]) for i in range(len(N)) for k in N[i][3]]);w=smooth(92,36,d);BR=[(250,600)]
br=smooth(66,52,np.hypot(L.X-195,(L.Y-612)));w=w*(1-br);L.Z=L.Z*(1-w)+v*w;L.M['path']*=(1-br);L.M['br']=br
json.dump(dict(h=[round(z*U,1) for z in nz]),open(f'{S}/w/castle_h.json','w'))
print('地形',flush=True)
# ---- 地面の材質
def ground(t):
    p=t.attr('path');nz_=t.nz();pz=t.new('ShaderNodeSeparateXYZ');t.set(pz,0,t.pos());z=pz.outputs[2]
    g,gr,gn=tex(t,'leafy_grass',.16);g=t.mix(.86,g,t.mix(t.ramp(t.noise(.10,3),.35,.7),srgb('#8cc63a'),srgb('#4f9a34')));g=t.mix(t.m('MULTIPLY',t.ramp(t.noise(.8,5,.65),.4,.7),.5),g,t.hsv(g,.49,1.05,.62))
    s1,sr,sn=tex(t,'coast_sand_01',.12);s1=t.hsv(s1,.5,.95,1.15);rk,rr,rn=tex(t,'rock_face_03',.10);rk=t.mix(.45,rk,srgb('#a89a86'));rk=t.hsv(rk,.5,1.1,1.05)
    c1,cr,cn=tex(t,'cobblestone_floor_04',.17);c1=t.mix(.42,t.hsv(c1,.5,.9,1.55),srgb('#d8c39a'))
    zz=t.m('ADD',z,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(.7,4),.5),1.1))
    c=t.mix(t.ramp(zz,.9,.55),g,s1);k=t.ramp(t.m('ADD',nz_,t.m('MULTIPLY',t.m('SUBTRACT',t.noise(1.1,5),.5),.25)),.80,.66);c=t.mix(k,c,rk)
    ed=t.m('MULTIPLY',p,t.m('SUBTRACT',1,p));c=t.mix(t.ramp(ed,.04,.22),c,srgb('#7a5a36'));pp=t.ramp(p,.55,.72);c=t.mix(pp,c,c1);y=t.attr('yard');c=t.mix(t.ramp(y,.3,.7),c,t.hsv(c1,.5,.5,1.05))
    wetz=t.ramp(z,.28,.02);c=t.mix(wetz,c,t.hsv(c,.5,1.15,.55));deep=t.ramp(z,-.4,-2.4);c=t.mix(t.m('MULTIPLY',deep,.8),c,srgb('#5a7f62'))
    n=nmap(t,t.mix(pp,t.mix(k,gn,rn),cn),1.1);return {'Base Color':c,'Roughness':t.mix(pp,(.9,)*3,(.72,)*3),'Normal':n}
L.mesh(mat('ground',ground))
# ---- 葉・草・花
def leafmat(n,c1,c2,tr=.35,v=.5):
    def f(t):
        r=t.rnd();c=t.mix(r,srgb(c1),srgb(c2));h=t.new('ShaderNodeSeparateXYZ');t.set(h,0,t.new('ShaderNodeTexCoord').outputs['UV']);c=t.mix(t.m('MULTIPLY',t.ramp(h.outputs[1],.7,.0),v),c,t.hsv(c,.5,1.1,.40));b=t.new('ShaderNodeBsdfTranslucent');t.set(b,0,t.hsv(c,.49,1.1,1.25));mx=t.new('ShaderNodeMixShader');t.set(mx,0,tr);t.l.new(t.b.outputs[0],mx.inputs[1]);t.l.new(b.outputs[0],mx.inputs[2]);t.l.new(mx.outputs[0],t.o.inputs[0]);return {'Base Color':c,'Roughness':.55,'Specular IOR Level':.25}
    return mat(n,f)
def tuft(n,h,sp,seed,w=.045):
    r=np.random.RandomState(seed);v=[];f=[];uv=[]
    for i in range(n):
        a=r.uniform(0,6.28);o=np.array([r.normal(0,sp),r.normal(0,sp)]);le=np.array([math.cos(a),math.sin(a)])*r.uniform(.1,.6)*h;hh=h*r.uniform(.6,1.1);pd=np.array([-math.sin(a),math.cos(a)])*w;b=len(v)
        for k,q in((0,1.),(.5,.8),(1,0.)):
            c=o+le*k*k;v+=[(c[0]-pd[0]*q,c[1]-pd[1]*q,hh*k*(1-.12*k)),(c[0]+pd[0]*q,c[1]+pd[1]*q,hh*k*(1-.12*k))]
        for k in range(2):f.append((b+2*k,b+2*k+1,b+2*k+3,b+2*k+2));uv+=[(0,k*.5),(1,k*.5),(1,k*.5+.5),(0,k*.5+.5)]
    return mesh('tuft',v,f,uv)
gm=leafmat('grass','#7fc93a','#4d9a2c',.4);gm2=leafmat('grass2','#a8d64a','#6bb13a',.4);TU=[tuft(16,.42,.16,i) for i in range(4)]+[tuft(14,.62,.15,i+9) for i in range(3)]
for i,m in enumerate(TU):m.materials.append(gm if i%2 else gm2)
def flower(col,cen,h,seed,k=6,rs=.13):
    r=np.random.RandomState(seed);v=[];f=[];uv=[];mi=[]
    for q in range(3):
        o=np.array([r.normal(0,.16),r.normal(0,.16)]);hh=h*r.uniform(.8,1.15);b=len(v);v+=[(o[0]-.015,o[1],0),(o[0]+.015,o[1],0),(o[0]+.015,o[1],hh),(o[0]-.015,o[1],hh)];f.append((b,b+1,b+2,b+3));uv+=[(0,0),(1,0),(1,1),(0,1)];mi.append(0)
        tl=np.array([r.normal(0,.25),-.45+r.normal(0,.2),1.]);tl/=np.linalg.norm(tl);ux=np.cross([0,1,0],tl);ux/=np.linalg.norm(ux);uy=np.cross(tl,ux);C=np.array([o[0],o[1],hh])
        for j in range(k):
            a=j/k*6.283;d0=ux*math.cos(a)+uy*math.sin(a);d1=-ux*math.sin(a)+uy*math.cos(a);b=len(v);v+=[C,C+d0*rs*.6+d1*rs*.38+tl*.03,C+d0*rs+tl*.045,C+d0*rs*.6-d1*rs*.38+tl*.03];f.append((b,b+1,b+2,b+3));uv+=[(0,.4),(1,.8),(0,1),(1,.8)];mi.append(1)
        b=len(v);v+=[C+tl*.03+(ux*math.cos(a)+uy*math.sin(a))*rs*.24 for a in np.linspace(0,6.283,7)[:-1]]+[C+tl*.07];f+=[(b+j,b+(j+1)%6,b+6) for j in range(6)];uv+=[(0,1)]*18;mi+=[2]*6
    m=mesh('fl',v,f,uv,True,mi);[m.materials.append(x) for x in(gm,leafmat('p'+col,col,col,.35,.25),leafmat('c'+cen,cen,cen,.1,.2))];return m
FL=[flower('#ffffff','#ffc21f',.5,1),flower('#ffd42e','#f08a12',.45,2),flower('#ff6f9c','#ffd84d',.5,3),flower('#a678f0','#ffe27a',.55,4),flower('#ff5a45','#5a2a1a',.6,5,5,.15)]
def okg(x,y):return L.at(x,y)>.95 and L.at(x,y,L.M['path'])<.12 and L.slope(x,y)<.75 and L.at(x,y,L.M['yard'])<.1 and L.at(x,y,L.M['br'])<.05
K=1.
n=int(95000*K);xy=np.stack([R.uniform(-420,2280,n*3),R.uniform(-880,1420,n*3)],1);fd=smooth(-250,-420,xy[:,1]);keep=(L.at(xy[:,0],xy[:,1])>1.0)&(L.at(xy[:,0],xy[:,1],L.M['path'])<.10)&(L.slope(xy[:,0],xy[:,1])<.8)&(L.at(xy[:,0],xy[:,1],L.M['yard'])<.1)&(R.rand(n*3)>fd*.72);xy=xy[keep][:n]
den=fbm(xy[:,0],xy[:,1],.02,21);nr=L.at(xy[:,0],xy[:,1],L.M['near']);tall=(den>.15)&(nr<.5);ix=np.where(tall,R.randint(4,7,len(xy)),R.randint(0,4,len(xy)))
scatter('gr',np.stack([xy[:,0]/U,-xy[:,1]/U,L.at(xy[:,0],xy[:,1])-.03],1),np.stack([R.normal(0,.15,len(xy)),R.normal(0,.15,len(xy)),R.uniform(0,6.3,len(xy))],1),R.uniform(.7,1.25,len(xy))*(1-.42*nr),ix,TU,'T')
n=26000;xy=np.stack([R.uniform(-420,2280,n),R.uniform(-600,1400,n)],1);cl=fbm(xy[:,0],xy[:,1],.017,33,3);ok=np.array([okg(*p) for p in xy])&(cl>.18)&(L.at(xy[:,0],xy[:,1],L.M['near'])<.93);xy=xy[ok];kd=((fbm(xy[:,0],xy[:,1],.006,44,2)+1)*3.1).astype(int)%5;kd=np.where(R.rand(len(xy))<.18,R.randint(0,5,len(xy)),kd)
scatter('fl',np.stack([xy[:,0]/U,-xy[:,1]/U,L.at(xy[:,0],xy[:,1])],1),np.stack([R.normal(0,.1,len(xy)),R.normal(0,.1,len(xy)),R.uniform(-.6,.6,len(xy))],1),R.uniform(.9,1.45,len(xy)),kd,FL,'T');print('草',len(xy),flush=True)
# 道の ふち石・小石
STN=[asset('rock_moss_set_02',f'rock_moss_set_02_rock{k}',.75,.5,1.5) for k in('08','09','11','12')]
pts=[];rot=[];sc=[]
for a,b in SEG:
    a,b=np.array(a),np.array(b);d=(b-a);l=np.linalg.norm(d);d/=l;nn=np.array([-d[1],d[0]])
    for sd in(-1,1):
        u=0
        while u<l:
            q=a+d*u+nn*sd*(33+R.normal(0,1.2));u+=R.uniform(9,15)
            dd=np.min(np.hypot(ND[:,0]-q[0],ND[:,1]-q[1]));ds,_=segdist(np.array([q[0]]),np.array([q[1]]),SEG)
            if ds[0]<29.5 or L.at(*q,L.M['br'])>.1:continue
            pts.append((q[0]/U,-q[1]/U,float(L.at(*q))-.08));rot.append((R.normal(0,.2),R.normal(0,.2),R.uniform(0,6.3)));sc.append(R.uniform(.19,.32))
scatter('edge',pts,rot,sc,R.randint(0,4,len(pts)),STN,'T')
p=poisson(420,(-420,2280,-500,1420),26,lambda x,y:-2.5<L.at(x,y)<1.1 and R.rand()<.6,7)
scatter('peb',np.stack([p[:,0]/U,-p[:,1]/U,L.at(p[:,0],p[:,1])-.1],1),R.uniform(0,6.3,(len(p),3))*[.1,.1,1],R.uniform(.25,.9,len(p))**1.4+.15,R.randint(0,4,len(p)),STN,'T')
# マスの 台石（上は まっ白＝ゲームの中で 色と 絵を のせる）
rim=tinted('rim','castle_brick_02_white',.35,'#e9dcc0',.7,dirt=.25,val=1.1);white=mat('discw',lambda t:{'Base Color':(.80,.80,.80),'Roughness':.55})
for i,n_ in enumerate(N):
    ps=L.at(np.array([n_[0]]),np.array([n_[1]]))[0] if L.at(n_[0],n_[1],L.M['br'])<.5 else nz[i]
    z=max(nz[i],ps)-.02;me=lathe([(1.36,-.3),(1.36,.12),(1.30,.19),(1.18,.20),(1.15,.17),(1.13,.17)],44,us=.4,vs=.4);obj('rim',me,'T',rim,P(n_[0],n_[1],z));me=lathe([(1.13,.165),(.0001,.165)],44);obj('disc',me,'T',white,P(n_[0],n_[1],z))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'castle_props.py')).read())
sun();world();camera()
if __name__=='__main__':
    W=dict(lo=1536,mid=3072,hi=6144)[Q];spp=dict(lo=20,mid=40,hi=36)[Q];bpy.context.scene.render.threads_mode='FIXED';bpy.context.scene.render.threads=int(os.environ.get("TH","4"))
    render(f'{S}/w/castle_{Q}',os.environ.get('L','T,P0,P1,P2,P3').split(','),spp,W,eval(os.environ['BOX']) if 'BOX' in os.environ else None)
