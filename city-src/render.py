"""python render.py 出力名 フレーム 倍率% サンプル [カメラx,y,z,目標x,y,z,焦点距離]"""
import bpy,sys,time,math
from mathutils import Vector
from paths import *
n,f,p,sm=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); bpy.ops.wm.open_mainfile(filepath=OUT+'city.blend'); s=bpy.context.scene; s.render.resolution_percentage=p; s.cycles.samples=sm; s.frame_set(f)
if sm<100: s.cycles.adaptive_threshold=.05; s.cycles.adaptive_min_samples=8
if len(sys.argv)>5:
    q=[float(x) for x in sys.argv[5].split(',')]; c=bpy.data.cameras.new('x'); c.lens=q[6]; o=bpy.data.objects.new('x',c); s.collection.objects.link(o); o.location=q[:3]; o.rotation_euler=(Vector(q[3:6])-Vector(q[:3])).to_track_quat('-Z','Y').to_euler(); s.camera=o
import os
for h in os.environ.get('HIDE','').split(','):
    for o in bpy.data.objects:
        if h and o.name.startswith(h): o.hide_render=True
if os.environ.get('BORDER'): s.render.use_border=s.render.use_crop_to_border=True; s.render.border_min_x,s.render.border_min_y,s.render.border_max_x,s.render.border_max_y=[float(q) for q in os.environ['BORDER'].split(',')]; s.use_nodes=True; s.render.use_compositing=False  # 一部だけ描く（左,下,右,上 0〜1）
if os.environ.get('LIMIT'): s.cycles.time_limit=float(os.environ['LIMIT'])  # 秒。ここまでの出来で保存
s.render.filepath=OUT+n+'.png'; t=time.time(); bpy.ops.render.render(write_still=True); print('描画',round(time.time()-t),'秒')
