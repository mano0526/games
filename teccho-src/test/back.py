# 裏向きの 面が 見える所を さがす（壁の 表と裏を まちがえると、ゲームでは 消えて 向こうが 見える）
# 使い方：python test/back.py 作業場所 teccho/戦場.json [点の数]   … 目の高さの 点から 四方八方へ 線を のばし、はじめに 当たった面が 裏なら 数える
import bpy,sys,json,numpy as np,collections,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
W,J=sys.argv[1:3]; N=int(sys.argv[3]) if len(sys.argv)>3 else 400
bpy.ops.wm.open_mainfile(filepath=W+'/scene.blend'); C=json.load(open(J))['cfg']; V=[];F=[];M=[]
for o in bpy.data.objects:
    if o.type!='MESH' or o.hide_render: continue
    m=o.data; n=len(m.vertices)
    if not n: continue
    a=np.empty(n*3,'f4'); m.vertices.foreach_get('co',a); w=np.array(o.matrix_world); a=a.reshape(-1,3)@w[:3,:3].T+w[:3,3]; m.calc_loop_triangles(); t=np.empty(len(m.loop_triangles)*3,'i4'); m.loop_triangles.foreach_get('vertices',t); b=len(V) and sum(len(q) for q in V); V.append(a); F.append(t.reshape(-1,3)+b); M+=[o.name]*(len(t)//3)
V=np.concatenate(V); F=np.concatenate(F); T=BVHTree.FromPolygons(V.tolist(),F.tolist()); r=np.random.default_rng(1); B=C.get('b') or [-37.8,37.6,-16.6,27.2]; hit=collections.defaultdict(list); n=0; tot=0; tr=0
while n<N and tr<N*30:
    tr+=1; x=r.uniform(B[0],B[1]); y=-r.uniform(B[2],B[3]); p=T.ray_cast(Vector((x,y,C.get('nh',10)+2)),Vector((0,0,-1)))
    if p[0] is None: continue
    zs=[]; q=p
    while q[0] is not None and len(zs)<8:      # 上から 下へ、のっている 床を 全部
        if q[1].z>.7: zs.append(q[0].z)
        q=T.ray_cast(q[0]-Vector((0,0,.02)),Vector((0,0,-1)))
    if not zs: continue
    e=Vector((x,y,zs[r.integers(len(zs))]+1.6)); u=T.ray_cast(e,Vector((0,0,-1)),1.7)
    if u[0] is None or (e-u[0]).length<1.4: continue
    L=[]; bad=0; cnt=0
    for k in range(160):
        d=r.normal(size=3); d[2]*=.35; d=Vector(d).normalized(); q=T.ray_cast(e,d)
        if q[0] is None: continue
        cnt+=1
        if q[1].dot(d)>.05:
            bad+=1; g=q; far=99.      # 裏を 通りぬけて、つぎに 表が 見えるのは どれだけ 先か
            for _ in range(12):
                g=T.ray_cast(g[0]+d*.004,d)
                if g[0] is None: break
                if g[1].dot(d)<0: far=(g[0]-q[0]).length; break
            if far>.5: L.append((q[0],q[1].copy(),M[q[2]],far))
    if bad>cnt*.4: continue      # 目が 物の 中に ある
    n+=1; tot+=cnt
    for P,nn,m,far in L:
        if m.split('__')[0] in('glass','mesh','corr','shutter','decal'): continue
        nn=nn if (nn.x+nn.y*1.1+nn.z*1.2)>0 else -nn; hit[(m,tuple(round(c,1) for c in nn),round(P.dot(nn)*2)/2)].append((P,e,far))
print('点',n,'線',tot,'裏の 面の 組',len(hit))
for (m,nn,o),v in sorted(hit.items(),key=lambda a:-len(a[1]))[:14]:
    P=np.array([a[0] for a in v]); ey=len({tuple(np.round(a[1],1)) for a in v})
    if ey>=3: print(f'{m:14s} 線{len(v):4d} 目{ey:4d} 向き {nn} はんい {P.min(0).round(1)} {P.max(0).round(1)} 見た所 {np.round(v[0][1],1)}')
