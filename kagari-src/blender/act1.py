# 一ノ層「石牢」の大広間
from kit import *
W1=mat('castle_wall_slates',2.6,(.62,.64,.74),moss=1);BL=mat('medieval_blocks_05',2.2,(.60,.62,.72),moss=.5,per=.28);FG=mat('concrete_wall_008',1.7,(.40,.43,.52),disp=.03,rough=.62,per=.34,moss=.7);FL=mat('monastery_stone_floor',3.2,(.52,.52,.60),rough=.72);IR=mat('rusty_metal_02',.8,(.42,.38,.40));MO=mat('mossy_stone_wall',2.4,(.6,.62,.7),moss=1)
flags(-10,10,-7.5,5.2,FG)
holes=[(-4.3,2.3,3.7),(0,2.7,4.3),(4.3,2.3,3.7)]
wall(-10,10,0,8.4,5,W1,('castle_wall_slates',2.6,.16),holes,.024 if Q=='hi' else .045)
for x,w,h in holes:arch(x,w,h,4.94,BL,.9)
# 奥の廊下（アーチの むこう）
wall(-10,10,0,6,10.5,MO,('mossy_stone_wall',2.4,.14),(),.06);floor(-10,10,5.2,11,FL,('monastery_stone_floor',3.2,.07),.07)
for x in(-6.6,-2.15,2.15,6.6):
    wx=[(-1,1)];o=wall(4.6,10.6,0,5,0,MO,('mossy_stone_wall',2.4,.12),(),.07);o.rotation_euler=(0,0,math.pi/2);o.location=(x+(.35 if x<0 else -.35),0,0)
# 鉄格子（左右の牢）
def bars(x,w,h,y):
    n=int(w/.19)
    for i in range(n+1):
        bx=x-w/2+i*w/n;bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.026,depth=h);o=bpy.context.object;o.location=(bx+R.uniform(-.006,.006),y,h/2);o.rotation_euler=(R.uniform(-.01,.01),R.uniform(-.01,.01),0);o.data.materials.append(IR)
        for f in o.data.polygons:f.use_smooth=True
    for z in(.35,1.5,2.65):block(x,y,z,w+.1,.05,.075,IR,bev=.012,j=.002,seg=1)
bars(-4.3,2.3,3.7,5.0);bars(4.3,2.3,3.7,5.0)
for x in(-2.15,2.15):pillar(x,3.9,.42,7.2,BL)
for x in(-6.9,6.9):pillar(x,3.2,.55,7.2,BL)
# 天井の 肋（ろく）
for x in(-6.9,-2.15,2.15,6.9):
    for k in range(9):block(x,3.4-k*1.05,7.35+math.sin(k/9*3.1)*.5,.5,1.05,.5,BL,bev=.05)
block(0,4.6,7.7,20,.5,.55,BL,bev=.05)
# 松明
torch(-2.15,3.48,2.75,170);torch(2.15,3.48,2.75,170);torch(-6.9,2.65,2.7,150);torch(6.9,2.65,2.7,150)
light('POINT',(0,9.6,2.2),90,(1,.38,.11),.15,FIRE);light('POINT',(-.9,6.6,2.6),26,(1,.42,.13),.2,FIRE)
# 小物
model('wooden_barrels_01',(5.6,2.9,0),1.25,.5);model('wooden_barrels_01',(-6.1,2.6,0),1.15,2.6);model('wooden_crate_02',(-5.2,2.9,0),1.1,.4);model('wooden_bucket_01',(-4.6,2.3,0),1.3)
model('rock_moss_set_01',(3.0,3.4,-.05),.5,1.2);model('namaqualand_rocks_01',(-2.9,3.5,-.03),.5,.4)
model('gothic_statue',(0,8.8,0),1.9,0)
for x,y,z in((-5.6,2.2,3.4),(5.2,1.9,3.0),(-3.3,3.2,4.1),(3.5,2.7,4.6),(-1.0,3.0,5.0),(.9,3.4,4.7)):chain(x,y,z,7.6,IR,.05,.05)
for i in range(70):
    x=R.uniform(-7,7);y=R.choice([R.uniform(3.2,4.7),R.uniform(1.5,4.7)]);s=R.uniform(.03,.13);block(x,y,s*.35,s*R.uniform(1,1.8),s*1.2,s,BL,R.random()*6,bev=.02,seg=2,j=.02)
# 月あかり（左上の窓から）と 青い照りかえし
l=light('SPOT',(-7.5,-6.5,11.5),9000,(.40,.56,1),.25,ENV,None,.42);aim(l,(.6,1.6,0));l=light('SPOT',(8.5,-7.5,11),3800,(.40,.56,1),.25,ENV,None,.3);aim(l,(4.6,1.2,0))
l=light('AREA',(0,-9,7.5),190,(.36,.44,.85),7,ENV);aim(l,(0,3,1))
l=light('AREA',(-9.5,0,3),60,(.3,.5,.9),4,ENV);aim(l,(0,3,1))
light('POINT',(-4.3,8.5,2.6),70,(.25,.55,.8),.4,ENV);light('POINT',(4.3,8.5,2.6),70,(.25,.55,.8),.4,ENV)
cam();render('a1')
