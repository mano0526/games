# 「花明かりの水舞台」で共通に使う 夕暮れの空・桜・ぬれた石・灯籠。PH の中身は green.py と同じ
import green
from mathutils import Vector, Matrix
green.GSUN=Vector((-.52,-.55,.62)).normalized(); green.GHAZE=(.40,.31,.44)
from green import *
def world_dusk(s,k=1.0):
    w=s.world; w.use_nodes=True; t=NT(w.node_tree); t.n.clear(); out=t.add('ShaderNodeOutputWorld'); bg=t.add('ShaderNodeBackground'); t.l.new(bg.outputs[0],out.inputs[0])
    d=t.add('ShaderNodeTexCoord').outputs['Generated']; z=t.add('ShaderNodeSeparateXYZ',{0:d}).outputs[2]; zp=t.m('MAXIMUM',z,0.0)
    c=t.ramp(zp,[(0,(.98,.52,.40)),(.07,(.80,.42,.46)),(.17,(.46,.32,.52)),(.38,(.17,.18,.42)),(.9,(.045,.060,.19))])
    p=t.vm('MULTIPLY',t.vm('SCALE',d,t.m('DIVIDE',1,t.m('ADD',zp,.10))),(1,1.7,0))
    def den(v): return t.m('ADD',t.m('MULTIPLY',t.noise(v,.50,13,.58,.35),.7),t.m('MULTIPLY',t.noise(v,.14,3,.5),.42))
    a=den(p); b=den(t.vm('ADD',p,(-.1,.4,0))); lit=t.m('ADD',.5,t.m('MULTIPLY',t.m('SUBTRACT',a,b),5),clamp=True); cl=t.ramp(lit,[(0,(.13,.12,.25)),(.5,(.50,.32,.44)),(1,(1.35,.66,.52))])
    c=t.mix(t.m('MULTIPLY',t.rng(a,.50,.66),t.rng(z,.02,.14)),c,cl); c=t.mix(t.rng(z,-.05,.0),(.06,.055,.09),c); t.set(bg,0,c); t.set(bg,1,k)
def dusk(s,p=2.2):
    o=gsun(s,p); o.data.color=(.70,.74,1.0); o.data.angle=math.radians(9); return o
def area(s,p,to,sz,e,c):
    l=bpy.data.lights.new('a','AREA'); l.shape='DISK'; l.size=sz; l.energy=e; l.color=c; o=bpy.data.objects.new('a',l); s.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(to)-Vector(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def pt(s,p,e,c=(1,.58,.26),r=.1):
    l=bpy.data.lights.new('l','POINT'); l.energy=e; l.color=c; l.shadow_soft_size=r; o=bpy.data.objects.new('l',l); s.collection.objects.link(o); o.location=p; return o
def petalmat(name='sk',haze=0,em=.0):
    m,t,b,o=material(name); r=t.add('ShaderNodeObjectInfo').outputs['Random']; q=t.add('ShaderNodeAttribute',attribute_name='pt').outputs['Fac']
    c=t.mix(q,t.ramp(r,[(0,(.78,.34,.43)),(.4,(.86,.50,.57)),(1,(.92,.66,.70))]),t.ramp(r,[(0,(.90,.62,.68)),(.5,(.94,.76,.79)),(1,(.96,.87,.87))]))
    di=t.add('ShaderNodeBsdfDiffuse',{'Color':c}); tr=t.add('ShaderNodeBsdfTranslucent',{'Color':c}); mx=t.add('ShaderNodeMixShader',{0:.42}); t.l.new(di.outputs[0],mx.inputs[1]); t.l.new(tr.outputs[0],mx.inputs[2]); t.l.new(mx.outputs[0],o.inputs[0])
    if haze: hazed(t,b,o,haze)
    return m
def cluster(mat,n=9,R=.17,sz=.052,seg=3,seed=0):
    """花の ひとかたまり：5まいの 花びらの花を 丸く あつめる"""
    rd=random.Random(seed); V=[];F=[];A=[]
    for _ in range(n):
        d=Vector((rd.gauss(0,1),rd.gauss(0,1),rd.gauss(0,1)-.1)).normalized(); c=d*R*rd.uniform(.45,1); q=(d+Vector((rd.gauss(0,.4),rd.gauss(0,.4),rd.gauss(0,.4)))).to_track_quat('Z','Y').to_matrix(); s_=sz*rd.uniform(.8,1.2); cup=rd.uniform(.15,.7); a0=rd.uniform(0,6)
        for i in range(5):
            a=a0+i*2*math.pi/5; b=len(V)
            for r,w,h,p in((.08,0,0,0),(.62,.36,.30*cup,.6),(1.0,.24,.62*cup,1),(.90,0,.58*cup,.9)):
                for sg in((-1,1) if w else (0,)): V.append(tuple(c+q@Vector((math.cos(a)*r-math.sin(a)*w*sg,math.sin(a)*r+math.cos(a)*w*sg,h))*s_)); A.append(p)
            F+=[(b,b+1,b+5,b+2),(b+1,b+3,b+5),(b+2,b+5,b+4)]
    me=bpy.data.meshes.new('cl'); me.from_pydata(V,[],F); at=me.attributes.new('pt','FLOAT','POINT'); at.data.foreach_set('value',A); me.materials.append(mat); me.shade_smooth(); return me
def barkmat(name='bk',haze=0):
    m,t,b,o=material(name); g=t.add('ShaderNodeNewGeometry').outputs['Position']; c=box(t,g,'japanese_cedar_bark/diff.jpg',.8 if not haze else .1); h=t.add('ShaderNodeHueSaturation',{'Saturation':.35,'Value':.42}); t.set(h,'Color',c); t.set(b,'Base Color',t.mix(1,h.outputs[0],(1.0,.88,.90),'MULTIPLY')); t.set(b,'Roughness',.8); t.set(b,'Normal',t.add('ShaderNodeBump',{'Height':t.noise(g,14 if not haze else 2,8,.7),'Strength':.7,'Distance':.03}))
    if haze: hazed(t,b,o,haze)
    return m
def sakura(seed,H=8.0,lean=(0,0),spread=1.0,droop=.0,depth=6,r0=.30,tw=.34):
    """枝を 分かれさせて 木を つくる。返す物：枝の曲線 [(点,太さ)…]・花を おく点 [(場所,大きさ)]"""
    rd=random.Random(seed); C=[];P=[]
    def grow(p,d,L,r,k):
        pts=[(p,r)]; n=7 if k>=depth-1 else 5; q=p.copy(); dd=d.copy()
        for i in range(n):
            dd=(dd+Vector((rd.gauss(0,.13),rd.gauss(0,.13),rd.gauss(0,.10)+(.05 if k>depth-2 else -.02-droop*(depth-k)*.05)))).normalized(); q=q+dd*L/n; rr=r*(1-.45*(i+1)/n); pts.append((q.copy(),rr))
            if k<=3 and rd.random()<(1 if k<3 else .7):
                for _ in range(2 if k else 3): P.append((q+Vector((rd.gauss(0,1),rd.gauss(0,1),rd.gauss(0,1)))*.10*H/8,rd.uniform(.75,1.25)))
            if k<=3 and rd.random()<.55: grow(q,(dd+Vector((rd.gauss(0,.8),rd.gauss(0,.8),rd.gauss(.1,.5)))).normalized(),L*.45,rr*.45,min(k-1,1)) if k>0 else None
        C.append(pts)
        if k<=0: return
        m=3 if k==depth or rd.random()<.45 else 2
        for i in range(m):
            a=i*2.09+rd.uniform(-.5,.5)+k if m==3 else (i*math.pi+rd.uniform(-.5,.5)+k*1.3); u=dd.orthogonal().normalized(); v=dd.cross(u); an=rd.uniform(tw*1.0,tw*2.1)*spread; nd=(dd*math.cos(an)+(u*math.cos(a)+v*math.sin(a))*math.sin(an)); nd.z=nd.z*.86; grow(q,nd.normalized(),L*rd.uniform(.70,.86),rr*(.74 if m==2 else .64),k-1)
    grow(Vector((0,0,-.1)),Vector((lean[0],lean[1],1)).normalized(),H*.30,r0,depth); return C,P
def branches(C,mat,minr=.0,name='tree',sides=7):
    V=[];F=[]
    for pts in C:
        if pts[0][1]<minr: continue
        b=len(V); n=max(4,sides*2 if pts[0][1]>.12 else sides if pts[0][1]>.05 else 4)
        for i,(p,r) in enumerate(pts):
            d=(pts[min(i+1,len(pts)-1)][0]-pts[max(i-1,0)][0]).normalized(); u=d.orthogonal().normalized(); v=d.cross(u)
            for j in range(n): a=2*math.pi*j/n; V.append(tuple(p+(u*math.cos(a)+v*math.sin(a))*max(r,.006)))
        for i in range(len(pts)-1):
            for j in range(n): F.append((b+i*n+j,b+i*n+(j+1)%n,b+(i+1)*n+(j+1)%n,b+(i+1)*n+j))
    me=bpy.data.meshes.new(name); me.from_pydata(V,[],F); me.materials.append(mat); me.shade_smooth(); return me
def scatter(name,P,cl,seed=0,k=1.0,col=None):
    """花の かたまりを 点に おく（点ごとに 親の面を 持つ＝とても 軽い）"""
    rd=random.Random(seed); objs=[]
    for i,(p,s_) in enumerate(P):
        o=bpy.data.objects.new(name,rd.choice(cl)); (col or bpy.context.scene.collection).objects.link(o); o.location=p; o.scale=(s_*k,)*3; o.rotation_euler=(rd.uniform(0,6),rd.uniform(0,6),rd.uniform(0,6)); objs.append(o)
    return objs
if __name__=='__main__':
    s=reset(); world_dusk(s,.8); dusk(s); random.seed(1); mt=petalmat(); cl=[cluster(mt,seed=i) for i in range(6)]; C,P=sakura(int(os.environ.get('SD','3'))); put(branches(C,barkmat()),(0,0,0)); scatter('f',P,cl); print('枝',len(C),'花',len(P)); mesh_obj('g',[(-30,-30,0),(30,-30,0),(30,30,0),(-30,30,0)],[(0,1,2,3)],material('g')[0]); pt(s,(1.5,-1.5,1.2),160); setup(s,900,900,32); camera(s,(3,-17,3.2),(0,0,4.4),36); s.view_settings.exposure=.5; render(s,OUT+'/tree.png')
