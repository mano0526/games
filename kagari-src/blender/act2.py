# 二ノ層「沈んだ書庫」：水びたしの 大書庫。青緑の灯
from kit import *
ST=mat('medieval_blocks_05',2.2,(.46,.56,.60),moss=.6,per=.28);FG=mat('concrete_wall_008',1.7,(.30,.38,.42),disp=.03,rough=.42,per=.34,moss=.5);W1=mat('stone_wall_04',2.6,(.46,.58,.62),moss=.8);WD=mat('brown_planks_05',1.6,(.62,.50,.42),disp=.015,rough=.8,gain=.8);DK=mat('medieval_wood',1.0,(.34,.26,.22),disp=.02);IR=mat('rusty_metal_02',.6,(.35,.38,.36),gain=.8)
FL=mat('monastery_stone_floor',3.2,(.40,.46,.48),rough=.6)
V=os.environ.get('V','')
flags(-10,10,-7.5,5.6,FG);floor(-6,6,5.5,18,FL,('monastery_stone_floor',3.2,.05),.07)
for o in S.collection.objects:
    if o.type=='MESH' and len(o.data.vertices)<4000 and o.dimensions.z<.4:o.location.z+=R.choice((0,0,.012,-.02,-.045))
# 本：Poly Haven の 百科事典を くり返し使い、1冊ずつ 色と厚みを かえる
with bpy.data.libraries.load(f'{PH}/m/book_encyclopedia_set_01/book_encyclopedia_set_01.blend') as (a,b):b.objects=[o for o in a.objects if '_book' in o]
BK=[o for o in b.objects if o]
for m in{s.material for o in BK for s in o.material_slots if s.material}:
    t=m.node_tree;p=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not p or not p.inputs['Base Color'].links:continue
    s=p.inputs['Base Color'].links[0].from_socket;oi=t.nodes.new('ShaderNodeObjectInfo');hs=t.nodes.new('ShaderNodeHueSaturation');r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=.468;r.inputs[4].default_value=.555;t.links.new(oi.outputs['Random'],r.inputs[0]);t.links.new(r.outputs[0],hs.inputs['Hue']);hs.inputs['Saturation'].default_value=.72;hs.inputs['Value'].default_value=.8;t.links.new(s,hs.inputs['Color']);t.links.new(hs.outputs[0],p.inputs['Base Color'])
def book(x,y,z,rx=0,rz=0,s=1.7,ry=0):
    k=s*R.uniform(.82,1.12);BL.append([R.choice(BK),(x,y,z),(rx,ry,rz),(k*R.uniform(.9,1.5),k,k),None])
BL=[]
def shelf(x,y,w,h,rows,d=.62,fill=.93,rz=0):
    # 天井まで とどく 大きな棚
    n0=len(S.collection.objects);b0=len(BL)
    for sx in(-1,1):block(sx*(w/2),0,h/2,.13,d,h,DK,bev=.02,seg=2,j=.006)
    block(0,0,h+.09,w+.4,d+.22,.18,DK,bev=.04,seg=2,j=.006);block(0,.0,h+.24,w+.22,d+.1,.12,DK,bev=.03,seg=2,j=.006);block(0,d*.44,h/2,w,.05,h,WD,bev=.01,seg=1,j=.004);rh=h/rows
    for i in range(rows+1):
        z=i*rh+.05;block(0,0,z,w,d,.075,DK,bev=.015,seg=1,j=.005)
        if i==rows:break
        q=-w/2+.1
        while q<w/2-.12:
            if R.random()>fill:
                q+=R.uniform(.1,.5);continue
            if R.random()<.05:
                for k in range(R.randint(2,5)):book(q+.05,-.06,z+.06+k*.055,0,0,1.5,math.pi/2)
                q+=.42;continue
            book(q,-.05,z+.04,0,0,rh*2.35 if rh<.8 else 1.75,R.uniform(-.02,.02) if R.random()<.8 else R.uniform(-.24,.24));q+=R.uniform(.05,.085)
    e=bpy.data.objects.new('sh',None);S.collection.objects.link(e)
    for o in list(S.collection.objects)[n0:-1]:o.parent=e
    for b in BL[b0:]:b[4]=e
    e.location=(x,y,0);e.rotation_euler=(0,0,rz);return e
def ph(n,loc,s=1,rot=0,only=None):return model(n,loc,s,rot,only,('Sphere',))
if V=='b':
    wall(-10,10,0,9,8.4,W1,('stone_wall_04',2.6,.14),[(0,4.6,6.6)],.026 if Q=='hi' else .05);arch(0,4.6,6.6,8.3,ST,1.0,.5,10)
    for x in(-6.3,6.3):shelf(x,7.6,3.7,6.6,9)
    for x,r in((-8.0,.9),(8.0,-.9)):shelf(x,4.4,3.2,6.6,9,rz=r)
    for x in(-3.6,3.6):pillar(x,6.9,.5,8.2,ST)
    ph('gothic_statue',(-3.6,5.6,0),1.55,.25);ph('gothic_statue',(3.6,5.6,0),1.55,-.25)
    wall(-10,10,0,9,15,W1,('stone_wall_04',2.6,.14),(),.08);[shelf(x,14.4,3.4,6.8,9) for x in(-3.5,0,3.5)]
    TP=((-3.6,6.4,3.0),(3.6,6.4,3.0),(-7.4,3.3,2.7),(7.4,3.3,2.7))
else:
    wall(-10,10,0,8.6,6.2,W1,('stone_wall_04',2.6,.14),[(-1.2,3.0,4.6)],.026 if Q=='hi' else .05);arch(-1.2,3.0,4.6,6.1,ST,.9,.44,8)
    shelf(-4.9,5.35,3.5,6.0,8);shelf(2.9,5.35,3.6,6.0,8);shelf(6.6,4.9,3.4,6.0,8,rz=-.12);shelf(-8.1,4.3,3.0,6.0,8,rz=.5)
    pillar(-3.0,4.1,.4,7.4,ST);pillar(.72,4.3,.4,7.4,ST);pillar(8.3,2.6,.5,7.4,ST)
    # アーチの むこう：つづく 書庫
    for i in range(3):
        for sx in(-1,1):shelf(-1.2+sx*1.95,8.2+i*2.75,2.6,5.4,7,rz=-sx*math.pi/2)
    ph('gothic_statue',(-1.2,13.2,0),1.9,0)
    wall(-8,8,0,8,17,W1,('stone_wall_04',2.6,.1),(),.1)
    TP=((-3.0,3.62,2.8),(.72,3.82,2.8),(5.0,4.6,3.1),(-6.8,3.9,3.0))
    o=ph('wooden_ladder',(4.35,4.35,0),2.6,.1);o.rotation_euler=(-.0,0,.15)
# 倒れた本の山
for cx,cy,n in((-6.6,2.7,34),(6.9,2.2,30),(3.6,3.5,20),(-3.9,3.0,18),(1.6,2.6,8),(-8.2,.8,16),(8.6,.4,14)):
    for i in range(n):
        r=abs(R.gauss(0,.55));a=R.random()*6.28;h=max(0,.34-r*.42)*R.random();book(cx+math.cos(a)*r,cy+math.sin(a)*r*.6,.05+h,R.uniform(-.12,.12),R.random()*6.28,1.7,math.pi/2+R.uniform(-.25,.25))
def pg(x,y):
    # 浮かぶ紙
    s=R.uniform(.16,.24);n=6;vs=[((i/n-.5)*s,(j/n-.5)*s*1.35,.012*math.sin(i*1.1+x*9)+.01*math.cos(j+y*7)) for j in range(n+1) for i in range(n+1)];fs=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)];o=obj('pg',vs,fs,PG,(x,y,.045));o.rotation_euler=(0,0,R.random()*6.28)
PG=flat('page',(.62,.56,.44),.8)
for i in range(46):pg(R.uniform(-8,8),R.uniform(-2.5,4))
ph('antique_ceramic_vase_01',(-7.3,1.9,0),1.7,.4);ph('wooden_crate_02',(7.9,1.6,0),1.0,.5);ph('brass_candleholders',(1.5,3.5,0),1.5,.2,('holder_03',));ph('rock_moss_set_01',(-9.0,2.6,-.05),.5,.4)
ph('lantern_chandelier_01',(-1.2,2.4,4.6),1.5,.3);ph('lantern_chandelier_01',(5.9,2.0,4.9),1.2,1.1);ph('lantern_chandelier_01',(-6.4,1.4,4.9),1.2,2.1)
for x,y in((-1.2,2.4),(5.9,2.0),(-6.4,1.4)):chain(x,y,6.1,8.6,IR,.05,.0)
for i in range(60):
    x=R.uniform(-8,8);y=R.uniform(2.2,4.8);s=R.uniform(.03,.12);block(x,y,s*.35,s*R.uniform(1,1.8),s*1.2,s,ST,R.random()*6,bev=.02,seg=2,j=.02)
# 水：床の低い所だけ しずむ 浅い水
wm=bpy.data.materials.new('water');wm.use_nodes=True;t=wm.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
g=N('ShaderNodeNewGeometry');mp=N('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,2.6,1);ns=N('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=2.2;ns.inputs['Detail'].default_value=2.5;bp=N('ShaderNodeBump');bp.inputs['Strength'].default_value=.3;bp.inputs['Distance'].default_value=.014
L(g.outputs['Position'],mp.inputs[0]);L(mp.outputs[0],ns.inputs[0]);L(ns.outputs[0],bp.inputs['Height']);fr=N('ShaderNodeFresnel');fr.inputs[0].default_value=1.4;L(bp.outputs[0],fr.inputs['Normal']);gl=N('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.05;gl.inputs[0].default_value=(.75,.92,.95,1);L(bp.outputs[0],gl.inputs['Normal']);tr=N('ShaderNodeBsdfTransparent');tr.inputs[0].default_value=(.60,.84,.86,1);mx=N('ShaderNodeMixShader');L(fr.outputs[0],mx.inputs[0]);L(tr.outputs[0],mx.inputs[1]);L(gl.outputs[0],mx.inputs[2]);om=N('ShaderNodeOutputMaterial');L(mx.outputs[0],om.inputs[0])
obj('wt',[(-12,-7.6,-.004),(12,-7.6,-.004),(12,19,-.004),(-12,19,-.004)],[(0,1,2,3)],wm)
for x,y,z in TP:torch(x,y,z,135,c=(.26,.95,.78))
for x,y in((-1.2,2.4),(5.9,2.0),(-6.4,1.4)):light('POINT',(x,y,4.95),190,(1,.60,.24),.1,FIRE)
light('POINT',(1.5,3.2,1.45),55,(1,.55,.2),.12,FIRE);light('POINT',(4.2,3.4,.7),26,(1,.55,.2),.1,FIRE)
light('POINT',(-1.2 if V!='b' else 0,10.5,2.8),150,(.12,.9,.7),.3,FIRE)
l=light('SPOT',(-6.5,-5.5,12),9000,(.42,.86,1),.25,ENV,None,.42);aim(l,(.6,1.8,0));l=light('SPOT',(8.5,-6.5,11.5),4200,(.40,.80,1),.25,ENV,None,.3);aim(l,(4.4,1.4,0))
l=light('AREA',(0,-9,7.5),210,(.30,.62,.78),7,ENV);aim(l,(0,3,1));l=light('AREA',(-9.5,0,3),60,(.25,.75,.85),4,ENV);aim(l,(0,3,1))
light('POINT',(-1.2 if V!='b' else 0,14.4,4.6),300,(.25,.75,.95),.5,ENV)
# 本は さいごに まとめて置く（先に置くと 1つ石を作るたびに 全部を 見なおして 遅い）
for m,l,r,k,e in BL:
    o=m.copy();S.collection.objects.link(o);o.location=l;o.rotation_euler=r;o.scale=k;o.parent=e
print('本',len(BL),flush=True)
for l in S.collection.objects:
    if l.type=='LIGHT':l.visible_glossy=False
cam();render('a2'+V)
