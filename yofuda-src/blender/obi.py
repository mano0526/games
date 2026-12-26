# シノの 帯：着物の 胴まわりを うつして 外へ 出し、平らな 帯に する。うしろは お太鼓、まん中に 帯じめ。groom.py の あと、S/ppl/shino.glb を 書き直す。 S= python3 obi.py
import bpy,os,math,numpy as np;from mathutils import Vector;from mathutils.bvhtree import BVHTree;S=os.environ['S']
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=f'{S}/ppl/shino.glb',merge_vertices=False);O={o.name:o for o in bpy.data.objects if o.type=='MESH'}
for n in [n for n in O if n.split('.')[0] in('obi','obis')]:bpy.data.objects.remove(O.pop(n))
rig=next(o for o in bpy.data.objects if o.type=='ARMATURE');c=O['cloth'];me=c.data;M=c.matrix_world;gn={g.index:g.name for g in c.vertex_groups}
P=np.array([M@v.co for v in me.vertices]);arm=np.array([sum(g.weight for g in v.groups if gn[g.group][-1] in 'LR' and gn[g.group][:3] in('arm','for','han','cla') or gn[g.group][0]=='f' and gn[g.group][1:2].isdigit()) for v in me.vertices])
B={b.name:np.array(rig.matrix_world@b.head_local) for b in rig.data.bones};z0,z1=B['spine'][2]-.035,B['chest'][2]-.022;print('帯の 高さ',z0,z1,P.min(0),P.max(0),{k:B[k].round(2) for k in('hips','spine','chest','neck')})
F=[tuple(p.vertices) for p in me.polygons if all(arm[v]<.35 for v in p.vertices)];bv=BVHTree.FromPolygons([tuple(p) for p in P],F)
cx=0;cy=B['spine'][1];A=96;Z=14
def ring(z):
    r=[]
    for i in range(A):
        a=2*math.pi*i/A;d=Vector((math.sin(a),-math.cos(a),0));best=0
        for dz in(-.012,0,.012):
            o=Vector((cx,cy,z+dz))+d*.45;h=bv.ray_cast(o,-d,.45)
            if h[0]:best=max(best,.45-h[3])
        r.append(best)
    return np.array(r)
R=np.array([ring(z0+(z1-z0)*j/(Z-1)) for j in range(Z)]);med=np.median(R,axis=1,keepdims=True);R=np.where(R<med*.5,med,R)
# 帯は 固い 布：くびれを うめて、上下で ほぼ まっすぐ。結び目の 出っぱりは ならす
from scipy.ndimage import gaussian_filter1d as g1,median_filter as mf
R=mf(R,size=(1,13),mode='wrap');R=g1(R,2.2,axis=1,mode='wrap');lin=np.linspace(0,1,Z)[:,None];top,bot=R[-1:],R[:1];R=np.maximum(R,(bot*(1-lin)+top*lin)*.985)+.011;R=g1(R,1.2,axis=0,mode='nearest')
def pt(j,i,e=0):a=2*math.pi*(i%A)/A;r=R[j][i%A]+e;return (cx+math.sin(a)*r,cy-math.cos(a)*r,z0+(z1-z0)*j/(Z-1))
def mesh(n,V,F_,UV,mat):
    m=bpy.data.meshes.new(n);m.from_pydata(V,[],F_);u=m.uv_layers.new();[setattr(u.data[l],'uv',UV[k]) for k,l in enumerate(range(len(u.data)))];m.materials.append(mat);m.shade_smooth();o=bpy.data.objects.new(n,m);bpy.context.scene.collection.objects.link(o)
    for b in('spine','chest'):o.vertex_groups.new(name=b)
    lo,hi=B['spine'][2]-.06,B['chest'][2]+.06
    for v in m.vertices:t=max(0,min(1,(v.co.z-lo)/(hi-lo)));t=t*t*(3-2*t);o.vertex_groups['spine'].add([v.index],1-t,'REPLACE');o.vertex_groups['chest'].add([v.index],t,'REPLACE')
    o.modifiers.new('a','ARMATURE').object=rig;o.parent=rig;return o
m1=bpy.data.materials.new('obi');m2=bpy.data.materials.new('obis');V=[];Fc=[];UV=[]
J=[(0,-.010)]+[(j,.0) for j in range(Z)]+[(Z-1,-.012)] # 上下の ふちは 内へ 折る
for j,e in J:V+=[pt(j,i,e) for i in range(A)]
for q in range(len(J)-1):
    for i in range(A):
        k=(i+1)%A;Fc.append((q*A+i,q*A+k,(q+1)*A+k,(q+1)*A+i));u0,u1=i/A*5,(i+1)/A*5;v0,v1=[(J[x][0]/(Z-1)) for x in(q,q+1)];UV+=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]
mesh('obi',V,Fc,UV,m1)
# 帯じめ：組みひも。前で 結ぶ
def rope(L,r,n=10,closed=1):
    V=[];F_=[];U=[];N=len(L);L=[Vector(p) for p in L]
    for i,p in enumerate(L):
        t=((L[(i+1)%N] if closed or i<N-1 else p)-(L[i-1] if closed or i else p)).normalized();a=Vector((0,0,1));a=(a-t*a.dot(t)).normalized() if abs(t.z)<.95 else Vector((1,0,0));b=t.cross(a)
        for k in range(n):q=2*math.pi*k/n;V.append(tuple(p+a*math.cos(q)*r*1.25+b*math.sin(q)*r*.8))
    for i in range(N if closed else N-1):
        for k in range(n):x=(i+1)%N;y=(k+1)%n;F_.append((i*n+k,x*n+k,x*n+y,i*n+y));U+=[(i*.5,k/n),((i+1)*.5,k/n),((i+1)*.5,(k+1)/n),(i*.5,(k+1)/n)]
    return V,F_,U
mid=Z//2;mesh('obis',*rope([pt(mid,i,.004) for i in range(A)],.0048),m2);f=Vector(pt(mid,0,.010));mesh('obis',*rope([f+Vector((math.sin(a)*.010+.0,-.002*math.cos(a*2),math.cos(a)*.0075)) for a in np.linspace(0,2*math.pi,18,endpoint=False)],.0045),m2)
for sd in(-1,1):mesh('obis',*rope([f+Vector((sd*(.006+.045*t),-.002-.002*math.sin(t*3),-.004+.018*math.sin(t*2.6)-.012*t)) for t in np.linspace(0,1,10)],.0042,closed=0),m2)
# お太鼓：背中の ふくらんだ 四角。下に たれ
bk=Vector(pt(mid,A//2));V=[];Fc=[];UV=[];W2,H0,H1=.118,-.098,.108;NX,NZ=16,16
for s in(0,1):
    for j in range(NZ+1):
        for i in range(NX+1):
            x=(i/NX*2-1);z=j/NZ;hz=H0+(H1-H0)*z;b=(1-abs(x)**8*.0)*(.016+.036*math.sin(math.pi*min(1,z*.9+.08))**.7);rx=1-.04*(1-z);wrap=-.030*x*x;V.append((bk.x+x*W2*rx,bk.y+(b if s==0 else -.035)+wrap*(1.),bk.z+hz))
n=(NX+1)*(NZ+1);ix=lambda s,j,i:s*n+j*(NX+1)+i
def quad(a,b,c_,d,uv):Fc.append((a,b,c_,d));UV.extend(uv)
for j in range(NZ):
    for i in range(NX):
        uv=[((i+p)/NX*.95,(j+q)/NZ*.95) for p,q in((0,0),(1,0),(1,1),(0,1))];quad(ix(0,j,i+1),ix(0,j,i),ix(0,j+1,i),ix(0,j+1,i+1),[uv[1],uv[0],uv[3],uv[2]])
for j in range(NZ):
    for i,fl in((0,0),(NX,1)):
        a=[ix(0,j,i),ix(1,j,i),ix(1,j+1,i),ix(0,j+1,i)];a=a[::-1] if fl else a;quad(*a,[(0,j/NZ),(.1,j/NZ),(.1,(j+1)/NZ),(0,(j+1)/NZ)])
for i in range(NX):
    for j,fl in((0,1),(NZ,0)):
        a=[ix(0,j,i),ix(1,j,i),ix(1,j,i+1),ix(0,j,i+1)];a=a[::-1] if fl else a;quad(*a,[(i/NX,0),(i/NX,.1),((i+1)/NX,.1),((i+1)/NX,0)])
mesh('obi',V,Fc,UV,m1)
# たれ（下へ 7cm のぞく）
V=[];Fc=[];UV=[]
for j in range(5):
    for i in range(9):x=i/8*2-1;V.append((bk.x+x*W2*.93,bk.y+.022-.028*x*x+.012*(1-j/4),bk.z+H0+.02-j/4*.075))
for j in range(4):
    for i in range(8):a=j*9+i;Fc.append((a+9,a+10,a+1,a));UV+=[(i/8,.3-(j+1)/4*.3),((i+1)/8,.3-(j+1)/4*.3),((i+1)/8,.3-j/4*.3),(i/8,.3-j/4*.3)]
mesh('obi',V,Fc,UV,m1)
import bmesh
for o in bpy.data.objects:
    if o.type=='MESH' and o.name.startswith('obi'):
        b=bmesh.new();b.from_mesh(o.data);bmesh.ops.recalc_face_normals(b,faces=b.faces[:]);b.to_mesh(o.data);b.free()
for x in bpy.data.materials:x.use_nodes=True;x.node_tree.nodes.clear()
bpy.ops.export_scene.gltf(filepath=f'{S}/ppl/shino_obi.glb',export_format='GLB',export_yup=True,export_morph=True,export_morph_normal=False,export_skins=True,export_apply=False,export_animations=False,export_normals=True,export_vertex_color='ACTIVE',export_active_vertex_color_when_no_material=True);print('できた')
