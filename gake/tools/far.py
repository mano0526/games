# 遠景（空・海・断崖・遺跡）と、環境光用の全天画像
from common import *
q=os.environ.get('Q','lo'); s=reset(); world_sky(s); sun(s)
random.seed(5)
# 海
def sea():
    m,t,b,o=material('sea'); g=t.add('ShaderNodeNewGeometry').outputs['Position']
    g2=t.vm('MULTIPLY',g,(1,.55,1))
    h=t.m('ADD',t.m('MULTIPLY',t.noise(g2,.035,6,.6,.4),5.0),t.m('ADD',t.m('MULTIPLY',t.noise(g2,.22,8,.62,.3),1.15),t.m('MULTIPLY',t.noise(g2,1.3,6,.6),.16)))
    bump=t.add('ShaderNodeBump',{'Height':h,'Strength':.75,'Distance':1.0})
    foam=t.m('MULTIPLY',t.rng(t.noise(g2,.11,10,.7,.8),.60,.70),t.rng(t.noise(g,.9,8,.75),.45,.62))
    t.set(b,'Base Color',t.mix(foam,(.012,.035,.045),(.62,.66,.66))); t.set(b,'Roughness',t.m('ADD',.07,t.m('MULTIPLY',foam,.6))); t.set(b,'IOR',1.33); t.set(b,'Normal',bump)
    S=9000; mesh_obj('sea',[(-S,-300,-26),(S,-300,-26),(S,S,-26),(-S,S,-26)],[(0,1,2,3)],m)
sea()
def rockmat(hazek=.00045):
    m,t,b,o=material('cliff'); geo=t.add('ShaderNodeNewGeometry'); g=geo.outputs['Position']; nz=t.add('ShaderNodeSeparateXYZ',{0:geo.outputs['Normal']}).outputs[2]
    st=t.noise(t.vm('MULTIPLY',g,(.35,.35,2.4)),.12,10,.65,.6); n=t.noise(g,.35,12,.65)
    c=t.ramp(t.m('ADD',t.m('MULTIPLY',st,.65),t.m('MULTIPLY',n,.35)),[(.3,(.045,.04,.037)),(.5,(.17,.145,.12)),(.68,(.42,.35,.27))])
    green=t.m('MULTIPLY',t.rng(nz,.35,.7),t.rng(t.noise(g,.06,10,.7),.36,.5))
    c=t.mix(green,c,t.ramp(t.noise(g,.8,6,.7),[(.35,(.022,.035,.012)),(.7,(.10,.115,.035))]))
    zc=t.add('ShaderNodeSeparateXYZ',{0:g}).outputs[2]; wet=t.rng(t.m('ADD',zc,t.m('MULTIPLY',n,8)),-20,-14)
    c=t.mix(wet,t.mix(1,c,(.3,.3,.3),'MULTIPLY'),c)
    t.set(b,'Base Color',c); t.set(b,'Roughness',t.m('ADD',.35,t.m('MULTIPLY',wet,.55)))
    t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.m('ADD',t.m('MULTIPLY',st,2),n),'Strength':1.0,'Distance':1.6}))
    # 空気遠近：距離で空の色に
    dist=t.add('ShaderNodeCameraData').outputs['View Distance']; f=t.m('SUBTRACT',1,t.m('EXPONENT',t.m('MULTIPLY',dist,-hazek)))
    em=t.add('ShaderNodeEmission',{0:(.60,.52,.52,1),1:.60}); mx=t.add('ShaderNodeMixShader',{0:f}); t.l.new(b.outputs[0],mx.inputs[1]); t.l.new(em.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0])
    return m
R=rockmat()
def cliff(cx,cy,rx,ry,h,seed,res=1.6,top=.25):
    """海から立つ岩の柱・断崖。横に層、縦に割れ目"""
    nu=max(90,int(2*math.pi*max(rx,ry)/res)); nv=max(40,int((h+30)/res)); V=[];F=[]; nr=14
    for j in range(nv+nr):
        k=min(1,j/(nv-1)); z=-30+(h+30)*k; ins=1-.30*k**1.6 if j<nv else (1-.30)*(1-(j-nv+1)/nr)
        for i in range(nu):
            a=2*math.pi*i/nu; ca,sa=math.cos(a),math.sin(a)
            q=Vector((ca*rx*.045+seed*9,sa*ry*.045,z*.02))
            r=1+.42*(noise.fractal(q*1.2,1,2,5))
            v2=Vector((ca*rx*.11+seed,sa*ry*.11,z*.025)); cr=abs(noise.noise(v2*1.9)); r-=.16*max(0,1-cr*7)
            lay=noise.noise(Vector((seed,ca*.6,z*.16)))*.08; r+=lay
            x=cx+ca*rx*r*ins; y=cy+sa*ry*r*ins
            zz=z+(noise.fractal(Vector((x*1.6/rx,y*1.6/ry,seed)),1.1,2.1,6)*h*top*(k**4 if k<1 else 1))
            d=noise.fractal(Vector((x*.22,y*.22,zz*.22)),.9,2,5)*1.3
            V.append((x+ca*d,y+sa*d,zz+d*.4))
    N=nv+nr
    for j in range(N-1):
        for i in range(nu):
            i2=(i+1)%nu; F.append((j*nu+i,j*nu+i2,(j+1)*nu+i2,(j+1)*nu+i))
    return mesh_obj('cliff',V,F,R)
k=1 if q in('hi','mid') else 2.2
cliff(-330,430,120,90,100,1.3,1.6*k); cliff(40,640,40,34,84,2.1,1.1*k); cliff(330,470,150,100,120,3.7,1.7*k); cliff(135,330,17,15,52,4.2,.7*k); cliff(170,390,24,20,66,9.2,.9*k)
cliff(-75,260,10,9,24,5.5,.55*k); cliff(-560,1000,260,200,170,6.1,4*k); cliff(620,1300,330,240,230,7.4,5*k); cliff(60,1900,420,200,150,8.8,7*k)
# 遠くの こわれた水道橋
def ruin():
    V=[];F=[]
    def box(x,y,z,sx,sy,sz):
        n=len(V); 
        for dx,dy,dz in((-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)): V.append((x+dx*sx/2,y+dy*sy/2,z+dz*sz/2))
        F.extend([tuple(n+i for i in f) for f in((0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7))])
    x0=-168
    for b in range(9):
        x=x0+b*24; y=330+b*9
        if b in(5,): top=22
        elif b==6: top=9
        else: top=62
        for i in range(int((top+30)/2.2)): box(x+random.uniform(-.12,.12),y,-30+i*2.2,6.4,6,2.12)
        if b<4 or b==7:
            for i in range(15):
                a=math.pi*(i+.5)/15; box(x+12+math.cos(a)*10,y-2.5,34+math.sin(a)*10*1.5+4,3.2,5.6,3.2)
            for i in range(12): 
                if random.random()<.93: box(x+1+i*2.05,y-2.5,58,2,5.6,2.1); box(x+1+i*2.05,y-2.5,55.8,2,5.4,2.1); box(x+1+i*2.05,y-2.5,53.6,2,5.4,2.1)
    o=mesh_obj('ruin',V,F,R,False); m=o.modifiers.new('b','BEVEL'); m.width=.25; m.segments=2; return o
ruin()
CAM=(0,-46,7)
if q=='pano':
    setup(s,1024,512,64); 
    for o in list(bpy.data.objects):
        if o.name=='Sun': o.hide_render=False
    c=camera(s,(0,-2,3),(0,100,3),50); c.data.type='PANO'; c.data.panorama_type='EQUIRECTANGULAR'
    s.render.image_settings.file_format='HDR'; render(s,OUT+'/env.hdr')
else:
    w,h,spp={'lo':(960,540,24),'hi':(4096,2304,256),'mid':(3072,1728,72)}[q]; setup(s,w,h,spp)
    camera(s,CAM,(0,100,16),78); s.view_settings.exposure=float(os.environ.get('EXP','0')); render(s,OUT+f'/far_{q}.png')
