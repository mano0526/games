# 「紅葉の懸け舞台」の遠景：もやの かかる 紅葉の谷・三重の塔・夕日（Q=pano で 環境光 env5.hdr）
from autumn import *
q=os.environ.get('Q','lo'); s=reset(); world_eve(s); esun(s,6.0); random.seed(12); ru=random.uniform; K={'hi':1,'mid':1.3}.get(q,2.1); N=noise.noise; HZ=.00034; FR=noise.fractal
def ridge(y,c,w,h): return h*math.exp(-((y-c)/w)**2)
def gz(x,y):
    e=FR(Vector((x*.0045,y*.0045,1)),1,2,7); z=-86+20*e
    z+=max(0,(-x-95+.12*y)*.62)*min(1,y/120)*(1 if y<700 else .7)+max(0,(x-120+.02*y)*.50)*min(1,y/150)
    z+=ridge(y,330,95,66)*(.55+.75*N(Vector((x*.0075+3,1.7,.2))))*(1-math.exp(-((x-10)/85)**2)*.75)
    z+=ridge(y,620,150,120)*(.62+.9*N(Vector((x*.0050+7,4.1,.2))))*(1-math.exp(-((x-60)/130)**2)*.55)
    z+=ridge(y,1150,270,230)*(.62+.85*N(Vector((x*.0030+1,8.3,.7)))); z+=ridge(y,2200,520,470)*(.62+.8*N(Vector((x*.0017+5,2.2,.4)))); z+=ridge(y,4300,900,900)*(.66+.7*N(Vector((x*.0009+2,6.2,.4))))
    z=max(z,-31-((math.hypot(x-40,(y-262)*.8)/40)**2.2)*9+2.5*FR(Vector((x*.03,y*.03,4)),1,2,4))
    return z+max(0,z+60)*.075*FR(Vector((x*.012,y*.012,9)),1,2,6)
def landm():
    m,t,b,o=material('land'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; v=t.vor(g,.27); r=t.vor(g,.27,out=1); rr=t.add('ShaderNodeSeparateXYZ',{0:r}).outputs[0]
    k=t.m('ADD',t.m("MULTIPLY",rr,.42),t.m('MULTIPLY',t.rng(t.noise(g,.011,6,.6),.3,.7),.62),clamp=True); c=t.ramp(k,[(0,(.15,.012,.008)),(.25,(.24,.026,.010)),(.45,(.33,.070,.012)),(.62,(.34,.135,.018)),(.76,(.20,.135,.025)),(.88,(.045,.060,.018)),(1,(.018,.036,.014))])
    c=t.mix(t.rng(v,.35,.75),c,t.mix(1,c,(.30,.26,.30),'MULTIPLY')); t.set(b,'Base Color',c); t.set(b,'Roughness',.95); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('SUBTRACT',1,t.m('ADD',v,t.m('MULTIPLY',t.noise(g,.9,5,.7),.4))),'Strength':1,'Distance':5})); hazed(t,b,o,HZ); return m
def land():
    V=[];F=[]; ys=np.r_[np.linspace(-40,900,int(330/K)),np.linspace(908,6200,int(260/K))]; nx=int(560/K)
    for y in ys:
        for i in range(nx+1): x=(i/nx-.5)*(360+y*2.3); V.append((x,y,gz(x,y)))
    for j in range(len(ys)-1):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    mesh_obj('land',V,F,landm())
land()
# 木：近い 山は 本物の木
TA=maple(asset('tree_small_02','tree_small_02_LOD1',haze=HZ),.0,(.80,.76,.74)); TB=maple(asset('island_tree_01','island_tree_01_LOD1',haze=HZ),.10,(.80,.76,.74))
n=0; M={'hi':15000,'mid':12000}.get(q,7000)
while n<M:
    y=95+640*random.random()**1.25; x=ru(-1,1)*(130+y*1.02)*.92
    if abs(x-40)<13 and abs(y-262)<16: continue
    k=ru(1.5,2.6)*max(1,y/260); put(TA if random.random()<.74 else TB,(x,y,gz(x,y)-.8),(k*ru(.85,1.1),k*ru(.85,1.1),k*ru(.9,1.25)),ru(0,6.28),ru(-.1,.1),ru(-.1,.1)); n+=1
# 三重の塔
def pagoda(px,py,pz,S):
    def mt(n,c,r=.7,nz=0):
        m,t,b,o=material(n); g=t.add('ShaderNodeNewGeometry').outputs['Position']; k=t.noise(g,.9,6,.65); t.set(b,'Base Color',t.mix(t.rng(k,.35,.7),c,tuple(v*.62 for v in c))); t.set(b,'Roughness',r); hazed(t,b,o,HZ*.8); return m
    red=mt('p_red',(.30,.045,.022)); wh=mt('p_wh',(.62,.54,.44)); dk=mt('p_dk',(.055,.040,.032)); br=mt('p_br',(.34,.24,.10),.45)
    rf,t,b,o=material('p_rf'); uv=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeUVMap').outputs['UV']}); w=t.m('ABSOLUTE',t.m('SINE',t.m('MULTIPLY',uv.outputs[0],150))); n=t.noise(t.add('ShaderNodeNewGeometry').outputs['Position'],.7,7,.65); c=t.mix(t.rng(n,.4,.65),(.075,.060,.052),(.15,.12,.095)); c=t.mix(t.m('MULTIPLY',t.rng(n,.58,.7),.6),c,(.085,.10,.045)); t.set(b,'Base Color',t.mix(t.rng(w,.0,.5),t.mix(1,c,(.35,.35,.35),'MULTIPLY'),c)); t.set(b,'Roughness',.8); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':w,'Strength':.8,'Distance':.2})); hazed(t,b,o,HZ*.8)
    P=lambda x,y,z:(px+(x*.86-y*.5)*S,py+(x*.5+y*.86)*S,pz+z*S)
    def bx(x0,x1,y0,y1,z0,z1,m): V=[P(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]; mesh_obj('pb',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,False)
    def roof(z,W,h,top):
        nu,nv=28,12
        for sd in range(4):
            V=[];F=[];U=[]; ca,sa=[(1,0),(0,1),(-1,0),(0,-1)][sd]
            for j in range(nv+1):
                v=j/nv; r=W+(top-W)*v
                for i in range(nu+1): u=2*i/nu-1; zz=z+h*(v**1.55)+W*.16*abs(u)**3.2*(1-v)**1.6; x=u*r; V.append(P(ca*x+sa*r,sa*x-ca*r,zz)); U.append((u*r/W*.5+.5,v))
            for j in range(nv):
                for i in range(nu): a=j*(nu+1)+i; F.append((a,a+1,a+nu+2,a+nu+1))
            for i in range(nu): b0=len(V); u0,u1=2*i/nu-1,2*(i+1)/nu-1; V+=[P(ca*u0*W*.97+sa*W*.97,sa*u0*W*.97-ca*W*.97,z-.32+W*.16*abs(u0)**3.2),P(ca*u1*W*.97+sa*W*.97,sa*u1*W*.97-ca*W*.97,z-.32+W*.16*abs(u1)**3.2)]; U+=[(0,0)]*2; F.append((i,b0,b0+1,i+1))
            for j in range(1): b0=len(V); q_=top*.9; V+=[P(ca*-W*.97+sa*W*.97,sa*-W*.97-ca*W*.97,z-.32+W*.16),P(ca*W*.97+sa*W*.97,sa*W*.97-ca*W*.97,z-.32+W*.16),P(ca*q_+sa*q_,sa*q_-ca*q_,z-.3),P(ca*-q_+sa*q_,sa*-q_-ca*q_,z-.3)]; U+=[(0,0)]*4; F.append((b0,b0+1,b0+2,b0+3))
            o=mesh_obj('rf',V,F,rf); lay=o.data.uv_layers.new(name='UVMap')
            for l in o.data.loops: lay.data[l.index].uv=U[l.vertex_index]
    z=0; bx(-4.6,4.6,-4.6,4.6,-6,.5,mt('p_st',(.30,.27,.24)))
    for i,(w,h,W) in enumerate(((3.1,4.0,6.2),(2.7,3.0,5.6),(2.3,2.9,5.0))):
        z0=z+.5; bx(-w,w,-w,w,z0,z0+h,wh)
        for a in range(5):
            u=-w+a*w/2
            for sx in(-1,1): bx(u-.16,u+.16,sx*w-.18,sx*w+.18,z0,z0+h,red); bx(sx*w-.18,sx*w+.18,u-.16,u+.16,z0,z0+h,red)
        bx(-w*.45,w*.45,-w-.12,-w,z0,z0+h*.78,dk); bx(-w-.12,-w,-w*.45,w*.45,z0,z0+h*.78,dk)
        for zz in(z0+h*.82,z0+h-.1): bx(-w-.35,w+.35,-w-.35,w+.35,zz-.14,zz+.14,red)
        bx(-w-1.0,w+1.0,-w-1.0,w+1.0,z0-.05,z0+.12,red)
        for sx in(-1,1): bx(-w-1,w+1,sx*(w+.95)-.06,sx*(w+.95)+.06,z0+.75,z0+.87,red); bx(sx*(w+.95)-.06,sx*(w+.95)+.06,-w-1,w+1,z0+.75,z0+.87,red)
        tp=(2.7,2.3,.35)[i]; hh=(1.7,1.6,3.0)[i]; roof(z0+h+.25,W,hh,tp); z=z0+h+hh-.05
    bx(-.45,.45,-.45,.45,z,z+.7,br); bx(-.09,.09,-.09,.09,z,z+7.6,br)
    for k in range(9): r=.62-.035*k; bx(-r,r,-r,r,z+1.5+k*.5,z+1.62+k*.5,br)
PG=(40,262); pagoda(PG[0],PG[1],max(gz(PG[0]+dx,PG[1]+dy) for dx in(-7,0,7) for dy in(-7,0,7))+5.5,1.55); print('塔',PG,gz(*PG))
# 谷の 朝もや：うすい 霧の板を かさねる
def fog(y,z,h,a,sd):
    m,t,b,o=material('fog'); g=t.add('ShaderNodeNewGeometry').outputs['Position']; uv=t.add('ShaderNodeSeparateXYZ',{0:t.add('ShaderNodeTexCoord').outputs['Generated']}).outputs[2]; n=t.noise(t.vm('ADD',t.vm('MULTIPLY',g,(.0045*300/y,1,.016*300/y)),(sd,0,0)),1,8,.6); al=t.m('MULTIPLY',t.m('MULTIPLY',t.rng(n,.36,.66),t.m('MULTIPLY',t.rng(uv,1.0,.45),t.rng(uv,.0,.2))),a)
    e=t.add('ShaderNodeEmission',{0:(1.0,.82,.60,1),1:.80}); tr=t.add('ShaderNodeBsdfTransparent'); mx=t.add('ShaderNodeMixShader',{0:al}); t.l.new(tr.outputs[0],mx.inputs[1]); t.l.new(e.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0]); w=y*1.6; mesh_obj('fog',[(-w,y,z),(w,y,z),(w,y,z+h),(-w,y,z+h)],[(0,1,2,3)],m,False)
for y,z,h,a,sd in((215,-90,62,.55,1.1),(400,-85,80,.65,4.2),(780,-90,130,.7,7.7),(1500,-90,230,.7,2.6),(2900,-90,420,.6,9.4)): fog(y,z,h,a,sd)
if q=='pano':
    setup(s,1024,512,64); c=camera(s,(0,-2,3),(0,100,3),50); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'; s.render.image_settings.file_format='HDR'; render(s,OUT+'/env5.hdr')
else:
    w,h,spp={'lo':(960,540,16),'hi':(4096,2304,72),'mid':(3072,1728,56)}[q]; setup(s,w,h,spp); s.cycles.tile_size=2048; s.cycles.transparent_max_bounces=20
    if os.environ.get('SPP'): s.cycles.samples=int(os.environ['SPP'])
    camera(s,(0,-46,7),(0,100,16),78); s.view_settings.exposure=float(os.environ.get('EXP','-.15')); 
    bx=os.environ.get('BOX')
    if bx:
        for i,k in enumerate(bx.split(';')): x0,y0,x1,y1=map(float,k.split(',')); r=s.render; r.use_border=r.use_crop_to_border=True; r.border_min_x=x0/4096; r.border_max_x=x1/4096; r.border_min_y=1-y1/2304; r.border_max_y=1-y0/2304; render(s,OUT+f'/far5_box{i}.png')
    else: render(s,OUT+f'/far5_{q}.png')
