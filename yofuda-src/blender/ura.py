# 裏の間：右の 壁の むこう。なぐり合いの リング（0 縄を 張った リング／1 土俵／2 真鍮の 輪の 床）と サンドバッグ・黒板。room.py の 中で 読みこむ（道具は そのまま 使う）
UX0,UX1,UY0,UY1=3.88,9.0,-3.7,1.9;UD=(-2.95,-1.35);RX,RY=6.55,-1.15
T.update(canvas=('grey_plaster_03',1.7,(.62,.55,.45),1,0,.25),clay2=('grey_plaster_03',1.2,(.44,.30,.18),1.1,0,.9),straw=('poly_wool_herringbone',.16,(.62,.46,.22),1,0,1.))
MT_=dict(ropeR=((.42,.035,.03),.6,0,0),ropeW=((.62,.56,.46),.7,0,0),board=((.022,.036,.028),.85,0,0),pad=((.20,.018,.018),.5,0,0))
def smat(n):
    if n in MT:return
    c,r,me,em=MT_[n];m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=me;m['c']=list(c);m['r']=r;m['me']=me;m['em']=em;MT[n]=m
for n in MT_:smat(n)
def tube(m,P,r,n=10,g='prop'):
    bm=bmesh.new();u=bm.loops.layers.uv.verify();R_=[];P=[Vector(p) for p in P]
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();a=t.cross(Vector((0,0,1)) if abs(t.z)<.9 else Vector((1,0,0))).normalized();b=t.cross(a);R_.append([bm.verts.new(p+(a*math.cos(2*math.pi*k/n)+b*math.sin(2*math.pi*k/n))*r) for k in range(n)])
    for i in range(len(R_)-1):
        for k in range(n):
            j=(k+1)%n;f=bm.faces.new((R_[i][k],R_[i][j],R_[i+1][j],R_[i+1][k]));f.smooth=True
            for l,(a_,b_) in zip(f.loops,((0,0),(0,1),(1,1),(1,0))):l[u].uv=((i+a_)*.4,(k+b_)*1.6/n)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]);me=bpy.data.meshes.new(m);bm.to_mesh(me);bm.free();return obj(me,m,g)
# 床・天井・壁
box(['planks','planks','mtile'][K],3.74,UX1+.05,UY0-.05,UY1+.05,-.05,0,0)
box('ceil' if K!=1 else 'wal2',3.75,UX1+.05,UY0-.05,UY1+.05,H,H+.05,0)
for i in range(4):
    x=4.7+i*1.25;box(WD,x-.09,x+.09,UY0,UY1,H-.20,H,.012)
wall(UY0,UY1,UX0,0,1,[UD]);wall(UY0,UY1,UX1,0,-1);wall(UX0,UX1,UY0,1,1);wall(UX0,UX1,UY1,1,-1)
box(FL,3.62,3.96,UD[0],UD[1],-.03,.004,0)
# 出入口の 内がわの 板
for a,b in((UD[0]-.03,UD[0]+.012),(UD[1]-.012,UD[1]+.03)):box(WD,3.68,3.90,a,b,0,2.12,.004,2)
# リング
if K==0:
    a=1.62;box('canvas',RX-a,RX+a,RY-a,RY+a,-.01,.018,.006);
    for sx in(-1,1):
        for sy in(-1,1):
            x,y=RX+sx*(a-.06),RY+sy*(a-.06);lathe('iron',[(.10,0),(.10,.02),(.035,.03),(.035,1.32),(.045,1.34),(.0,1.36)],x,y,0,20,'prop')
            for z in(.42,.78,1.14):lathe('pad' if sx*sy>0 else 'black',[(.0,-.07),(.055,-.06),(.062,0),(.055,.06),(.0,.07)],x-sx*.035,y-sy*.035,z,16,'prop')
    for z,m in((.42,'ropeW'),(.78,'ropeR'),(1.14,'ropeW')):
        for p,q in(((-1,-1),(1,-1)),((1,-1),(1,1)),((1,1),(-1,1))):
            P=[(RX+(p[0]+(q[0]-p[0])*t)*(a-.06),RY+(p[1]+(q[1]-p[1])*t)*(a-.06),z-.035*4*t*(1-t)) for t in[i/14 for i in range(15)]];tube(m,P,.017)
    ph('wooden_crate_01',8.5,-3.2,0,.25);ph('wine_barrel_01',4.45,1.35,0,.6)
elif K==1:
    # 土俵：土の 四角に 俵の 輪
    box('clay2',RX-1.75,RX+1.75,RY-1.75,RY+1.75,-.01,.022,.01)
    n=20
    for i in range(n):
        a0=2*math.pi*(i+.04)/n;a1=2*math.pi*(i+.96)/n;P=[(RX+1.45*math.cos(a0+(a1-a0)*t),RY+1.45*math.sin(a0+(a1-a0)*t),.014) for t in(0,.02,.25,.5,.75,.98,1)];o=tube('straw',P,.042,12)
    for s_ in(-1,1):box('canvas',RX-.035+s_*.35,RX+.035+s_*.35,RY-.38,RY+.38,.02,.025,0)
    ph('ceramic_vase_03',8.5,-3.2,0,0,2.2);ph('wooden_lantern_01',4.4,1.45,0,.4,1.6)
else:
    o=lathe('marble',[(1.62,0),(1.62,.012),(1.58,.02),(0,.02)],RX,RY,0,72,'prop')
    for l in o.data.loops:p=o.matrix_world@o.data.vertices[l.vertex_index].co;o.data.uv_layers[0].data[l.index].uv=(p.x/1.4,p.y/1.4) # 平らな 円盤は 上から 貼る（巻くと 放射状に のびる）
    lathe('brass',[(1.66,0),(1.66,.022),(1.60,.022),(1.60,0)],RX,RY,0,72,'prop')
    for i in range(9):
        a=math.pi*(-.78+1.56*i/8);x,y=RX+1.86*math.cos(a),RY+1.86*math.sin(a);lathe('brass',[(.13,0),(.13,.015),(.03,.035),(.016,.05),(.016,.86),(.032,.88),(.032,.92),(.0,.95)],x,y,0,20,'prop')
        if i:
            b=math.pi*(-.78+1.56*(i-1)/8);tube('velv',[(RX+1.86*(math.cos(b)+(math.cos(a)-math.cos(b))*t),RY+1.86*(math.sin(b)+(math.sin(a)-math.sin(b))*t),.86-.17*4*t*(1-t)) for t in[k/10 for k in range(11)]],.022,10)
    ph('marble_bust_01',8.45,-3.15,1.02,.8,1.1);lathe('marble',[(.19,0),(.19,.06),(.15,.09),(.14,.90),(.18,.96),(.18,1.02)],8.45,-3.15,0,28,'prop')
# 奥の 壁：黒板（字は 遊ぶ側で 書く）
box('board',UX1-.03,UX1-.012,RY-.95,RY+.95,1.18,2.22,0);
for a in((RY-1.0,RY-.95,1.13,2.27),(RY+.95,RY+1.0,1.13,2.27)):box(WD,UX1-.045,UX1,a[0],a[1],a[2],a[3],.006,2)
for z in(1.13,2.22):box(WD,UX1-.045,UX1,RY-1.0,RY+1.0,z,z+.05,.006,1)
box(WD,UX1-.09,UX1,RY-.9,RY+.9,1.105,1.13,.004,1)
# サンドバッグの つるし金具（ふくろは 遊ぶ側で ゆれる）
BX,BY=8.05,.75;box('iron',BX-.10,BX+.10,BY-.05,BY+.05,H-.03,H,.004);box(WD,BX-.6,BX+.6,BY-.06,BY+.06,H-.17,H-.03,.01);lathe('iron',[(.012,0),(.012,.10)],BX,BY,H-.27,10,'prop')
# いす・棚
ph(['Sofa_01','sofa_03','sofa_03'][K],5.75,1.38,0,0,1.0 if K==0 else .85);ph('side_table_01',7.05,1.45,0,.2);ph('brass_vase_01' if K else 'mantel_clock_01',7.05,1.45,.55,0,.7 if K else 1.)
ph('fancy_picture_frame_02',6.0,-3.68,1.6,math.pi,1.1);ph('fancy_picture_frame_01',7.6,-3.67,1.65,math.pi,1.15);ph('potted_plant_01' if K!=1 else 'potted_plant_04',4.35,-3.25,0,.4,1.0 if K!=1 else 3.0)
# 灯り：リングの 上の 笠と 壁
for x,y in((RX-.75,RY),(RX+.75,RY)):
    lathe('iron',[(.010,0),(.010,.62)],x,y,H-.62,8);lathe('black' if K==0 else 'brass' if K==2 else 'lat',[(.25,0),(.245,.012),(.10,.13),(.03,.19),(.0,.20)],x,y,H-.80,32);lathe('black' if K!=1 else 'cloth',[(.0,.185),(.028,.18),(.095,.125),(.238,.010)],x,y,H-.80,32);lathe('glow',[(.0,-.01),(.045,.0),(.06,.05),(.035,.10)],x,y,H-.79,18,'glow');light(x,y,H-.84,46,(1.,.66,.36),.12)
SC2=((UX1,.95,1.95,-1,0),(UX1,-3.0,1.95,-1,0),(4.75,UY1,1.95,0,-1),(6.9,UY1,1.98,0,-1),(4.95,UY0,1.95,0,1),(6.8,UY0,1.95,0,1))
