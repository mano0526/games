# 「朝焼けの一枚岩」の遠景：砂の大地に ならぶ 卓状の岩山（Q=pano で 環境光 env3.hdr）
from desert import *
q=os.environ.get('Q','lo'); s=reset(); world_dawn(s); dsun(s,5.2); random.seed(12); K={'hi':1,'mid':1.35}.get(q,2.2); N=noise.noise
RK=sandstone('mesa',9.0,.00060,.8); RF=sandstone('mesaF',22.0,.00060,.8)
def mesa(cx,cy,rx,ry,h,sd,res,mat=RK,base=-64):
    """がけ＋すその がれ。上は 平ら"""
    nu=max(80,int(2*math.pi*max(rx,ry)*1.2/res)); H=h-base; hs=[0,.18,.34,.42,.44]; 
    prof=[(0,2.15),(.12,1.75),(.26,1.42),(.38,1.18),(.44,1.08),(.445,1.03),(.70,1.0),(.715,.965),(.985,.94),(1.0,.92)]; zs=np.linspace(0,1,max(30,int(H/res))); pf=np.interp(zs,[p[0] for p in prof],[p[1] for p in prof]); nr=10; V=[];F=[]
    for j in range(len(zs)+nr):
        top=j>=len(zs); k=zs[min(j,len(zs)-1)]; m=pf[min(j,len(zs)-1)]*(1-(j-len(zs)+1)/nr if top else 1); cl=min(1,max(0,(k-.36)/.1))
        for i in range(nu):
            a=2*math.pi*i/nu; ca,sa=math.cos(a),math.sin(a); p=Vector((ca*1.3+sd,sa*1.3,sd)); r=1+.55*noise.fractal(p,1,2,5); w=Vector((ca*rx/res*.05+sd,sa*ry/res*.05,k*.5)); r-=.10*cl*max(0,1-abs(N(w))*7)*(0 if top else 1); g=Vector((ca*7+sd,sa*7,k*1.3)); r+=(1-cl)*.12*(1-abs(N(g))*2.2)*(1-k)
            r+=cl*.045*N(Vector((sd,ca,k*26))); x=cx+ca*rx*r*m; y=cy+sa*ry*r*m; z=base+H*k; d=noise.fractal(Vector((x,y,z))*(.9/res*.12),1,2,5)*res*1.1; V.append((x+ca*d,y+sa*d,z+(d*.5 if not top else 0)+(H*.05*noise.fractal(Vector((x/rx*1.2,y/ry*1.2,sd)),1,2,4) if k>.97 else 0)))
    n=len(zs)+nr
    for j in range(n-1):
        for i in range(nu): i2=(i+1)%nu; F.append((j*nu+i,j*nu+i2,(j+1)*nu+i2,(j+1)*nu+i))
    mesh_obj('mesa',V,F,mat)
# 手前の 塔のような岩 → 中ほどの 岩山 → 遠い 台地
mesa(-120,360,17,14,64,2.3,.8*K); mesa(-86,410,9,9,38,5.1,.7*K); mesa(150,430,44,30,58,7.7,1.1*K); mesa(218,400,10,9,70,9.4,.7*K); mesa(20,760,34,26,52,3.9,1.3*K)
mesa(-330,760,150,90,96,1.4,2.4*K); mesa(470,900,170,110,120,6.2,2.7*K); mesa(120,1500,150,90,88,8.8,3.6*K,RF); mesa(-900,1700,420,220,190,4.4,6*K,RF); mesa(1150,2000,480,260,230,2.9,7*K,RF); mesa(-150,2700,600,240,150,7.1,8*K,RF)
# 砂の大地：砂丘と 風のもよう、まばらな しげみ
def land():
    m,t,b,o=material('land'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; n=t.noise(g,.012,10,.62,.4); f=t.noise(g,.22,10,.7); rp=t.noise(t.vm('MULTIPLY',g,(.10,.55,1)),1,6,.6,.8); c=t.ramp(t.m('ADD',t.m('MULTIPLY',n,.6),t.m('MULTIPLY',f,.4)),[(.34,(.20,.075,.036)),(.50,(.40,.185,.092)),(.66,(.60,.34,.19))])
    sh=t.m('MULTIPLY',t.rng(t.vor(g,.16),.30,.16),t.rng(t.noise(g,.010,6,.6),.46,.58)); c=t.mix(t.m('MULTIPLY',sh,.65),c,(.17,.15,.075)); t.set(b,'Base Color',c); t.set(b,'Roughness',.92); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',t.m('MULTIPLY',rp,.8),t.m('ADD',f,t.m('MULTIPLY',sh,2.2))),'Strength':.8,'Distance':1.6})); hazed(t,b,o,.00060)
    V=[];F=[]; ys=np.r_[np.linspace(-60,700,int(260/K)),np.linspace(710,7000,int(140/K))]; nx=int(420/K)
    for y in ys:
        for i in range(nx+1): x=(i/nx-.5)*(500+y*3.2); d=noise.fractal(Vector((x*.004,y*.007,1)),1,2,5); du=1-abs(N(Vector((x*.009+.6*N(Vector((x*.004,y*.004,3))),y*.022,6)))*2); V.append((x,y,-64+9*d+6*max(0,du)**2))
    for j in range(len(ys)-1):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    mesh_obj('land',V,F,m)
land()
if q=='pano':
    setup(s,1024,512,64); c=camera(s,(0,-2,3),(0,100,3),50); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'; s.render.image_settings.file_format='HDR'; render(s,OUT+'/env3.hdr')
else:
    w,h,spp={'lo':(960,540,20),'hi':(4096,2304,128),'mid':(3072,1728,64)}[q]; setup(s,w,h,spp); s.cycles.tile_size=2048
    camera(s,(0,-46,7),(0,100,16),78); s.view_settings.exposure=float(os.environ.get('EXP','-.05')); render(s,OUT+f'/far3_{q}.png')
