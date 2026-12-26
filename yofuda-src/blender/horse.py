# 競馬の 馬と騎手（鉛の おもちゃ）と ダーツの 矢。HS=素材の場所（Poly Haven horse_statue_01、CC0）、第1引数＝出力先、第2引数＝試し絵
import bpy,sys,os,math,mathutils,bmesh
from mathutils import Vector as V,Matrix as M
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
out=A[0];pv=A[1] if len(A)>1 else ''
HS=os.environ['HS'];bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=HS+'/horse_statue_01/horse_statue_01.gltf')
h=next(o for o in bpy.data.objects if o.type=='MESH');bpy.context.view_layer.objects.active=h;h.select_set(True);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
h.shape_key_clear() if h.data.shape_keys else 0
bm=bmesh.new();bm.from_mesh(h.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5)
bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.material_index==1 or f.calc_center_median().z<.0205 or f.calc_center_median().z<.036 and f.normal.z>.80],context='FACES')
bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
# 台の 切れはし（小さい かたまり）を のぞく
seen=set();best=[]
for v in bm.verts:
    if v in seen:continue
    st=[v];c=[];seen.add(v)
    while st:
        q=st.pop();c.append(q)
        for e in q.link_edges:
            w=e.other_vert(q)
            if w not in seen:seen.add(w);st.append(w)
    best.append(c)
best.sort(key=len,reverse=True);print('かたまり',[len(c) for c in best[:8]])
for c in best:
    if len(c)<400:bmesh.ops.delete(bm,geom=c,context='VERTS')
an=math.radians(float(os.environ.get('AN','44')))
# 前（-X）へ 倒す → 前を +X に
bmesh.ops.transform(bm,matrix=M.Rotation(math.pi,4,'Z')@M.Rotation(-an,4,'Y'),verts=bm.verts)
xs=[v.co.x for v in bm.verts];zs=[v.co.z for v in bm.verts];L=max(xs)-min(xs);k=.066/L
cx=(max(xs)+min(xs))/2;bmesh.ops.transform(bm,matrix=M.Scale(k,4)@M.Translation((-cx,0,-min(zs))),verts=bm.verts)
bm.normal_update();bm.to_mesh(h.data);bm.free();h.data.materials.clear()
print('長さ',L*k,'高さ',(max(zs)-min(zs))*k)
d=h.modifiers.new('d','DECIMATE');d.ratio=.34;bpy.ops.object.modifier_apply(modifier='d')
for p in h.data.polygons:p.use_smooth=True
h.name='horse'
def mat(n,c,r=.45,m=0):
    q=bpy.data.materials.new(n);q.use_nodes=True;b=q.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m;return q
MT={'horse':mat('horse',(.30,.16,.08),.4),'silk':mat('silk',(.6,.03,.04),.4),'skin':mat('skin',(.62,.36,.24),.5),'white':mat('white',(.75,.72,.66),.5),'black':mat('black',(.02,.018,.016),.3),'brass':mat('brass',(.62,.42,.16),.25,1),'steel':mat('steel',(.6,.6,.62),.25,1),'flight':mat('flight',(.6,.03,.04),.4)}
h.data.materials.append(MT['horse'])
def ray(x,z=.2,y=0):
    ok,p,n,_=h.ray_cast(V((x,y,z)),V((0,0,-1)));return p if ok else None
bpy.context.view_layer.update()
# 背中：いちばん 平らな 所
B=[(x/1000,ray(x/1000)) for x in range(-20,20,2)];print([(b[0],round(b[1].z,4)) for b in B if b[1]])
sx=float(os.environ.get('SX','-.004'));bk=ray(sx);bz=bk.z;sl=math.atan2(ray(sx+.004).z-ray(sx-.004).z,.008);print('鞍',sx,bz,math.degrees(sl))
def tube(P,m,sub=1,smooth=True):
    me=bpy.data.meshes.new('t');me.from_pydata([p[:3] for p in P],[(i,i+1) for i in range(len(P)-1)],[]);o=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    o.modifiers.new('s','SKIN');
    for i,p in enumerate(P):r=p[3];o.data.skin_vertices[0].data[i].radius=(r if len(p)<5 else p[4],r)
    o.data.skin_vertices[0].data[0].use_root=True;s=o.modifiers.new('u','SUBSURF');s.levels=sub;s.render_levels=sub;return fin(o,m)
def fin(o,m):
    for q in bpy.context.selected_objects:q.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o
    for q in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=q.name)
    for p in o.data.polygons:p.use_smooth=True
    o.data.materials.clear();o.data.materials.append(MT[m]);return o
def ball(c,r,m,s=(1,1,1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=c,segments=14,ring_count=9);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True);return fin(o,m)
T=M.Translation((sx,0,bz))@M.Rotation(-sl,4,'Y')
J=[]
def P(L):return [(*(T@V(p[:3])),*p[3:]) for p in L]
k_=1.0
# 前かがみの 騎手：腰 → 胸 → 首
J.append(tube(P([(-.0035,0,.0082,.0030,.0036),(.0010,0,.0112,.0031,.0040),(.0062,0,.0136,.0029,.0042),(.0088,0,.0150,.0017,.0018)]),'silk'))
J.append(ball(T@V((.0118,0,.0170)),.0029,'skin',(1.05,.9,1.15)))
J.append(ball(T@V((.0116,0,.0184)),.0034,'silk',(1.12,1,.80)))
J.append(ball(T@V((.0148,0,.0178)),.0021,'silk',(1.2,1.05,.28)))
for s in(1,-1):
    J.append(tube(P([(.0070,.0036*s,.0140,.0014),(.0086,.0050*s,.0104,.0012),(.0128,.0026*s,.0094,.0010)]),'silk'))
    J.append(ball(T@V((.0138,.0020*s,.0092)),.0012,'skin'))
    J.append(tube(P([(-.0030,.0026*s,.0080,.0020),(.0054,.0062*s,.0066,.0018),(.0056,.0070*s,.0040,.0013)]),'white'))
    J.append(tube(P([(.0056,.0070*s,.0044,.0014),(.0006,.0076*s,-.0012,.0013),(-.0002,.0078*s,-.0034,.0012),(.0034,.0080*s,-.0042,.0010)]),'black'))
# 鞍しき：背中に そわせた 布
me=bpy.data.meshes.new('c');vv=[];ff=[];nx,ny=9,17
for i in range(nx):
    for j in range(ny):
        a=(j/(ny-1)-.5)*2;y=a*.0085;x=sx-.0075+i*.0125/(nx-1);ang=a*1.75;d_=V((0,math.sin(ang),math.cos(ang)));o_=V((x,0,bz-.0072));q=h.ray_cast(o_+d_*.04,-d_);vv.append((q[1]+d_*.0007) if q[0] else o_+d_*.0078)
for i in range(nx-1):
    for j in range(ny-1):ff.append((i*ny+j,i*ny+j+1,(i+1)*ny+j+1,(i+1)*ny+j))
me.from_pydata(vv,[],ff);c=bpy.data.objects.new('c',me);bpy.context.collection.objects.link(c);bpy.context.view_layer.objects.active=c;q=c.modifiers.new('s','SOLIDIFY');q.thickness=.0006;q.offset=0;J.append(fin(c,'silk'))
def join(L,n):
    for q in bpy.context.selected_objects:q.select_set(False)
    for o in L:o.select_set(True)
    bpy.context.view_layer.objects.active=L[0];bpy.ops.object.join();L[0].name=n;bpy.ops.object.shade_smooth_by_angle(angle=.7) if n!='horse' else 0;return L[0]
hh=join([h]+J,'horse')
# 矢：先・胴（ぎざぎざ）・軸・羽。先が +X の はしで 原点（ささる所）
D=[]
def lathe(pr,m,n=20):
    me=bpy.data.meshes.new('l');v=[];f=[]
    for x,r in pr:
        for i in range(n):a=i/n*math.tau;v.append((x,r*math.cos(a),r*math.sin(a)))
    for i in range(len(pr)-1):
        for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    me.from_pydata(v,[],f);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();return fin(o,m)
D.append(lathe([(0,.0001),(-.003,.0009),(-.030,.0011),(-.032,.0018)],'steel'))
g=[(-.032,.0020),(-.036,.0031)]
for i in range(14):x=-.037-i*.0028;g+=[(x,.0033),(x-.0011,.0033),(x-.0013,.0028),(x-.0025,.0028)]
g+=[(-.077,.0033),(-.082,.0024),(-.083,.0021)];D.append(lathe(g,'brass'))
D.append(lathe([(-.083,.0021),(-.088,.0023),(-.120,.0019),(-.128,.0016)],'black'))
for i in range(4):
    a=i*math.pi/2;u=V((0,math.cos(a),math.sin(a)));pts=[(-.113,.0012),(-.121,.0170),(-.141,.0190),(-.149,.0150),(-.147,.0008)]
    me=bpy.data.meshes.new('f');me.from_pydata([(x,*(u*r).yz) for x,r in pts],[],[tuple(range(5))]);o=bpy.data.objects.new('f',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;q=o.modifiers.new('s','SOLIDIFY');q.thickness=.0011;q.offset=0;D.append(fin(o,'flight'))
dd=join(D,'dart')
for o in(hh,dd):print(o.name,sum(len(p.vertices)-2 for p in o.data.polygons))
if pv:
    dd.location=(0,0,.075);dd.rotation_euler=(0.3,0,0);S=bpy.context.scene;w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.35,.36,1)
    l=bpy.data.lights.new('l','AREA');l.energy=.25;l.size=.1;lo=bpy.data.objects.new('l',l);lo.location=(.12,-.16,.22);lo.rotation_euler=(V((.12,-.16,.18))).to_track_quat('Z','Y').to_euler();S.collection.objects.link(lo)
    S.render.engine='CYCLES';S.cycles.samples=40;S.render.resolution_x=S.render.resolution_y=560;cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));S.collection.objects.link(cam);S.camera=cam;cam.data.clip_start=.001;cam.data.lens=60
    for i,d in enumerate([(0,-1,.12),(.7,-.7,.5),(1,-.05,.2)]):
        v=V(d).normalized();cam.location=V((0,0,.036))+v*.20;cam.rotation_euler=v.to_track_quat('Z','Y').to_euler();S.render.filepath=pv+f'{i}.png';bpy.ops.render.render(write_still=True)
    dd.location=(0,0,0);dd.rotation_euler=(0,0,0)
bpy.ops.export_scene.gltf(filepath=out+'/kb.glb',export_format='GLB',export_texcoords=False,export_yup=True)
